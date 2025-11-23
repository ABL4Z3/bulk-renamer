# Bulk File Renamer - Project Structure

## Overview
This is a React + TypeScript web application built with Vite for bulk file renaming with drag-and-drop functionality.

## Technology Stack
- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 7
- **Styling**: Tailwind CSS 4
- **Drag & Drop**: @dnd-kit/core and @dnd-kit/sortable
- **File Processing**: JSZip and file-saver
- **Testing**: Vitest with fast-check for property-based testing

## Directory Structure
```
src/
├── components/     # React UI components
├── services/       # Business logic and file operations
├── types/          # TypeScript type definitions
├── hooks/          # Custom React hooks
├── App.tsx         # Main application component
├── main.tsx        # Application entry point
└── index.css       # Global styles with Tailwind directives
```

## Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run test` - Run tests once
- `npm run test:watch` - Run tests in watch mode
- `npm run test:ui` - Run tests with UI
- `npm run lint` - Lint code
- `npm run preview` - Preview production build

## Configuration Files
- `tsconfig.json` - TypeScript configuration (strict mode enabled)
- `vite.config.ts` - Vite build configuration
- `vitest.config.ts` - Vitest test configuration
- `tailwind.config.js` - Tailwind CSS configuration
- `postcss.config.js` - PostCSS configuration

## Dependencies Installed
### Production
- @dnd-kit/core, @dnd-kit/sortable - Drag and drop functionality
- jszip - Create zip archives
- file-saver - Trigger file downloads
- react, react-dom - React framework

### Development
- vitest, @vitest/ui - Testing framework
- fast-check - Property-based testing library
- jsdom - DOM environment for tests
- tailwindcss, @tailwindcss/postcss - Styling
- typescript - Type checking
- @types/file-saver - Type definitions

## Next Steps
Proceed with implementing the core data types and services as outlined in the tasks.md file.
