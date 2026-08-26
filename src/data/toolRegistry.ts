import { ToolDefinition } from '../types/tools';

export const TOOL_REGISTRY: ToolDefinition[] = [
  // Organize
  {
    id: 'merge-pdf',
    name: 'Merge PDF',
    category: 'organize',
    shortDesc: 'Combine multiple PDF files into one single document in any order.',
    badge: 'Popular',
    iconName: 'Combine',
    popular: true,
    acceptsFormats: ['.pdf']
  },
  {
    id: 'split-pdf',
    name: 'Split PDF',
    category: 'organize',
    shortDesc: 'Separate one or more pages from a PDF into independent files.',
    badge: 'Essential',
    iconName: 'Split',
    popular: true,
    acceptsFormats: ['.pdf']
  },
  {
    id: 'reorder-pages',
    name: 'Organize & Reorder',
    category: 'organize',
    shortDesc: 'Drag, reorder, duplicate, or delete specific pages in your PDF.',
    iconName: 'LayoutGrid',
    popular: true,
    acceptsFormats: ['.pdf']
  },
  {
    id: 'rotate-pdf',
    name: 'Rotate Pages',
    category: 'organize',
    shortDesc: 'Rotate individual or all pages by 90°, 180°, or 270° clockwise.',
    iconName: 'RotateCw',
    acceptsFormats: ['.pdf']
  },
  {
    id: 'extract-pages',
    name: 'Extract Pages',
    category: 'organize',
    shortDesc: 'Extract selected page numbers into a clean new PDF file.',
    iconName: 'FileSymlink',
    acceptsFormats: ['.pdf']
  },
  {
    id: 'delete-pages',
    name: 'Delete Pages',
    category: 'organize',
    shortDesc: 'Remove unwanted pages permanently from your document.',
    iconName: 'Trash2',
    acceptsFormats: ['.pdf']
  },

  // Edit & Annotate
  {
    id: 'edit-pdf',
    name: 'Interactive PDF Editor',
    category: 'edit',
    shortDesc: 'Add text, shapes, arrows, notes, stamps, signatures & redactions.',
    badge: 'Full Suite',
    iconName: 'PenTool',
    popular: true,
    acceptsFormats: ['.pdf']
  },
  {
    id: 'add-watermark',
    name: 'Watermark PDF',
    category: 'edit',
    shortDesc: 'Add custom confidential, draft, or custom text watermarks.',
    iconName: 'Stamp',
    popular: true,
    acceptsFormats: ['.pdf']
  },
  {
    id: 'page-numbers',
    name: 'Add Page Numbers',
    category: 'edit',
    shortDesc: 'Insert numbering, headers, and footers with custom positions.',
    iconName: 'Hash',
    acceptsFormats: ['.pdf']
  },
  {
    id: 'redact-pdf',
    name: 'Redact & Sanitize',
    category: 'edit',
    shortDesc: 'Black out confidential medical or financial data permanently.',
    badge: 'Security',
    iconName: 'EyeOff',
    acceptsFormats: ['.pdf']
  },

  // Convert
  {
    id: 'pdf-to-images',
    name: 'PDF to JPG / PNG',
    category: 'convert',
    shortDesc: 'Render and export PDF pages as high-resolution image files.',
    badge: 'Fast',
    iconName: 'Image',
    popular: true,
    acceptsFormats: ['.pdf']
  },
  {
    id: 'images-to-pdf',
    name: 'Images to PDF',
    category: 'convert',
    shortDesc: 'Convert JPG, PNG, WebP images into a formatted PDF file.',
    iconName: 'Images',
    popular: true,
    acceptsFormats: ['.jpg', '.jpeg', '.png', '.webp', '.bmp']
  },
  {
    id: 'pdf-to-text',
    name: 'PDF to Text / Markdown',
    category: 'convert',
    shortDesc: 'Extract raw text, paragraphs, and formatted Markdown from PDF.',
    iconName: 'FileText',
    acceptsFormats: ['.pdf']
  },
  {
    id: 'markdown-to-pdf',
    name: 'Markdown to PDF',
    category: 'convert',
    shortDesc: 'Convert Markdown documentation and clinical notes into styled PDF.',
    iconName: 'Code',
    acceptsFormats: ['.md', '.txt']
  },

  // Optimize
  {
    id: 'compress-pdf',
    name: 'Compress PDF',
    category: 'optimize',
    shortDesc: 'Reduce PDF file size up to 80% while retaining crisp readability.',
    badge: 'Save Space',
    iconName: 'Minimize2',
    popular: true,
    acceptsFormats: ['.pdf']
  },
  {
    id: 'flatten-pdf',
    name: 'Flatten PDF',
    category: 'optimize',
    shortDesc: 'Lock interactive form fields and annotations into static PDF layers.',
    iconName: 'Layers',
    acceptsFormats: ['.pdf']
  },
  {
    id: 'sanitize-metadata',
    name: 'Scrub Metadata',
    category: 'optimize',
    shortDesc: 'Remove author, creator, software stamps, and history for privacy.',
    iconName: 'ShieldAlert',
    acceptsFormats: ['.pdf']
  },

  // Security
  {
    id: 'protect-pdf',
    name: 'Protect with Password',
    category: 'security',
    shortDesc: 'Encrypt your PDF with standard password protection.',
    badge: 'AES',
    iconName: 'Lock',
    popular: true,
    acceptsFormats: ['.pdf']
  },
  {
    id: 'unlock-pdf',
    name: 'Unlock Protected PDF',
    category: 'security',
    shortDesc: 'Remove password restrictions from authorized PDF documents.',
    iconName: 'Unlock',
    acceptsFormats: ['.pdf']
  },

  // Forms & Signatures
  {
    id: 'sign-pdf',
    name: 'E-Sign PDF',
    category: 'forms_signatures',
    shortDesc: 'Draw, type, or upload digital signatures and place them anywhere.',
    badge: 'Legal',
    iconName: 'Signature',
    popular: true,
    acceptsFormats: ['.pdf']
  },
  {
    id: 'form-builder',
    name: 'Fill & Build Forms',
    category: 'forms_signatures',
    shortDesc: 'Fill out PDF form fields, checkboxes, radios, and export responses.',
    iconName: 'CheckSquare',
    acceptsFormats: ['.pdf']
  },

  // AI & OCR
  {
    id: 'ai-assistant',
    name: 'AI Document Chat & Insights',
    category: 'ai_ocr',
    shortDesc: 'Summarize, ask questions with page citations, extract key data.',
    badge: 'AI Smart',
    iconName: 'Sparkles',
    popular: true,
    isAi: true,
    acceptsFormats: ['.pdf']
  },
  {
    id: 'ocr-pdf',
    name: 'OCR Scanned Document',
    category: 'ai_ocr',
    shortDesc: 'Extract editable text from scanned pages and photos using OCR.',
    badge: 'OCR',
    iconName: 'ScanText',
    popular: true,
    isAi: true,
    acceptsFormats: ['.pdf', '.jpg', '.png']
  },
  {
    id: 'compare-pdf',
    name: 'Compare Two PDFs',
    category: 'ai_ocr',
    shortDesc: 'Side-by-side visual diff and AI summary of changes between versions.',
    badge: 'Diff',
    iconName: 'GitCompare',
    popular: true,
    isAi: true,
    acceptsFormats: ['.pdf']
  },
  {
    id: 'camera-scanner',
    name: 'Mobile Document Scanner',
    category: 'ai_ocr',
    shortDesc: 'Use device camera with perspective correction & B&W filters to scan to PDF.',
    badge: 'Mobile',
    iconName: 'Camera',
    popular: true,
    acceptsFormats: ['.jpg', '.png']
  }
];

export const TOOL_CATEGORIES = [
  { id: 'all', label: 'All Tools' },
  { id: 'organize', label: 'Organize & Pages' },
  { id: 'edit', label: 'Edit & Annotate' },
  { id: 'convert', label: 'Convert Formats' },
  { id: 'optimize', label: 'Compress & Optimize' },
  { id: 'security', label: 'Security & Privacy' },
  { id: 'forms_signatures', label: 'Sign & Forms' },
  { id: 'ai_ocr', label: 'AI & OCR Tools' },
] as const;
