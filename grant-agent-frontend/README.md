# Grant Agent Frontend

Modern React frontend for the AI-powered nonprofit grant management tool.

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and builds
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Lucide React** for icons

## Features

- 📤 Drag-and-drop file upload (PDF, DOCX)
- ⚡ Real-time processing status
- 📊 Grant information visualization
- 📥 One-click file downloads
- 🎨 Dark theme with modern UI
- 📱 Fully responsive design

## Project Structure

```
src/
├── components/         # React components
│   ├── FileUpload.tsx      # Drag-and-drop upload
│   ├── ProcessingStatus.tsx # Progress indicator
│   ├── GrantInfoCard.tsx   # Grant details display
│   ├── DownloadCard.tsx    # File download cards
│   ├── ResultsPage.tsx     # Results view
│   └── ErrorDisplay.tsx    # Error handling
├── hooks/              # Custom React hooks
│   └── useGrantProcessor.ts # Main processing logic
├── services/           # API layer
│   └── api.ts          # Backend API calls
├── types/              # TypeScript types
│   └── index.ts        # Shared type definitions
├── App.tsx             # Main application
├── main.tsx            # Entry point
└── index.css           # Global styles
```

## Setup Instructions (Windows + VS Code + PowerShell)

### Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- Backend server running on http://localhost:8000

### Installation

```powershell
# Navigate to frontend directory
cd grant-agent-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at **http://localhost:3000**

### Available Scripts

```powershell
# Development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## Configuration

### API Proxy

The Vite config proxies `/api` requests to the backend:

```typescript
// vite.config.ts
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    },
  },
}
```

### Environment Variables

Create a `.env` file for custom configuration:

```env
VITE_API_URL=http://localhost:8000
```

## Usage Flow

1. **Upload** - Drag and drop or click to select a grant acceptance letter
2. **Process** - AI extracts information and generates documents
3. **Review** - See extracted grant details and preview content
4. **Download** - Get your workplan PDF, calendar ICS, budget Excel, and report Word doc

## Styling

The app uses a custom dark theme with Tailwind CSS:

- **Colors**: Midnight (dark blues), Emerald (accent), Coral (warnings)
- **Fonts**: Outfit (display), DM Sans (body), JetBrains Mono (code)
- **Animations**: Framer Motion for smooth transitions

## Component API

### FileUpload

```tsx
<FileUpload
  onFileSelect={(file: File) => void}
  isProcessing={boolean}
  acceptedTypes={['.pdf', '.docx']}
/>
```

### ProcessingStatus

```tsx
<ProcessingStatus
  step={'idle' | 'uploading' | 'extracting' | ...}
  progress={0-100}
/>
```

### DownloadCard

```tsx
<DownloadCard
  title="Workplan PDF"
  description="10 tasks and milestones"
  fileId="workplan_abc123"
  filename="workplan.pdf"
  icon="pdf" | "excel" | "word" | "calendar"
/>
```

## Troubleshooting

### CORS Errors

Make sure the backend has CORS enabled for localhost:3000. The backend should include:

```python
allow_origins=["http://localhost:3000"]
```

### API Connection Failed

1. Ensure backend is running on port 8000
2. Check the Vite proxy configuration
3. Verify network connectivity

### Build Errors

```powershell
# Clear node_modules and reinstall
Remove-Item -Recurse -Force node_modules
npm install
```

## Next Steps

- [ ] Add user authentication
- [ ] Implement file history
- [ ] Add grant comparison features
- [ ] Export multiple grants at once
- [ ] Add dark/light theme toggle

## License

MIT
