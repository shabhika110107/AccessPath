import { Play, Pause, SkipForward, X, Volume2, VolumeX, CheckCircle2, Circle, MapPin, Clock, Footprints } from 'lucide-react';

const stepIcons = {
  start: '🟢', walk: '🚶', turn: '↩️', stairs: '🪜', elevator: '🛗', enter: '🚪', arrive: '🔴',
};

export default function NavigationPanel({ directions, nav, route, onExit }) {
  if (!directions?.length) return null;

  const { stepIndex, running, finished, voiceEnabled, setVoiceEnabled, start, pause, resume, nextStep, progress } = nav;
  const currentStep = directions[stepIndex];
  const remainingSteps = directions.length - stepIndex - 1;
  const remainingDist = route ? Math.round(route.totalDistance * (1 - progress / 100)) : 0;
  const remainingMin = Math.ceil(remainingDist / 80);

  if (finished) {
    return (
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="px-4 py-6 text-center">
          <div className="text-5xl mb-3">🎉</div>
          <h3 className="font-bold text-gray-900 text-lg mb-1">You've Arrived!</h3>
          <p className="text-sm text-gray-500 mb-4">You have reached your destination.</p>
          <button onClick={onExit} className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      {/* Progress bar */}
      <div className="h-1 bg-gray-100">
        <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      {/* Current instruction */}
      <div className="px-4 pt-3 pb-2">
        <div className="flex items-center gap-3 bg-blue-50 rounded-xl px-3 py-3">
          <span className="text-2xl">{stepIcons[currentStep?.type] || '🚶'}</span>
          <p className="text-sm font-semibold text-blue-900 flex-1">{currentStep?.text}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-2 px-4 pb-2">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Footprints size={12} className="text-blue-500" />
          <span>{remainingDist}m left</span>
        </div>
        <span className="text-gray-300">·</span>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Clock size={12} className="text-green-500" />
          <span>{remainingMin} min</span>
        </div>
        <span className="text-gray-300">·</span>
        <span className="text-xs text-gray-500">{remainingSteps} steps left</span>
      </div>

      {/* Steps list */}
      <div className="max-h-36 overflow-y-auto border-t border-gray-50">
        {directions.map((step, i) => (
          <div
            key={i}
            className={`flex items-center gap-3 px-4 py-2 text-xs transition-colors ${
              i === stepIndex ? 'step-active' : i < stepIndex ? 'step-done' : ''
            }`}
          >
            {i < stepIndex ? (
              <CheckCircle2 size={14} className="text-green-500 shrink-0" />
            ) : i === stepIndex ? (
              <MapPin size={14} className="text-blue-600 shrink-0" />
            ) : (
              <Circle size={14} className="text-gray-300 shrink-0" />
            )}
            <span className={i === stepIndex ? 'text-blue-800 font-medium' : 'text-gray-500'}>{step.text}</span>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2 px-4 py-3 border-t border-gray-100">
        <button
          onClick={voiceEnabled ? () => setVoiceEnabled(false) : () => setVoiceEnabled(true)}
          className={`p-2 rounded-lg transition-colors ${voiceEnabled ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}
          title={voiceEnabled ? 'Mute voice' : 'Enable voice'}
        >
          {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>

        {!running ? (
          <button
            onClick={stepIndex === 0 ? start : resume}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2 rounded-xl transition-colors"
          >
            <Play size={14} />
            {stepIndex === 0 ? 'Start' : 'Resume'}
          </button>
        ) : (
          <button
            onClick={pause}
            className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold py-2 rounded-xl transition-colors"
          >
            <Pause size={14} />
            Pause
          </button>
        )}

        <button
          onClick={nextStep}
          className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition-colors"
          title="Next step"
        >
          <SkipForward size={16} />
        </button>

        <button
          onClick={onExit}
          className="p-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl transition-colors"
          title="Exit navigation"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
