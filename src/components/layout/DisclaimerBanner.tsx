import React from 'react';
import { AlertTriangle, ShieldCheck, X } from 'lucide-react';

interface DisclaimerBannerProps {
  compact?: boolean;
  onDismiss?: () => void;
}

export const DisclaimerBanner: React.FC<DisclaimerBannerProps> = ({ compact = false, onDismiss }) => {
  if (compact) {
    return (
      <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50/90 border border-amber-200/80 px-3 py-1.5 rounded-lg">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
        <span className="truncate">
          <strong className="font-semibold">Reference Only:</strong> Educational & clinical reference. Consult certified professionals for diagnostics.
        </span>
      </div>
    );
  }

  return (
    <aside aria-label="Medical and Clinical Reference Notice" className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 shadow-xs">
      <div className="flex items-start gap-3">
        <div className="p-1 rounded-md bg-amber-100/80 text-amber-700 mt-0.5 flex-shrink-0">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div className="text-xs sm:text-sm text-amber-900 leading-relaxed">
          <span className="font-semibold text-amber-950">For Reference & Productivity Purposes Only.</span>{' '}
          This document intelligence platform does not constitute official legal, medical, or diagnostic advice. Sensitive records are processed with local client-side encryption. Always verify critical data with certified authorities.
        </div>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-amber-600 hover:text-amber-800 p-1 rounded-md hover:bg-amber-100 transition-colors"
          title="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </aside>
  );
};
