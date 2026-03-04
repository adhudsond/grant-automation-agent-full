import json
from datetime import date
from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from langchain.output_parsers import PydanticOutputParser

from app.config import settings
from app.models.schemas import GrantInfo, WorkplanItem, BudgetLineItem, ReportSection


class GrantAIService:
    """AI service for extracting grant info and generating outputs."""
    
    def __init__(self):
        self.llm = ChatOpenAI(
            api_key=settings.openai_api_key,
            model="gpt-4o",
            temperature=0.1
        )
    
    async def extract_grant_info(self, document_text: str) -> GrantInfo:
        """Extract structured grant information from document text."""
        
        parser = PydanticOutputParser(pydantic_object=GrantInfo)
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", """You are an expert at extracting grant information from acceptance letters.
Extract all relevant information from the provided document text and return it in the specified JSON format.
Be thorough in extracting deliverables, reporting requirements, and any restrictions or conditions.
If a date is not explicitly stated, leave it as null.
If an amount is not clear, use 0.0.

{format_instructions}"""),
            ("human", """Please extract grant information from this acceptance letter:

{document_text}""")
        ])
        
        chain = prompt | self.llm
        
        result = await chain.ainvoke({
            "document_text": document_text,
            "format_instructions": parser.get_format_instructions()
        })
        
        # Parse the response
        try:
            parsed = parser.parse(result.content)
            parsed.raw_text = document_text
            return parsed
        except Exception:
            # If parsing fails, return basic info
            return GrantInfo(raw_text=document_text)
    
    async def generate_workplan_items(
        self, 
        grant_info: GrantInfo, 
        additional_instructions: str = ""
    ) -> list[WorkplanItem]:
        """Generate workplan items based on grant information."""
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", """You are an expert nonprofit project manager.
Create a detailed workplan with tasks and milestones based on the grant information provided.
Each task should have clear dates (if grant dates are provided), responsible parties, and deliverables.
Return the workplan as a JSON array of objects with these fields:
- task_name: string
- description: string  
- start_date: string (YYYY-MM-DD format) or null
- end_date: string (YYYY-MM-DD format) or null
- responsible_party: string
- deliverable: string

Return ONLY the JSON array, no other text."""),
            ("human", """Grant Information:
Organization: {organization_name}
Grant Title: {grant_title}
Amount: ${grant_amount}
Start Date: {start_date}
End Date: {end_date}
Project Description: {project_description}
Deliverables: {deliverables}
Reporting Requirements: {reporting_requirements}

Additional Instructions: {additional_instructions}

Please create a comprehensive workplan.""")
        ])
        
        chain = prompt | self.llm
        
        result = await chain.ainvoke({
            "organization_name": grant_info.organization_name,
            "grant_title": grant_info.grant_title,
            "grant_amount": grant_info.grant_amount,
            "start_date": str(grant_info.start_date) if grant_info.start_date else "Not specified",
            "end_date": str(grant_info.end_date) if grant_info.end_date else "Not specified",
            "project_description": grant_info.project_description,
            "deliverables": ", ".join(grant_info.deliverables) if grant_info.deliverables else "Not specified",
            "reporting_requirements": ", ".join(grant_info.reporting_requirements) if grant_info.reporting_requirements else "Not specified",
            "additional_instructions": additional_instructions or "None"
        })
        
        # Parse JSON response
        try:
            content = result.content.strip()
            if content.startswith("```"):
                content = content.split("```")[1]
                if content.startswith("json"):
                    content = content[4:]
            items_data = json.loads(content)
            return [WorkplanItem(**item) for item in items_data]
        except Exception as e:
            print(f"Error parsing workplan: {e}")
            return []
    
    async def generate_budget_items(
        self, 
        grant_info: GrantInfo, 
        additional_instructions: str = ""
    ) -> list[BudgetLineItem]:
        """Generate budget line items based on grant information."""
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", """You are an expert nonprofit financial manager.
Create a detailed budget breakdown based on the grant information provided.
Ensure the total matches or is close to the grant amount.
Include common nonprofit budget categories like: Personnel, Supplies, Equipment, Travel, Indirect Costs, etc.

Return the budget as a JSON array of objects with these fields:
- category: string
- description: string
- amount: number
- timeline: string (when funds will be used)
- notes: string

Return ONLY the JSON array, no other text."""),
            ("human", """Grant Information:
Organization: {organization_name}
Grant Title: {grant_title}
Total Amount: ${grant_amount}
Duration: {start_date} to {end_date}
Project Description: {project_description}
Deliverables: {deliverables}
Restrictions: {restrictions}

Additional Instructions: {additional_instructions}

Please create a detailed budget breakdown.""")
        ])
        
        chain = prompt | self.llm
        
        result = await chain.ainvoke({
            "organization_name": grant_info.organization_name,
            "grant_title": grant_info.grant_title,
            "grant_amount": grant_info.grant_amount,
            "start_date": str(grant_info.start_date) if grant_info.start_date else "Not specified",
            "end_date": str(grant_info.end_date) if grant_info.end_date else "Not specified",
            "project_description": grant_info.project_description,
            "deliverables": ", ".join(grant_info.deliverables) if grant_info.deliverables else "Not specified",
            "restrictions": ", ".join(grant_info.restrictions) if grant_info.restrictions else "None specified",
            "additional_instructions": additional_instructions or "None"
        })
        
        try:
            content = result.content.strip()
            if content.startswith("```"):
                content = content.split("```")[1]
                if content.startswith("json"):
                    content = content[4:]
            items_data = json.loads(content)
            return [BudgetLineItem(**item) for item in items_data]
        except Exception as e:
            print(f"Error parsing budget: {e}")
            return []
    
    async def generate_report_sections(
        self, 
        grant_info: GrantInfo, 
        additional_instructions: str = ""
    ) -> list[ReportSection]:
        """Generate report template sections based on grant information."""
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", """You are an expert at creating nonprofit grant progress reports.
Create a report template with sections appropriate for reporting on the grant progress.
Include standard sections like Executive Summary, Progress on Objectives, Financial Summary, 
Challenges, Next Steps, etc.

For each section, provide template content with placeholders like [INSERT DATA HERE] or 
guidance text that the nonprofit can fill in.

Return the report as a JSON array of objects with these fields:
- title: string (section title)
- content: string (template content with placeholders)

Return ONLY the JSON array, no other text."""),
            ("human", """Grant Information:
Organization: {organization_name}
Grantor: {grantor_name}
Grant Title: {grant_title}
Amount: ${grant_amount}
Duration: {start_date} to {end_date}
Project Description: {project_description}
Deliverables: {deliverables}
Reporting Requirements: {reporting_requirements}

Additional Instructions: {additional_instructions}

Please create a comprehensive progress report template.""")
        ])
        
        chain = prompt | self.llm
        
        result = await chain.ainvoke({
            "organization_name": grant_info.organization_name,
            "grantor_name": grant_info.grantor_name,
            "grant_title": grant_info.grant_title,
            "grant_amount": grant_info.grant_amount,
            "start_date": str(grant_info.start_date) if grant_info.start_date else "Not specified",
            "end_date": str(grant_info.end_date) if grant_info.end_date else "Not specified",
            "project_description": grant_info.project_description,
            "deliverables": ", ".join(grant_info.deliverables) if grant_info.deliverables else "Not specified",
            "reporting_requirements": ", ".join(grant_info.reporting_requirements) if grant_info.reporting_requirements else "Standard quarterly reporting",
            "additional_instructions": additional_instructions or "None"
        })
        
        try:
            content = result.content.strip()
            if content.startswith("```"):
                content = content.split("```")[1]
                if content.startswith("json"):
                    content = content[4:]
            sections_data = json.loads(content)
            return [ReportSection(**section) for section in sections_data]
        except Exception as e:
            print(f"Error parsing report: {e}")
            return []


# Singleton instance
grant_ai_service = GrantAIService()
