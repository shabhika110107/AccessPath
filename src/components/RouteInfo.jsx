import { Clock, Footprints, Navigation, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { useState } from 'react';

const stepIcons = {
  start: '🟢',
  walk: '🚶',
  turn: '↩️',
  stairs: '🪜',
  elevator: '🛗',
  enter: '🚪',
  arrive: '🔴',
};

export default function RouteInfo({ route, directions, origin, destination, onStartNavigation, onClear }) {
  const [expanded, setExpanded] = useState(false);
  if (!route) return null;

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Summary */}
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900 text-sm">Route Found</h3>
          {onClear && (
            <button onClick={onClear} className="text-xs text-gray-500 hover:text-gray-700 underline">Clear</button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-600 mb-3">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span className="truncate">{origin?.name}</span>
          <ArrowRight size={12} className="text-gray-400 shrink-0" />
          <div className="w-2 h-2 rounded-full bg-red-500"></div>
          <span className="truncate">{destination?.name}</span>
        </div>

        <div className="flex gap-3">
          <div className="flex-1 bg-blue-50 rounded-xl px-3 py-2 flex items-center gap-2">
            <Footprints size={16} className="text-blue-600" />
            <div>
              <p className="text-xs text-blue-500">Distance</p>
              <p className="text-sm font-bold text-blue-700">{route.totalDistance}m</p>
            </div>
          </div>
          <div className="flex-1 bg-green-50 rounded-xl px-3 py-2 flex items-center gap-2">
            <Clock size={16} className="text-green-600" />
            <div>
              <p className="text-xs text-green-500">Est. Time</p>
              <p className="text-sm font-bold text-green-700">{route.estimatedMinutes} min</p>
            </div>
          </div>
        </div>
      </div>

      {/* Directions toggle */}
      {directions?.length > 0 && (
        <>
          <button
            onClick={() => setExpanded(e => !e)}
            className="w-full flex items-center justify-between px-4 py-2 bg-gray-50 border-t border-gray-100 text-xs text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <span>{directions.length} steps</span>
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {expanded && (
            <div className="max-h-48 overflow-y-auto">
              {directions.map((step, i) => (
                <div key={i} className="flex items-start gap-3 px-4 py-2.5 border-b border-gray-50 last:border-0">
                  <span className="text-base shrink-0 mt-0.5">{stepIcons[step.type] || '•'}</span>
                  <div className="flex-1">
                    <p className="text-xs text-gray-700">{step.text}</p>
                  </div>
                  <span className="text-xs text-gray-400 shrink-0">{i + 1}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Start button */}
      <div className="px-4 pb-4 pt-3">
        <button
          onClick={onStartNavigation}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-3 rounded-xl transition-colors shadow-sm"
        >
          <Navigation size={16} />
          Start Navigation
        </button>
      </div>
    </div>
  );
}
