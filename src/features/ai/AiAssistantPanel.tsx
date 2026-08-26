import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  BookOpen,
  HelpCircle,
  Layers,
  FileText,
  Clock,
  Key,
  X,
  CheckCircle2,
  ChevronRight,
  RefreshCw,
  Copy,
  Check
} from 'lucide-react';
import { useAiStore } from '../../stores/aiStore';
import { useDocumentStore } from '../../stores/documentStore';
import { useUserStore } from '../../stores/userStore';

interface AiAssistantPanelProps {
  onClose?: () => void;
}

export const AiAssistantPanel: React.FC<AiAssistantPanelProps> = ({ onClose }) => {
  const {
    messages,
    isThinking,
    activeAiTab,
    summary,
    flashcards,
    quizQuestions,
    setActiveAiTab,
    sendMessage,
    requestSummary,
    requestFlashcards,
    requestQuiz,
    clearChat,
  } = useAiStore();

  const { name: docName, pages, setCurrentPage } = useDocumentStore();
  const { addToast } = useUserStore();

  const [inputPrompt, setInputPrompt] = useState('');
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<string, number>>({});
  const [revealedFlashcards, setRevealedFlashcards] = useState<Record<string, boolean>>({});
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim() || isThinking) return;
    const q = inputPrompt.trim();
    setInputPrompt('');
    await sendMessage(q, docName, pages);
  };

  const handleSuggestedClick = async (suggestion: string) => {
    if (isThinking) return;
    await sendMessage(suggestion, docName, pages);
  };

  const handleCitationClick = (pageNum: number) => {
    setCurrentPage(pageNum);
    addToast({
      type: 'info',
      title: `Jumped to Page ${pageNum}`,
      message: 'Referencing original source text.',
    });
  };

  const handleQuizSelect = (questionId: string, optionIndex: number) => {
    setSelectedQuizAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const toggleFlashcard = (id: string) => {
    setRevealedFlashcards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 text-xs">
      {/* Header */}
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-850">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">AI Document Intelligence</h3>
            <p className="text-[10px] text-slate-400">Contextual analysis with citations</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-md">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center border-b border-slate-200 dark:border-slate-800 px-2 bg-white dark:bg-slate-900 overflow-x-auto hide-scrollbar">
        <button
          onClick={() => setActiveAiTab('chat')}
          className={`px-3 py-2 font-semibold border-b-2 text-xs transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeAiTab === 'chat'
              ? 'border-brand-600 text-brand-700 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Chat
        </button>

        <button
          onClick={() => {
            setActiveAiTab('summary');
            if (!summary) requestSummary(docName, pages);
          }}
          className={`px-3 py-2 font-semibold border-b-2 text-xs transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeAiTab === 'summary'
              ? 'border-brand-600 text-brand-700 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Summary
        </button>

        <button
          onClick={() => {
            setActiveAiTab('flashcards');
            if (flashcards.length === 0) requestFlashcards(docName, pages);
          }}
          className={`px-3 py-2 font-semibold border-b-2 text-xs transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeAiTab === 'flashcards'
              ? 'border-brand-600 text-brand-700 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Flashcards
        </button>

        <button
          onClick={() => {
            setActiveAiTab('quiz');
            if (quizQuestions.length === 0) requestQuiz(docName, pages);
          }}
          className={`px-3 py-2 font-semibold border-b-2 text-xs transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeAiTab === 'quiz'
              ? 'border-brand-600 text-brand-700 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          Quiz
        </button>
      </div>

      {/* Main Tab Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {activeAiTab === 'chat' && (
          <div className="space-y-3">
            {messages.map((msg, idx) => (
              <div
                key={msg.id}
                className={`p-3 rounded-2xl space-y-2 animate-fade-in ${
                  msg.role === 'user'
                    ? 'bg-brand-600 text-white ml-6 rounded-br-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 mr-4 rounded-bl-xs'
                }`}
              >
                <div className="leading-relaxed whitespace-pre-wrap">{msg.content}</div>

                {/* Page Citations */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/50 dark:border-slate-700/50 space-y-1">
                    <div className="text-[10px] font-bold text-brand-700 dark:text-brand-400 uppercase tracking-wider">
                      Sources & Page Citations:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.citations.map((c, cIdx) => (
                        <button
                          key={cIdx}
                          onClick={() => handleCitationClick(c.pageNumber)}
                          className="px-2 py-1 rounded-md bg-white dark:bg-slate-900 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 text-[10px] font-semibold flex items-center gap-1 hover:bg-brand-50 transition-colors"
                        >
                          <BookOpen className="w-3 h-3 text-brand-600" />
                          <span>Page {c.pageNumber}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Follow up suggestions */}
                {msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && idx === messages.length - 1 && (
                  <div className="pt-2 space-y-1">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                      Suggested follow-ups:
                    </div>
                    <div className="space-y-1">
                      {msg.suggestedQuestions.map((sq, sqIdx) => (
                        <button
                          key={sqIdx}
                          onClick={() => handleSuggestedClick(sq)}
                          className="w-full text-left p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brand-400 text-[11px] flex items-center justify-between"
                        >
                          <span>{sq}</span>
                          <ChevronRight className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isThinking && (
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center gap-2 animate-pulse">
                <Sparkles className="w-4 h-4 text-brand-600 animate-spin" />
                <span>AI is analyzing document and citations...</span>
              </div>
            )}
          </div>
        )}

        {/* Executive Summary Tab */}
        {activeAiTab === 'summary' && (
          <div className="space-y-4">
            {summary ? (
              <div className="space-y-3 animate-fade-in">
                <div className="card p-3.5 space-y-2 bg-teal-50/50 dark:bg-slate-800 border-teal-200 dark:border-teal-900">
                  <div className="font-bold text-xs text-brand-900 dark:text-brand-300 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-brand-600" /> Executive Overview
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {summary.executiveSummary}
                  </p>
                </div>

                <div className="card p-3.5 space-y-2">
                  <div className="font-bold text-xs text-slate-900 dark:text-white">Key Takeaways</div>
                  <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                    {summary.keyPoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="card p-3.5 space-y-2">
                  <div className="font-bold text-xs text-slate-900 dark:text-white">Obligations & Actions</div>
                  <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                    {summary.actionItems.map((ai, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Clock className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                        <span>{ai}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Extracted Entities: Dates, Orgs, Amounts */}
                <div className="card p-3.5 space-y-2">
                  <div className="font-bold text-xs text-slate-900 dark:text-white">Extracted Key Dates & Figures</div>
                  <div className="flex flex-wrap gap-1.5">
                    {summary.entities.dates.map((d, i) => (
                      <span key={i} className="badge badge-amber text-[10px]">{d}</span>
                    ))}
                    {summary.entities.amounts.map((a, i) => (
                      <span key={i} className="badge badge-teal text-[10px]">{a}</span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 space-y-3">
                <RefreshCw className="w-6 h-6 text-brand-600 animate-spin mx-auto" />
                <p className="text-xs text-slate-500">Generating document summary...</p>
              </div>
            )}
          </div>
        )}

        {/* Flashcards Tab */}
        {activeAiTab === 'flashcards' && (
          <div className="space-y-3">
            <div className="text-[11px] text-slate-500 mb-2">Click any flashcard to flip and reveal the answer:</div>
            {flashcards.map((fc) => {
              const isRevealed = revealedFlashcards[fc.id];
              return (
                <div
                  key={fc.id}
                  onClick={() => toggleFlashcard(fc.id)}
                  className={`card p-4 cursor-pointer transition-all duration-200 border ${
                    isRevealed
                      ? 'border-brand-400 bg-brand-50/40 dark:bg-slate-800 shadow-md'
                      : 'border-slate-200 hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5">
                    <span className="badge badge-teal py-0 text-[9px]">Card</span>
                    {fc.sourcePage && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCitationClick(fc.sourcePage!);
                        }}
                        className="text-brand-600 underline font-semibold"
                      >
                        Page {fc.sourcePage}
                      </button>
                    )}
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-white text-xs mb-2">
                    {fc.question}
                  </div>
                  {isRevealed ? (
                    <div className="pt-2 border-t border-brand-200/60 text-slate-700 dark:text-slate-200 leading-relaxed text-xs animate-fade-in">
                      <strong className="text-brand-700 dark:text-brand-400">Answer: </strong>
                      {fc.answer}
                    </div>
                  ) : (
                    <div className="text-[10px] text-brand-600 font-medium pt-1">
                      Tap to reveal answer →
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Quiz Tab */}
        {activeAiTab === 'quiz' && (
          <div className="space-y-4">
            {quizQuestions.map((q, qIdx) => {
              const userChoice = selectedQuizAnswers[q.id];
              const isAnswered = typeof userChoice === 'number';
              const isCorrect = userChoice === q.correctIndex;

              return (
                <div key={q.id} className="card p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="font-bold text-slate-700 dark:text-slate-300">Question {qIdx + 1}</span>
                    {q.sourcePage && <span>From Page {q.sourcePage}</span>}
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white leading-relaxed">
                    {q.question}
                  </div>

                  <div className="space-y-1.5 pt-1">
                    {q.options.map((opt, optIdx) => {
                      let btnStyle = 'border-slate-200 hover:bg-slate-50 dark:border-slate-700';
                      if (isAnswered) {
                        if (optIdx === q.correctIndex) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                        } else if (optIdx === userChoice) {
                          btnStyle = 'border-rose-500 bg-rose-50 text-rose-900';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          disabled={isAnswered}
                          onClick={() => handleQuizSelect(q.id, optIdx)}
                          className={`w-full text-left p-2 rounded-xl border text-xs transition-all ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className={`p-2.5 rounded-xl text-[11px] leading-relaxed animate-fade-in ${
                      isCorrect ? 'bg-emerald-50 text-emerald-900 border border-emerald-200' : 'bg-rose-50 text-rose-900 border border-rose-200'
                    }`}>
                      <div className="font-bold mb-0.5">{isCorrect ? '✓ Correct!' : '✗ Incorrect'}</div>
                      <div>{q.explanation}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Chat Input Footer (Visible on chat tab) */}
      {activeAiTab === 'chat' && (
        <form onSubmit={handleSend} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="relative flex items-center">
            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Ask about this document..."
              className="input pr-10 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={!inputPrompt.trim() || isThinking}
              className="absolute right-1.5 p-1.5 rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-30 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5 px-1">
            <span>Powered by DocuVerse NLP Engine</span>
            <button type="button" onClick={clearChat} className="hover:text-slate-600 underline">
              Reset Chat
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
