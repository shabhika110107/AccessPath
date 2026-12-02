import { ExternalLink, X } from 'lucide-react';
import { getTourSceneUrl } from '../services/campusTourService.js';

export default function CampusTourViewer({ destination, onClose }) {
  if (!destination) return null;
  const tourUrl = getTourSceneUrl(destination);

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950">
      <div className="h-14 px-3 sm:px-4 flex items-center gap-3 bg-white border-b border-slate-200">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-slate-900 truncate">{destination.name}</p>
          <p className="text-xs text-slate-500">Official Sri Eshwar 360° Campus Tour</p>
        </div>
        <a href={tourUrl} target="_blank" rel="noreferrer"
          className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
          <ExternalLink size={14} /> Open official tour
        </a>
        <button onClick={onClose} aria-label="Close 360 degree tour"
          className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200">
          <X size={18} />
        </button>
      </div>
      <iframe
        title={`360 degree tour: ${destination.name}`}
        src={tourUrl}
        className="w-full border-0"
        style={{ height: 'calc(100vh - 56px)' }}
        allow="fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}
