# CrossFormat

A browser-based webapp that converts formatted text into slide-ready content with dynamic pagination, section management, and PowerPoint integration.

## Overview

CrossFormat enables creating modular, reusable presentation sections that can be stitched together into complete programs. It features:

- 📝 Rich text editor with heading/body/bullet formatting
- 📊 Dynamic slide calculation based on font size and template
- 🎨 PowerPoint-like templates
- 📦 Section-based organization for modular content
- ↔️ Continuation markers for multi-slide content
- 💾 Local storage with IndexedDB
- 📋 Copy to PowerPoint or download as .pptx

## Key Features

### Section Management
- Create reusable sections with titles and tags
- Export/import sections as standalone `.cfsection` files
- Combine sections to build custom presentations
- Section-based slide grouping

### Dynamic Pagination
- Real-time slide recalculation on font/content changes
- Smart content splitting at logical boundaries
- Automatic continuation markers ("continued", "2 of 3")
- Never splits content across section boundaries

### PowerPoint Integration
- Manual copy-paste workflow (MVP)
- PPTX file generation and download
- Template and formatting preservation

## Development Status

🚧 **Currently in development** - See [PLAN.md](PLAN.md) for detailed roadmap

### Current Phase: Planning Complete
- [x] Requirements defined
- [x] Architecture planned
- [x] Data models designed
- [ ] Phase 1: Core Editor (Next)

## Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Editor:** Quill.js or TipTap (TBD)
- **Storage:** IndexedDB
- **PPTX Generation:** PptxGenJS
- **Build:** None initially, Vite if needed later

## Getting Started

This is a pure client-side app. Simply open `index.html` in a modern browser.

### Browser Requirements
- Chrome/Edge 104+
- Firefox 90+
- Safari 15.4+

## Project Structure

```
CrossFormat/
├── vision              # Original vision document
├── PLAN.md            # Detailed development plan
├── README.md          # This file
├── index.html         # Main app (Phase 1+)
├── css/               # Stylesheets (Phase 1+)
├── js/                # JavaScript modules (Phase 1+)
└── templates/         # Slide templates (Phase 3+)
```

## Documentation

- [PLAN.md](PLAN.md) - Complete development plan with phases
- [vision](vision) - Original requirements and vision

## License

TBD

## Author

Built with ❤️ by nomad
