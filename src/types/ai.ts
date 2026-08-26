export interface AiCitation {
  pageNumber: number;
  snippet: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  citations?: AiCitation[];
  suggestedQuestions?: string[];
  isThinking?: boolean;
}

export interface AiSummary {
  executiveSummary: string;
  keyPoints: string[];
  actionItems: string[];
  entities: {
    dates: string[];
    organizations: string[];
    people: string[];
    amounts: string[];
  };
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  sourcePage?: number;
  tags?: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourcePage?: number;
}

export interface DocumentDiffItem {
  type: 'added' | 'removed' | 'modified';
  pageNumber: number;
  title: string;
  description: string;
  oldContent?: string;
  newContent?: string;
}

export interface DocumentComparisonResult {
  docAName: string;
  docBName: string;
  similarityScore: number;
  summary: string;
  diffs: DocumentDiffItem[];
}
