import { useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function BottomSheet({ children, defaultExpanded = false, minHeight = 80 }) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div
      className={`bottom-sheet fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-40 transition-all duration-300 ${expanded ? 'max-h-[80vh]' : ''}`}
      style={{ maxHeight: expanded ? '80vh' : `${minHeight}px`, overflow: 'hidden' }}
    >
      {/* Handle */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex flex-col items-center pt-2 pb-1 gap-1"
      >
        <div className="w-10 h-1 bg-gray-300 rounded-full" />
        {expanded ? <ChevronDown size={14} className="text-gray-400" /> : <ChevronUp size={14} className="text-gray-400" />}
      </button>

      <div className="overflow-y-auto" style={{ maxHeight: 'calc(80vh - 40px)' }}>
        {children}
      </div>
    </div>
  );
}
