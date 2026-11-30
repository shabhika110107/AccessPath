import { Play, Video, X } from 'lucide-react';
import { useState } from 'react';

// Demo video references – labelled as demonstration footage
const demoVideos = [
  { id: 'v1', title: 'Campus Overview', location: 'Main Entrance', thumb: 'https://images.unsplash.com/photo-1562774053-701939374585?w=400&q=80', url: null },
  { id: 'v2', title: 'Academic Block Tour', location: 'Block A', thumb: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?w=400&q=80', url: null },
  { id: 'v3', title: 'Library Walkthrough', location: 'Central Library', thumb: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&q=80', url: null },
];

export default function VideoPreview({ buildingId }) {
  const [active, setActive] = useState(null);
  const videos = buildingId ? demoVideos.filter(v => v.location.toLowerCase().includes(buildingId)) : demoVideos;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-4 pt-3 pb-2 flex items-center gap-2">
        <Video size={16} className="text-blue-600" />
        <h4 className="text-sm font-semibold text-gray-800">Visual Route Preview</h4>
        <span className="ml-auto text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Demo footage</span>
      </div>

      <div className="flex gap-3 px-4 pb-4 overflow-x-auto">
        {demoVideos.map(v => (
          <button
            key={v.id}
            onClick={() => setActive(v)}
            className="shrink-0 relative rounded-xl overflow-hidden w-32 h-20 group"
          >
            <img src={v.thumb} alt={v.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex items-center justify-center">
              <div className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center">
                <Play size={14} className="text-blue-600 ml-0.5" />
              </div>
            </div>
            <p className="absolute bottom-1 left-1 right-1 text-white text-xs font-medium truncate drop-shadow">{v.title}</p>
          </button>
        ))}
      </div>

      {active && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setActive(null)}>
          <div className="bg-white rounded-2xl overflow-hidden max-w-md w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <div>
                <p className="font-semibold text-sm text-gray-900">{active.title}</p>
                <p className="text-xs text-gray-500">{active.location}</p>
              </div>
              <button onClick={() => setActive(null)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>
            <div className="aspect-video bg-gray-900 flex items-center justify-center">
              <div className="text-center text-white">
                <Video size={40} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm opacity-70">Demonstration footage</p>
                <p className="text-xs opacity-50 mt-1">Actual campus video will be integrated here</p>
              </div>
            </div>
            <div className="px-4 py-3 bg-amber-50 border-t border-amber-100">
              <p className="text-xs text-amber-700">⚠ This is a placeholder. Not actual Sri Eshwar campus footage.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
