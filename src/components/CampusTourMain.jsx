import { ExternalLink, LocateFixed, Navigation, Volume2, VolumeX, List } from 'lucide-react';
import { getTourSceneUrl } from '../services/campusTourService.js';

export default function CampusTourMain({
  destination,
  currentScene,
  gpsLoc,
  gpsAccuracy,
  isNavigating,
  currentStep,
  routeError,
  nextScene,
  voice,
  onToggleInstructions,
  onUseGPS,
  children,
}) {
  const scene = currentScene || destination;
  const tourUrl = getTourSceneUrl(scene || null);

  return (
    <div className="absolute inset-0 bg-slate-950 overflow-hidden">
      <iframe
        title="Official Sri Eshwar 360 degree campus tour"
        src={tourUrl}
        className="absolute inset-0 w-full h-full border-0"
        allow="fullscreen; geolocation"
        referrerPolicy="strict-origin-when-cross-origin"
      />

      <div className="absolute inset-x-0 top-0 z-[20] pointer-events-none">
        <div className="pointer-events-auto px-3 pt-3 md:px-4 md:pt-4">
          {children}
        </div>
      </div>

      <div className="absolute left-3 top-20 z-[20] md:left-4 md:top-24">
        <button onClick={onUseGPS}
          className="flex items-center gap-2 rounded-2xl bg-slate-950/85 px-3 py-2 text-white shadow-xl backdrop-blur">
          <LocateFixed size={15} className={gpsLoc ? 'text-emerald-400' : 'text-blue-300'} />
          <div className="text-left">
            <p className="text-xs font-bold">{gpsLoc ? 'YOU ARE HERE' : 'Locate me'}</p>
            {gpsLoc
              ? <p className="text-[10px] text-slate-300">{gpsAccuracy ? `GPS accuracy ±${gpsAccuracy} m` : 'GPS position active'}</p>
              : <p className="text-[10px] text-slate-300">Use device GPS or scan a QR checkpoint</p>
            }
          </div>
        </button>
      </div>

      {isNavigating && currentStep && (
        <>
          <div className="absolute left-1/2 top-[28%] z-[21] -translate-x-1/2 -translate-y-1/2">
            <div className="direction-arrow text-white drop-shadow-[0_3px_8px_rgba(0,0,0,.8)]">
              <Navigation size={64} fill="rgba(37,99,235,.95)" stroke="white" strokeWidth={1.5} />
            </div>
          </div>
          <div className="absolute bottom-28 left-1/2 z-[22] w-[calc(100%-24px)] max-w-md -translate-x-1/2 rounded-2xl bg-slate-950/90 px-4 py-3 text-white shadow-2xl backdrop-blur md:bottom-6">
            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-300">Next instruction</p>
            <p className="mt-1 text-sm font-semibold">{currentStep.text}</p>
            {nextScene && (
              <p className="mt-1 text-xs font-medium text-blue-200">Next verified visual scene: {nextScene.name}</p>
            )}
            {currentStep.distance != null && (
              <p className="mt-1 text-xs text-slate-300">{currentStep.distance} m</p>
            )}
          </div>
        </>
      )}

      {destination && !isNavigating && (
        <div className="absolute bottom-5 left-1/2 z-[22] w-[calc(100%-24px)] max-w-lg -translate-x-1/2 rounded-2xl bg-white/95 p-3 shadow-2xl backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">Destination</p>
              <p className="truncate text-sm font-bold text-slate-900">{destination.name}</p>
              {destination.building && <p className="truncate text-xs text-slate-500">{destination.building}{destination.floor != null ? ` · Floor ${destination.floor}` : ''}</p>}
            </div>
            {routeError
              ? <p className="max-w-36 text-right text-xs font-semibold text-amber-700">{routeError}</p>
              : <button onClick={onToggleInstructions} className="rounded-xl border border-slate-200 p-2.5 text-slate-600" title="Route instructions">
                  <List size={17} />
                </button>
            }
          </div>
        </div>
      )}

      <div className="absolute right-3 top-20 z-[23] flex flex-col gap-2 md:right-4 md:top-24">
        <button onClick={voice.toggle}
          className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950/85 text-white shadow-xl backdrop-blur"
          title={voice.enabled ? 'Mute voice' : 'Enable voice'}>
          {voice.enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <a href={tourUrl} target="_blank" rel="noreferrer"
          className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950/85 text-white shadow-xl backdrop-blur"
          title="Open official campus tour">
          <ExternalLink size={18} />
        </a>
      </div>
    </div>
  );
}
