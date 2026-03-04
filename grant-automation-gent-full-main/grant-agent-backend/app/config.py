from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    # OpenAI
    openai_api_key: str = ""
    
    # App
    app_env: str = "development"
    debug: bool = True
    app_host: str = "0.0.0.0"
    app_port: int = 8000
    
    # File handling
    max_upload_size_mb: int = 10
    allowed_extensions: str = ".pdf,.docx"
    
    # Directories
    base_dir: Path = Path(__file__).parent.parent.parent
    uploads_dir: str = "uploads"
    outputs_dir: str = "outputs"
    
    @property
    def uploads_path(self) -> Path:
        return self.base_dir / self.uploads_dir
    
    @property
    def outputs_path(self) -> Path:
        return self.base_dir / self.outputs_dir
    
    @property
    def allowed_extensions_list(self) -> list[str]:
        return [ext.strip() for ext in self.allowed_extensions.split(",")]
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
