# DocuVerse — Universal PDF & Document Intelligence SaaS

> **A production-grade, all-in-one PDF operating system and clinical document intelligence workspace.**  
> Built with React 18, TypeScript, Vite, Tailwind CSS, pdf-lib, PDF.js, Tesseract.js, Zustand, and IndexedDB.

---

## 🌟 Overview

DocuVerse combines the capabilities of Adobe Acrobat, Smallpdf, iLovePDF, and modern AI document platforms into a single, cohesive, mobile-first web application. 

All core PDF manipulation, optical character recognition (OCR), canvas annotations, and compression algorithms operate **100% client-side** using WebAssembly and in-browser workers. Your confidential medical, legal, and financial files never leave your device without explicit user authorization.

---

## 🚀 Key Features

### 1. 📖 Advanced PDF Reader & Viewer
- **Multi-View Modes**: Continuous vertical scrolling, single-page reader, and two-page book spread.
- **High-Resolution Canvas Rendering**: Crystal-clear PDF.js rendering with DPR (Device Pixel Ratio) adaptation.
- **In-Document Search**: Real-time keyword search with match counts and synchronized next/previous match scrolling.
- **Page Thumbnail Strip & Navigation**: Interactive thumbnail sidebar, quick page jumps, and 90° clockwise rotation.
- **Reader Dark Mode**: High-contrast dark mode for low-light reading environments.
- **Print & Download**: 1-click verified export with embedded changes.

### 2. ✏️ Interactive Canvas PDF Editor
- **Rich Annotation Suite**: Add text annotations, freehand pen drawings, transparent highlighters, geometric shapes (rectangles, circles), arrows, sticky notes, and stamps (`APPROVED`, `CONFIDENTIAL`, `DRAFT`, `REJECTED`, `FINAL`).
- **Permanent Redaction**: Black out sensitive PHI/PII data with unrecoverable solid overlay boxes.
- **Digital E-Signature Pad**: Draw signatures directly on canvas, customize stroke width, and place anywhere on the document.
- **Permanent PDF Baking**: Uses `pdf-lib` to bake all visual overlays, stamps, and signatures directly into the raw PDF binary.
- **Multi-Level Undo / Redo**: Complete state history stack for all drawing and annotation operations.

### 3. 🛠️ Comprehensive 40+ PDF Toolkit
- **Organize**: Merge multiple PDFs, Split PDF by page ranges, Reorder pages, Delete pages, Extract pages, Rotate pages.
- **Convert**: PDF ↔ Images (PNG/JPG), PDF ↔ Text & Markdown, Images to PDF, Markdown documentation to formatted PDF.
- **Optimize**: Compress PDF streams and objects, Flatten interactive form fields, Scrub/Sanitize all document metadata.
- **Security**: Protect PDFs with AES passwords, sanitize author/creator information for privacy.
- **Forms & Signatures**: Form filling, digital signature placement, and verification timestamps.

### 4. 🧠 AI Document Assistant & Intelligence
- **Contextual Document Chat**: Ask questions and receive instant answers with **clickable page citations** that jump directly to the relevant page in the reader.
- **1-Click Executive Summary**: Automated breakdown of key takeaways, critical deadlines, obligations, and quantitative metrics.
- **Entity Extraction**: Auto-detects dates, organizations, monetary amounts, and clinical thresholds.
- **Study Tools**: Generates interactive flip flashcards and multiple-choice quizzes with explanations.
- **Custom Provider Support**: Offline smart NLP engine by default, with optional user-supplied OpenAI, Claude, or Gemini API keys.

### 5. 🔍 Client-Side OCR (Optical Character Recognition)
- Powered by `Tesseract.js` WebAssembly.
- Extracts editable, searchable text from scanned clinical charts, photographed forms, and raster images with progress reporting.

### 6. ⚖️ Document Comparison & Visual Diff
- Side-by-side synchronized comparison between two PDF versions.
- Visual difference overlay and AI-generated change log summary detailing added, modified, or removed sections.

### 7. 📷 Mobile-First Document Scanner
- Accesses mobile/desktop camera hardware with live viewfinder.
- Image enhancement filters: **B&W Text Mode** (thresholding), **Grayscale**, and **Color Enhancement**.
- Multi-page scan tray with 1-click compilation into a unified PDF document.

### 8. ⚡ Batch Processing Queue
- Process dozens of PDFs simultaneously.
- Batch compress, batch watermark, and batch sanitize metadata with progress tracking and bulk download.

### 9. 🔄 Smart Chained Workflows
- Visual pipeline automation builder (e.g. *Upload → OCR → Compress → Watermark → Sanitize → Export*).
- Pre-configured presets for healthcare intake, contract audits, and academic publishing.

### 10. 🔒 Local-First & Zero-Knowledge Security
- Files are processed locally in the browser.
- Offline document persistence via IndexedDB (`idb-keyval`).
- Zero telemetry leaks of confidential document text.

### 11. 💻 Developer REST API & Admin Portal
- API key generation and revocation.
- Interactive API playground with live sample cURL / Fetch requests and mock responses.
- Immutable security and compliance audit logs.

---

## 🛠️ Technology Stack

| Layer | Technology | Description |
|---|---|---|
| **Core Framework** | React 18 (`^18.3`) & TypeScript 5 (`^5.6`) | Strict mode type-safe UI architecture |
| **Build Tool** | Vite 5 (`^5.4`) | High-speed ESM build system |
| **Styling** | Tailwind CSS 3.4 (`^3.4`) & PostCSS | Custom clinical teal/slate design tokens, clamp typography |
| **PDF Manipulation** | `pdf-lib` & `@pdf-lib/fontkit` | Binary PDF generation, merging, splitting, watermarking, baking |
| **PDF Rendering** | `pdfjs-dist` | Canvas rendering, text layer extraction, thumbnail generation |
| **OCR Engine** | `tesseract.js` (`^5.1`) | Client-side WebAssembly optical character recognition |
| **Icons** | `lucide-react` | Clean, professional SVG iconography |
| **State Management** | `zustand` | Lightweight reactive stores for documents, editor, workspace, and AI |
| **Local Storage** | `idb-keyval` | High-capacity IndexedDB storage for offline persistence |

---

## 📦 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **pnpm** or **yarn**

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/universal-pdf-saas.git
   cd universal-pdf-saas
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

4. **Build for production:**
   ```bash
   npm run build
   ```
   The optimized production bundle will be generated in the `dist/` directory.

---

## 📁 Project Structure

```text
universal-pdf-saas/
├── .gitignore               # Comprehensive Git ignore rules (node_modules, .env, dist)
├── index.html               # Entry HTML with Inter font & viewport-fit
├── package.json             # Project dependencies & build scripts
├── postcss.config.js        # PostCSS configuration
├── tailwind.config.js       # Design system tokens, clamp typography & animations
├── tsconfig.json            # Strict TypeScript configuration
├── vite.config.ts           # Vite bundler configuration
│
└── src/
    ├── main.tsx             # Application mount entry point
    ├── App.tsx              # View router and layout controller
    ├── styles.css           # Tailwind base, components, and responsive utilities
    │
    ├── types/               # Strict TypeScript definitions
    │   ├── pdf.ts           # Documents, pages, annotations, tools
    │   ├── workspace.ts     # Folders, tags, activity logs, subscriptions
    │   ├── ai.ts            # AI chat messages, citations, summaries, quizzes
    │   └── tools.ts         # Tool registry metadata & batch queue types
    │
    ├── data/                # Preloaded data & registry
    │   ├── sampleDocuments.ts # Dynamic generator for instant test sample PDFs
    │   └── toolRegistry.ts  # Catalog of 40+ categorized PDF operations
    │
    ├── services/            # Client-side processing engines
    │   ├── pdfEngine.ts     # pdf-lib manipulation (merge, split, watermark, compress)
    │   ├── pdfRenderer.ts   # pdfjs-dist canvas rendering & text extraction
    │   ├── ocrEngine.ts     # Tesseract.js optical character recognition
    │   ├── aiEngine.ts      # Contextual document NLP, citations & diffing
    │   └── storageEngine.ts # IndexedDB persistence for files & metadata
    │
    ├── stores/              # Zustand global state stores
    │   ├── documentStore.ts # Active PDF document, page index, zoom, rotation
    │   ├── editorStore.ts   # Canvas editor annotations, undo/redo history
    │   ├── workspaceStore.ts# Document library, folders, tags, activity logs
    │   ├── aiStore.ts       # AI conversation messages, summaries, flashcards
    │   ├── batchStore.ts    # Multi-file batch queue
    │   └── userStore.ts     # Current view, subscriptions, API keys, toasts
    │
    ├── components/          # Reusable layout and UI elements
    │   ├── layout/
    │   │   ├── Header.tsx   # Top navigation, global search bar, plan badge
    │   │   ├── BottomNav.tsx# Mandatory mobile bottom navigation bar
    │   │   ├── Footer.tsx   # Legal links, compliance badges, disclaimer
    │   │   └── DisclaimerBanner.tsx # Medical & regulatory reference notice
    │   └── common/
    │       ├── GlobalSearchModal.tsx # Ctrl+K command palette
    │       ├── FileUploadZone.tsx    # Drag-and-drop uploader with sample loader
    │       └── ToastContainer.tsx    # Floating alert notifications
    │
    └── features/            # Primary application modules
        ├── landing/         # Conversion landing page with tool showcase & pricing
        ├── workspace/       # Cloud library with folders, tags, and search
        ├── viewer/          # Professional PDF reader with TOC, thumbnails & search
        ├── editor/          # Interactive canvas editor with signature pad & baking
        ├── ai/              # AI document intelligence assistant with citations
        ├── tools/           # 40+ PDF tools catalog & interactive runner modals
        ├── comparison/      # Dual-document side-by-side diff analyzer
        ├── scanner/         # Mobile camera scanner with B&W / contrast filters
        ├── batch/           # Multi-file batch queue processor
        ├── workflows/       # Chained pipeline automation builder
        └── admin/           # API key manager, REST API playground, audit trail
```

---

## 🔒 Security & Privacy Notice

- **No Secrets in Repo**: This repository contains no hardcoded private API keys, credentials, or environment secrets.
- **Client-Side Processing**: PDF files uploaded for processing are handled directly inside the user's browser memory and IndexedDB.
- **Medical & Regulatory Disclaimer**: This platform is designed for educational analysis and business productivity. Content generated or modified by AI tools should be independently reviewed by certified personnel before official healthcare or legal execution.

---

## 📄 License

MIT License. Copyright © 2026 DocuVerse Cloud Technologies.
