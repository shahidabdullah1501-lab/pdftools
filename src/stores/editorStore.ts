import { create } from 'zustand';
import { AnnotationTool, EditorAnnotation } from '../types/pdf';

interface EditorState {
  activeTool: AnnotationTool;
  color: string;
  strokeWidth: number;
  opacity: number;
  fontSize: number;
  activeStampType: 'APPROVED' | 'CONFIDENTIAL' | 'DRAFT' | 'REJECTED' | 'URGENT' | 'FINAL';
  signatureDataUrl: string | null;
  annotations: EditorAnnotation[];
  selectedAnnotationId: string | null;
  undoStack: EditorAnnotation[][];
  redoStack: EditorAnnotation[][];

  // Actions
  setActiveTool: (tool: AnnotationTool) => void;
  setColor: (color: string) => void;
  setStrokeWidth: (width: number) => void;
  setOpacity: (opacity: number) => void;
  setFontSize: (fontSize: number) => void;
  setActiveStampType: (stampType: 'APPROVED' | 'CONFIDENTIAL' | 'DRAFT' | 'REJECTED' | 'URGENT' | 'FINAL') => void;
  setSignatureDataUrl: (url: string | null) => void;
  setSelectedAnnotationId: (id: string | null) => void;
  addAnnotation: (annotation: EditorAnnotation) => void;
  updateAnnotation: (id: string, updates: Partial<EditorAnnotation>) => void;
  deleteAnnotation: (id: string) => void;
  clearAllAnnotations: () => void;
  setAnnotations: (annotations: EditorAnnotation[]) => void;
  undo: () => void;
  redo: () => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  activeTool: 'select',
  color: '#0d9488', // Brand primary teal
  strokeWidth: 3,
  opacity: 1.0,
  fontSize: 16,
  activeStampType: 'APPROVED',
  signatureDataUrl: null,
  annotations: [],
  selectedAnnotationId: null,
  undoStack: [],
  redoStack: [],

  setActiveTool: (activeTool) => set({ activeTool, selectedAnnotationId: null }),
  setColor: (color) => set({ color }),
  setStrokeWidth: (strokeWidth) => set({ strokeWidth }),
  setOpacity: (opacity) => set({ opacity }),
  setFontSize: (fontSize) => set({ fontSize }),
  setActiveStampType: (activeStampType) => set({ activeStampType }),
  setSignatureDataUrl: (signatureDataUrl) => set({ signatureDataUrl }),
  setSelectedAnnotationId: (selectedAnnotationId) => set({ selectedAnnotationId }),

  addAnnotation: (annotation) => {
    const { annotations, undoStack } = get();
    set({
      undoStack: [...undoStack, annotations],
      redoStack: [],
      annotations: [...annotations, annotation],
      selectedAnnotationId: annotation.id,
    });
  },

  updateAnnotation: (id, updates) => {
    const { annotations, undoStack } = get();
    set({
      undoStack: [...undoStack, annotations],
      redoStack: [],
      annotations: annotations.map((ann) =>
        ann.id === id ? ({ ...ann, ...updates } as EditorAnnotation) : ann
      ),
    });
  },

  deleteAnnotation: (id) => {
    const { annotations, undoStack } = get();
    set({
      undoStack: [...undoStack, annotations],
      redoStack: [],
      annotations: annotations.filter((ann) => ann.id !== id),
      selectedAnnotationId: null,
    });
  },

  clearAllAnnotations: () => {
    const { annotations, undoStack } = get();
    set({
      undoStack: [...undoStack, annotations],
      redoStack: [],
      annotations: [],
      selectedAnnotationId: null,
    });
  },

  setAnnotations: (annotations) => set({ annotations, undoStack: [], redoStack: [] }),

  undo: () => {
    const { undoStack, annotations, redoStack } = get();
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    const newUndo = undoStack.slice(0, -1);
    set({
      annotations: previous,
      undoStack: newUndo,
      redoStack: [...redoStack, annotations],
      selectedAnnotationId: null,
    });
  },

  redo: () => {
    const { redoStack, annotations, undoStack } = get();
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    const newRedo = redoStack.slice(0, -1);
    set({
      annotations: next,
      redoStack: newRedo,
      undoStack: [...undoStack, annotations],
      selectedAnnotationId: null,
    });
  },
}));
