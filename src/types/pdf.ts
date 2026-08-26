export type PageRotation = 0 | 90 | 180 | 270;

export interface DocumentMetadata {
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string[];
  creator?: string;
  producer?: string;
  creationDate?: Date;
  modificationDate?: Date;
  pageCount: number;
  fileSizeBytes: number;
  pdfVersion?: string;
  isEncrypted?: boolean;
}

export type AnnotationTool = 
  | 'select'
  | 'text'
  | 'draw'
  | 'highlight'
  | 'rectangle'
  | 'circle'
  | 'arrow'
  | 'note'
  | 'signature'
  | 'stamp'
  | 'redact'
  | 'eraser';

export interface BaseAnnotation {
  id: string;
  pageIndex: number;
  tool: AnnotationTool;
  createdAt: number;
  color: string;
  opacity: number;
}

export interface TextAnnotation extends BaseAnnotation {
  tool: 'text';
  x: number;
  y: number;
  text: string;
  fontSize: number;
  fontFamily: string;
  isBold?: boolean;
  isItalic?: boolean;
}

export interface DrawAnnotation extends BaseAnnotation {
  tool: 'draw' | 'highlight';
  points: { x: number; y: number }[];
  strokeWidth: number;
}

export interface ShapeAnnotation extends BaseAnnotation {
  tool: 'rectangle' | 'circle';
  x: number;
  y: number;
  width: number;
  height: number;
  strokeWidth: number;
  fillColor?: string;
}

export interface ArrowAnnotation extends BaseAnnotation {
  tool: 'arrow';
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  strokeWidth: number;
}

export interface NoteAnnotation extends BaseAnnotation {
  tool: 'note';
  x: number;
  y: number;
  comment: string;
  author: string;
}

export interface StampAnnotation extends BaseAnnotation {
  tool: 'stamp';
  x: number;
  y: number;
  stampType: 'APPROVED' | 'CONFIDENTIAL' | 'DRAFT' | 'REJECTED' | 'URGENT' | 'FINAL';
}

export interface RedactAnnotation extends BaseAnnotation {
  tool: 'redact';
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SignatureAnnotation extends BaseAnnotation {
  tool: 'signature';
  x: number;
  y: number;
  width: number;
  height: number;
  dataUrl: string;
}

export type EditorAnnotation =
  | TextAnnotation
  | DrawAnnotation
  | ShapeAnnotation
  | ArrowAnnotation
  | NoteAnnotation
  | StampAnnotation
  | RedactAnnotation
  | SignatureAnnotation;

export interface PageInfo {
  pageNumber: number;
  width: number;
  height: number;
  rotation: PageRotation;
  text?: string;
  thumbnailUrl?: string;
}

export interface PdfDocumentState {
  id: string;
  name: string;
  sizeBytes: number;
  data: Uint8Array | null;
  pageCount: number;
  pages: PageInfo[];
  metadata: DocumentMetadata;
  annotations: EditorAnnotation[];
  lastModified: number;
}

export interface WatermarkOptions {
  text: string;
  opacity: number;
  fontSize: number;
  color: string;
  rotationDegrees: number;
  isTile?: boolean;
}

export interface PageNumberOptions {
  format: 'number' | 'page_of_total' | 'roman';
  position: 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right' | 'top-left';
  fontSize: number;
  startFrom: number;
}
