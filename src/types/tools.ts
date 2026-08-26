export type ToolCategory = 
  | 'organize'
  | 'convert'
  | 'edit'
  | 'optimize'
  | 'security'
  | 'forms_signatures'
  | 'ai_ocr';

export interface ToolDefinition {
  id: string;
  name: string;
  category: ToolCategory;
  shortDesc: string;
  badge?: string;
  iconName: string;
  popular?: boolean;
  isAi?: boolean;
  acceptsFormats: string[];
}

export interface BatchTaskItem {
  id: string;
  file: File;
  name: string;
  sizeBytes: number;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  resultBlob?: Blob;
  resultName?: string;
  errorMessage?: string;
}
