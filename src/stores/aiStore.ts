import { create } from 'zustand';
import { AiChatMessage, AiSummary, Flashcard, QuizQuestion, DocumentComparisonResult } from '../types/ai';
import { generateDocumentSummary, askDocumentAi, generateFlashcards, generateQuiz, compareDocuments } from '../services/aiEngine';
import { PageInfo } from '../types/pdf';

interface AiState {
  messages: AiChatMessage[];
  isThinking: boolean;
  activeAiTab: 'chat' | 'summary' | 'flashcards' | 'quiz' | 'diff' | 'ocr';
  summary: AiSummary | null;
  flashcards: Flashcard[];
  quizQuestions: QuizQuestion[];
  comparisonResult: DocumentComparisonResult | null;

  // Actions
  setActiveAiTab: (tab: 'chat' | 'summary' | 'flashcards' | 'quiz' | 'diff' | 'ocr') => void;
  sendMessage: (userMessage: string, docTitle: string, pages: PageInfo[]) => Promise<void>;
  requestSummary: (docTitle: string, pages: PageInfo[]) => Promise<void>;
  requestFlashcards: (docTitle: string, pages: PageInfo[]) => Promise<void>;
  requestQuiz: (docTitle: string, pages: PageInfo[]) => Promise<void>;
  requestComparison: (docA: { name: string; pages: PageInfo[] }, docB: { name: string; pages: PageInfo[] }) => Promise<void>;
  clearChat: () => void;
}

export const useAiStore = create<AiState>((set, get) => ({
  messages: [
    {
      id: 'welcome-msg',
      role: 'assistant',
      content: 'Hello! I am your local AI Document Assistant. Ask me anything about this document, request an executive summary, generate study flashcards, or extract key dates and requirements.',
      timestamp: Date.now(),
      suggestedQuestions: [
        'Summarize this document in 3 bullet points',
        'What are the critical dates, deadlines, or timelines?',
        'Extract all important numbers, metrics, and thresholds',
        'Generate flashcards for quick revision',
      ],
    },
  ],
  isThinking: false,
  activeAiTab: 'chat',
  summary: null,
  flashcards: [],
  quizQuestions: [],
  comparisonResult: null,

  setActiveAiTab: (activeAiTab) => set({ activeAiTab }),

  sendMessage: async (userMessage, docTitle, pages) => {
    const { messages } = get();
    const userMsg: AiChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userMessage,
      timestamp: Date.now(),
    };

    set({
      messages: [...messages, userMsg],
      isThinking: true,
    });

    try {
      const response = await askDocumentAi(userMessage, docTitle, pages, messages);
      const assistantMsg: AiChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        timestamp: Date.now(),
        citations: response.citations,
        suggestedQuestions: response.suggestedFollowUps,
      };

      set((state) => ({
        messages: [...state.messages, assistantMsg],
        isThinking: false,
      }));
    } catch (err) {
      console.error('AI chat failed:', err);
      set({ isThinking: false });
    }
  },

  requestSummary: async (docTitle, pages) => {
    set({ isThinking: true });
    try {
      const summary = await generateDocumentSummary(docTitle, pages);
      set({ summary, isThinking: false, activeAiTab: 'summary' });
    } catch (err) {
      console.error('AI summary failed:', err);
      set({ isThinking: false });
    }
  },

  requestFlashcards: async (docTitle, pages) => {
    set({ isThinking: true });
    try {
      const flashcards = await generateFlashcards(docTitle, pages);
      set({ flashcards, isThinking: false, activeAiTab: 'flashcards' });
    } catch (err) {
      console.error('AI flashcards failed:', err);
      set({ isThinking: false });
    }
  },

  requestQuiz: async (docTitle, pages) => {
    set({ isThinking: true });
    try {
      const quizQuestions = await generateQuiz(docTitle, pages);
      set({ quizQuestions, isThinking: false, activeAiTab: 'quiz' });
    } catch (err) {
      console.error('AI quiz failed:', err);
      set({ isThinking: false });
    }
  },

  requestComparison: async (docA, docB) => {
    set({ isThinking: true });
    try {
      const comparisonResult = await compareDocuments(docA, docB);
      set({ comparisonResult, isThinking: false });
    } catch (err) {
      console.error('AI comparison failed:', err);
      set({ isThinking: false });
    }
  },

  clearChat: () => {
    set({
      messages: [
        {
          id: 'welcome-reset',
          role: 'assistant',
          content: 'Chat session reset. How can I assist you with this document?',
          timestamp: Date.now(),
          suggestedQuestions: [
            'Summarize key takeaways',
            'Find all obligations or requirements',
            'Create 3 flashcards',
          ],
        },
      ],
    });
  },
}));
