import { X, CheckCircle2, Circle, MapPin, Navigation } from 'lucide-react';

const STEP_ICONS = {
  start:    { emoji: '🟢', label: 'Start' },
  walk:     { emoji: '🚶', label: 'Walk' },
  turn:     { emoji: '↩️', label: 'Turn' },
  stairs:   { emoji: '🪜', label: 'Stairs' },
  elevator: { emoji: '🛗', label: 'Elevator' },
  enter:    { emoji: '🚪', label: 'Enter' },
  arrive:   { emoji: '📍', label: 'Arrive' },
};

export default function RouteInstructions({ directions, stepIndex = 0, isNavigating, onClose }) {
  if (!directions?.length) return null;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-2">
          <Navigation size={16} className="text-blue-600" />
          <h3 className="font-bold text-gray-900 text-sm">Route Instructions</h3>
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">{directions.length} steps</span>
        </div>
        <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
          <X size={15} />
        </button>
      </div>

      {/* Steps */}
      <div className="flex-1 overflow-y-auto">
        {directions.map((step, i) => {
          const isDone = isNavigating && i < stepIndex;
          const isCurrent = isNavigating && i === stepIndex;
          const icon = STEP_ICONS[step.type] || STEP_ICONS.walk;

          return (
            <div
              key={i}
              className={`flex items-start gap-3 px-4 py-3 border-b border-gray-50 last:border-0 transition-colors ${
                isCurrent ? 'bg-blue-50 border-l-2 border-l-blue-500' : isDone ? 'opacity-45' : ''
              }`}
            >
              {/* Step number / status */}
              <div className="flex flex-col items-center shrink-0 mt-0.5">
                {isDone ? (
                  <CheckCircle2 size={18} className="text-green-500" />
                ) : isCurrent ? (
                  <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                    <MapPin size={10} className="text-white" />
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-gray-200 flex items-center justify-center">
                    <span className="text-xs text-gray-400 font-semibold">{i + 1}</span>
                  </div>
                )}
                {i < directions.length - 1 && (
                  <div className={`w-0.5 h-4 mt-1 ${isDone ? 'bg-green-200' : 'bg-gray-100'}`} />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pb-1">
                <div className="flex items-center gap-2">
                  <span className="text-base leading-none">{icon.emoji}</span>
                  <p className={`text-sm leading-snug ${isCurrent ? 'font-semibold text-blue-900' : isDone ? 'text-gray-400' : 'text-gray-700'}`}>
                    {step.text}
                  </p>
                </div>
                {step.distance && (
                  <p className="text-xs text-gray-400 mt-0.5 ml-6">{step.distance}m</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!isNavigating && (
        <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 shrink-0">
          <p className="text-xs text-gray-500 text-center">Start navigation to track your progress</p>
        </div>
      )}
    </div>
  );
}
