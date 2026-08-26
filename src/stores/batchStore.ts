import { create } from 'zustand';
import { BatchTaskItem } from '../types/tools';
import { compressPdf, addWatermark, sanitizeMetadata } from '../services/pdfEngine';

interface BatchState {
  tasks: BatchTaskItem[];
  isProcessing: boolean;
  activeBatchAction: 'compress' | 'watermark' | 'sanitize' | 'convert_images';
  watermarkText: string;

  // Actions
  addTasks: (files: File[]) => void;
  removeTask: (id: string) => void;
  clearTasks: () => void;
  setActiveBatchAction: (action: 'compress' | 'watermark' | 'sanitize' | 'convert_images') => void;
  setWatermarkText: (text: string) => void;
  processBatch: () => Promise<void>;
}

export const useBatchStore = create<BatchState>((set, get) => ({
  tasks: [],
  isProcessing: false,
  activeBatchAction: 'compress',
  watermarkText: 'CONFIDENTIAL',

  addTasks: (files) => {
    const newTasks: BatchTaskItem[] = files.map((file) => ({
      id: `task-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      file,
      name: file.name,
      sizeBytes: file.size,
      status: 'pending',
      progress: 0,
    }));
    set((state) => ({ tasks: [...state.tasks, ...newTasks] }));
  },

  removeTask: (id) => {
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
  },

  clearTasks: () => set({ tasks: [], isProcessing: false }),

  setActiveBatchAction: (activeBatchAction) => set({ activeBatchAction }),
  setWatermarkText: (watermarkText) => set({ watermarkText }),

  processBatch: async () => {
    const { tasks, activeBatchAction, watermarkText } = get();
    if (tasks.length === 0 || get().isProcessing) return;

    set({ isProcessing: true });

    for (const task of tasks) {
      if (task.status === 'completed') continue;

      set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === task.id ? { ...t, status: 'processing', progress: 30 } : t
        ),
      }));

      try {
        const arrayBuffer = await task.file.arrayBuffer();
        const inputBytes = new Uint8Array(arrayBuffer);
        let outputBytes: Uint8Array;
        let resultName = `processed_${task.name}`;

        if (activeBatchAction === 'compress') {
          outputBytes = await compressPdf(inputBytes, 'recommended');
          resultName = `compressed_${task.name}`;
        } else if (activeBatchAction === 'watermark') {
          outputBytes = await addWatermark(inputBytes, {
            text: watermarkText || 'CONFIDENTIAL',
            opacity: 0.2,
            fontSize: 42,
            color: '#ef4444',
            rotationDegrees: 45,
          });
          resultName = `watermarked_${task.name}`;
        } else {
          outputBytes = await sanitizeMetadata(inputBytes);
          resultName = `sanitized_${task.name}`;
        }

        const resultBlob = new Blob([outputBytes.buffer as ArrayBuffer], { type: 'application/pdf' });

        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === task.id
              ? {
                  ...t,
                  status: 'completed',
                  progress: 100,
                  resultBlob,
                  resultName,
                }
              : t
          ),
        }));
      } catch (err: any) {
        console.error('Batch task error:', err);
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === task.id
              ? {
                  ...t,
                  status: 'error',
                  progress: 0,
                  errorMessage: err?.message || 'Processing failed',
                }
              : t
          ),
        }));
      }
    }

    set({ isProcessing: false });
  },
}));
