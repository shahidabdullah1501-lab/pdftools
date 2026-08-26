import React, { useEffect } from 'react';
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';
import { Footer } from './components/layout/Footer';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { ToastContainer } from './components/common/ToastContainer';

import { LandingPage } from './features/landing/LandingPage';
import { WorkspaceView } from './features/workspace/WorkspaceView';
import { PdfViewer } from './features/viewer/PdfViewer';
import { PdfEditor } from './features/editor/PdfEditor';
import { ToolkitView } from './features/tools/ToolkitView';
import { DocumentComparison } from './features/comparison/DocumentComparison';
import { DocumentScanner } from './features/scanner/DocumentScanner';
import { BatchProcessing } from './features/batch/BatchProcessing';
import { SmartWorkflowBuilder } from './features/workflows/SmartWorkflowBuilder';
import { AdminApiPortal } from './features/admin/AdminApiPortal';

import { useUserStore } from './stores/userStore';
import { useWorkspaceStore } from './stores/workspaceStore';

export const App: React.FC = () => {
  const { currentView } = useUserStore();
  const { initializeWorkspace } = useWorkspaceStore();

  useEffect(() => {
    initializeWorkspace();
  }, [initializeWorkspace]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-brand-500 selection:text-white">
      {/* Global Header */}
      <Header />

      {/* Main View Router */}
      <main className="flex-1 flex flex-col">
        {currentView === 'landing' && <LandingPage />}
        {currentView === 'workspace' && <WorkspaceView />}
        {currentView === 'viewer' && <PdfViewer />}
        {currentView === 'editor' && <PdfEditor />}
        {currentView === 'tools' && <ToolkitView />}
        {currentView === 'comparison' && <DocumentComparison />}
        {currentView === 'scanner' && <DocumentScanner />}
        {currentView === 'batch' && <BatchProcessing />}
        {currentView === 'workflows' && <SmartWorkflowBuilder />}
        {currentView === 'admin' && <AdminApiPortal />}
      </main>

      {/* Footer (Rendered on landing, workspace, tools, workflows, comparison, admin) */}
      {currentView !== 'viewer' && currentView !== 'editor' && <Footer />}

      {/* Mobile Bottom Navigation (lg:hidden) */}
      <BottomNav />

      {/* Global Command Palette & Modals */}
      <GlobalSearchModal />
      <ToastContainer />
    </div>
  );
};

export default App;
