import React, { useState, useEffect } from 'react';
import {
  Layers,
  Search,
  ArrowRight,
  Combine,
  Split,
  LayoutGrid,
  RotateCw,
  FileSymlink,
  Trash2,
  PenTool,
  Stamp,
  Hash,
  EyeOff,
  Image,
  Images,
  FileText,
  Code,
  Minimize2,
  Lock,
  Unlock,
  Signature,
  CheckSquare,
  Sparkles,
  ScanText,
  GitCompare,
  Camera,
  ShieldAlert
} from 'lucide-react';
import { TOOL_REGISTRY, TOOL_CATEGORIES } from '../../data/toolRegistry';
import { ToolDefinition, ToolCategory } from '../../types/tools';
import { useUserStore } from '../../stores/userStore';
import { ToolRunnerModal } from './ToolRunnerModal';
import { DisclaimerBanner } from '../../components/layout/DisclaimerBanner';

export const ToolkitView: React.FC = () => {
  const { activeToolId, openTool } = useUserStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModalTool, setActiveModalTool] = useState<ToolDefinition | null>(null);

  useEffect(() => {
    if (activeToolId) {
      const found = TOOL_REGISTRY.find((t) => t.id === activeToolId);
      if (found) setActiveModalTool(found);
    }
  }, [activeToolId]);

  const filteredTools = TOOL_REGISTRY.filter((tool) => {
    if (selectedCategory !== 'all' && tool.category !== selectedCategory) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortDesc.toLowerCase().includes(q) ||
        tool.category.includes(q)
      );
    }
    return true;
  });

  const getToolIcon = (iconName: string) => {
    switch (iconName) {
      case 'Combine': return Combine;
      case 'Split': return Split;
      case 'LayoutGrid': return LayoutGrid;
      case 'RotateCw': return RotateCw;
      case 'FileSymlink': return FileSymlink;
      case 'Trash2': return Trash2;
      case 'PenTool': return PenTool;
      case 'Stamp': return Stamp;
      case 'Hash': return Hash;
      case 'EyeOff': return EyeOff;
      case 'Image': return Image;
      case 'Images': return Images;
      case 'FileText': return FileText;
      case 'Code': return Code;
      case 'Minimize2': return Minimize2;
      case 'ShieldAlert': return ShieldAlert;
      case 'Lock': return Lock;
      case 'Unlock': return Unlock;
      case 'Signature': return Signature;
      case 'CheckSquare': return CheckSquare;
      case 'Sparkles': return Sparkles;
      case 'ScanText': return ScanText;
      case 'GitCompare': return GitCompare;
      case 'Camera': return Camera;
      default: return Layers;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20">
      <DisclaimerBanner />

      {/* Header and Search */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="section-title text-brand-600 mb-1">Toolkit Suite</div>
            <h1 className="text-heading font-extrabold text-slate-900">
              Universal PDF & Document Operations
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Select any tool to process, convert, edit, sign, or analyze your PDF documents locally.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 40+ PDF tools..."
              className="input pl-9 py-2 text-xs"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-1">
          {TOOL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tool Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredTools.map((tool) => {
          const Icon = getToolIcon(tool.iconName);
          return (
            <div
              key={tool.id}
              onClick={() => setActiveModalTool(tool)}
              className="card-interactive p-4 bg-white flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className={`p-2.5 rounded-xl ${
                    tool.isAi ? 'bg-teal-50 text-brand-700' : 'bg-slate-100 text-slate-700'
                  } group-hover:bg-brand-50 group-hover:text-brand-600 transition-colors`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  {tool.badge && (
                    <span className="badge badge-teal text-[9px] py-0">{tool.badge}</span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-slate-900 mt-3 group-hover:text-brand-700 transition-colors">
                  {tool.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {tool.shortDesc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-brand-600 font-semibold">
                <span>Run Tool</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Tool Runner Modal */}
      {activeModalTool && (
        <ToolRunnerModal
          tool={activeModalTool}
          onClose={() => setActiveModalTool(null)}
        />
      )}
    </div>
  );
};
