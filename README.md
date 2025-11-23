# Bulk File Renamer

A modern, web-based bulk file renaming tool built with React, TypeScript, and Vite. Rename multiple files at once with custom patterns, case transformations, and download them as a ZIP archive.

![Bulk File Renamer](https://img.shields.io/badge/Built%20with-Kiro%20AI-blue)
![React](https://img.shields.io/badge/React-19.2.0-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178c6)
![Tests](https://img.shields.io/badge/Tests-96%20passing-success)

## ✨ Features

- **Drag & Drop Upload**: Easily upload multiple files by dragging them into the browser
- **Custom Naming Patterns**: Use placeholders to create flexible naming patterns:
  - `{Name}` - Original filename
  - `{Number}` - Sequential numbering with padding
  - `{Date}` - Current date (YYYY-MM-DD)
  - `{Time}` - Current time (HH-MM-SS)
- **Case Transformations**: Convert filenames to:
  - kebab-case
  - CamelCase
  - snake_case
- **Drag & Drop Reordering**: Change file order to control numbering sequence
- **Live Preview**: See renamed filenames before downloading
- **Conflict Detection**: Automatically detects and highlights naming conflicts
- **ZIP Download**: Download all renamed files in a single ZIP archive
- **Accessibility**: Full keyboard navigation and screen reader support

## 🚀 Demo

Try it live: [Add your deployed URL here]

## 📸 Screenshots

[Add screenshots of your application here]

## 🛠️ Built With Kiro AI

This project was developed using **Kiro AI**, an AI-powered development assistant that accelerated the development process through:

- **Spec-Driven Development**: Created comprehensive requirements, design documents, and implementation plans
- **Property-Based Testing**: Generated 15+ correctness properties with 96 passing tests
- **Code Generation**: Implemented all components, services, and hooks with proper TypeScript types
- **Test Coverage**: Achieved comprehensive test coverage with both unit and property-based tests

### Development Process

The project followed a structured workflow:

1. **Requirements Gathering**: Defined user stories and acceptance criteria using EARS patterns
2. **Design Phase**: Created detailed architecture with correctness properties
3. **Implementation**: Built features incrementally with continuous testing
4. **Testing**: Validated functionality with property-based tests using fast-check

All Kiro specs are included in the `.kiro/specs/` directory.

## 🏃 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/bulk-file-renamer.git
cd bulk-file-renamer

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui
```

## 📖 Usage

1. **Upload Files**: Drag and drop files or click to select
2. **Set Pattern**: Enter a naming pattern using placeholders
   - Example: `photo-{Number}` → `photo-001.jpg`, `photo-002.jpg`
   - Example: `{Date}_{Name}` → `2024-01-15_document.pdf`
3. **Choose Case**: Select a case transformation (optional)
4. **Reorder**: Drag files to change numbering order (optional)
5. **Preview**: Review the renamed filenames
6. **Download**: Click "Download Renamed Files" to get your ZIP

## 🧪 Testing

The project includes comprehensive testing:

- **96 passing tests** across 12 test files
- **Property-based tests** using fast-check for universal correctness
- **Unit tests** for specific functionality and edge cases
- **Component tests** using React Testing Library

Key correctness properties tested:
- File upload acceptance
- Extension preservation
- Order consistency after reordering
- Naming conflict detection
- ZIP archive integrity
- Case transformation correctness

## 📁 Project Structure

```
bulk-file-renamer/
├── .kiro/
│   └── specs/
│       └── bulk-file-renamer/
│           ├── requirements.md
│           ├── design.md
│           └── tasks.md
├── src/
│   ├── components/      # React components
│   ├── hooks/          # Custom React hooks
│   ├── services/       # Business logic
│   └── types/          # TypeScript types
├── tests/              # Test files
└── package.json
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Built with [Kiro AI](https://kiro.ai) - AI-powered development assistant
- UI components styled with [Tailwind CSS](https://tailwindcss.com)
- Drag and drop powered by [@dnd-kit](https://dndkit.com)
- ZIP creation using [JSZip](https://stuk.github.io/jszip/)
- Property-based testing with [fast-check](https://fast-check.dev)

---

**Note**: This project demonstrates the power of AI-assisted development with Kiro, showcasing how structured specifications and property-based testing can accelerate development while maintaining code quality.
