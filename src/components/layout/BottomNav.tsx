import React from 'react';
import { Home, FolderKanban, Layers, Camera, Sparkles, BookOpen } from 'lucide-react';
import { useUserStore, AppView } from '../../stores/userStore';
import { useDocumentStore } from '../../stores/documentStore';

export const BottomNav: React.FC = () => {
  const { currentView, setCurrentView } = useUserStore();
  const { id: docId } = useDocumentStore();

  const tabs: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'landing', label: 'Home', icon: Home },
    { id: 'workspace', label: 'Library', icon: FolderKanban },
    { id: 'tools', label: 'Tools', icon: Layers },
    { id: 'scanner', label: 'Scan', icon: Camera },
    { id: docId ? 'viewer' : 'comparison', label: docId ? 'Reader' : 'Compare', icon: docId ? BookOpen : Sparkles },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-lg transition-transform pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around px-1 py-1.5 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentView(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 min-w-[56px] min-h-[44px] rounded-xl transition-all ${
                isActive
                  ? 'text-brand-600 font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'scale-110 text-brand-600' : 'text-slate-400'}`} />
              <span className={`text-[10px] font-medium tracking-tight ${isActive ? 'text-brand-700' : 'text-slate-500'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
