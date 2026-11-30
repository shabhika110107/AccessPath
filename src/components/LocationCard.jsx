import { MapPin, Navigation, X, Building2, Layers, Tag, Info } from 'lucide-react';
import { categoryConfig } from '../data/campusData.js';

export default function LocationCard({ location, onFindRoute, onClose }) {
  if (!location) return null;
  const cfg = categoryConfig[location.category] || categoryConfig['academic'];

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${cfg.color}20` }}>
            <MapPin size={20} style={{ color: cfg.color }} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm leading-tight">{location.name}</h3>
            {location.roomNo && <p className="text-xs text-gray-500 mt-0.5">Room {location.roomNo}</p>}
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100">
            <X size={16} />
          </button>
        )}
      </div>

      {/* Details */}
      <div className="px-4 pb-3 space-y-2">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <Building2 size={13} className="text-gray-400" />
          <span>{location.building}</span>
        </div>
        {location.floorLabel && (
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <Layers size={13} className="text-gray-400" />
            <span>{location.floorLabel}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <Tag size={13} className="text-gray-400" />
          <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: `${cfg.color}15`, color: cfg.color }}>{cfg.label}</span>
        </div>
        {location.description && (
          <div className="flex items-start gap-2 text-xs text-gray-600">
            <Info size={13} className="text-gray-400 mt-0.5 shrink-0" />
            <span>{location.description}</span>
          </div>
        )}
      </div>

      {/* Demo badge */}
      <div className="mx-4 mb-3 px-2 py-1 bg-amber-50 border border-amber-200 rounded-lg">
        <p className="text-xs text-amber-700">⚠ Sample data – not verified location</p>
      </div>

      {/* Action */}
      {onFindRoute && (
        <div className="px-4 pb-4">
          <button
            onClick={() => onFindRoute(location)}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
          >
            <Navigation size={16} />
            Find Route
          </button>
        </div>
      )}
    </div>
  );
}
