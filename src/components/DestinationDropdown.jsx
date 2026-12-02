import { useState, useRef, useEffect } from 'react';
import { Search, X, ChevronDown, MapPin, FlaskConical, BookOpen, BookMarked, Home, Trophy, Briefcase, Lightbulb, Car, Users, Heart, UtensilsCrossed, Building2, Mic2 } from 'lucide-react';
import { getAllLocations, categoryConfig } from '../data/campusData.js';

const iconMap = { MapPin, FlaskConical, BookOpen, BookMarked, Home, Trophy, Briefcase, Lightbulb, Car, Users, Heart, UtensilsCrossed, Building2, Mic2 };

function CatIcon({ category, size = 15 }) {
  const cfg = categoryConfig[category] || categoryConfig.academic;
  const Icon = iconMap[cfg.icon] || MapPin;
  return <Icon size={size} style={{ color: cfg.color }} />;
}

const GROUP_ORDER = ['entrance', 'academic', 'lab', 'classroom', 'library', 'amenity', 'medical', 'hostel', 'sports', 'auditorium', 'admin', 'innovation', 'parking', 'office', 'seminar'];

function groupLocations(locs) {
  const groups = {};
  locs.forEach(l => {
    const g = l.category || 'other';
    if (!groups[g]) groups[g] = [];
    groups[g].push(l);
  });
  return GROUP_ORDER.filter(g => groups[g]).map(g => ({ key: g, label: categoryConfig[g]?.label || g, items: groups[g] }));
}

export default function DestinationDropdown({ value, onSelect, placeholder = 'Where do you want to go?' }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const allLocs = getAllLocations();
  const ref = useRef(null);

  useEffect(() => {
    const handler = e => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = query.trim()
    ? allLocs.filter(l =>
        l.name.toLowerCase().includes(query.toLowerCase()) ||
        l.building?.toLowerCase().includes(query.toLowerCase()) ||
        l.category?.toLowerCase().includes(query.toLowerCase()) ||
    l.floorLabel?.toLowerCase().includes(query.toLowerCase()) ||
    l.description?.toLowerCase().includes(query.toLowerCase())
      )
    : allLocs;

  const groups = query.trim()
    ? [{ key: 'results', label: 'Search Results', items: filtered.slice(0, 12) }]
    : groupLocations(filtered);

  function select(loc) {
    onSelect(loc);
    setOpen(false);
    setQuery('');
  }

  function clear(e) {
    e.stopPropagation();
    onSelect(null);
    setQuery('');
  }

  return (
    <div ref={ref} className="relative w-full">
      {/* Trigger */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 bg-white border border-gray-200 rounded-2xl px-4 py-3.5 shadow-sm hover:border-blue-300 transition-all text-left"
      >
        <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
          <MapPin size={16} className="text-blue-600" />
        </div>
        <div className="flex-1 min-w-0">
          {value ? (
            <>
              <p className="text-xs text-gray-400 leading-none mb-0.5">Destination</p>
              <p className="text-sm font-semibold text-gray-900 truncate">{value.name}</p>
            </>
          ) : (
            <p className="text-sm text-gray-400">{placeholder}</p>
          )}
        </div>
        {value ? (
          <button onClick={clear} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100">
            <X size={15} />
          </button>
        ) : (
          <ChevronDown size={16} className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden flex flex-col" style={{ maxHeight: '60vh' }}>
          {/* Search */}
          <div className="p-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2">
              <Search size={15} className="text-gray-400 shrink-0" />
              <input
                autoFocus
                className="flex-1 bg-transparent outline-none text-sm text-gray-800 placeholder-gray-400"
                placeholder="Search locations…"
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              {query && <button onClick={() => setQuery('')}><X size={13} className="text-gray-400" /></button>}
            </div>
          </div>

          {/* Results */}
          <div className="overflow-y-auto flex-1">
            {groups.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">No locations found</p>
            )}
            {groups.map(group => (
              <div key={group.key}>
                <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 sticky top-0">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{group.label}</p>
                </div>
                {group.items.map(loc => (
                  <button
                    key={loc.id}
                    onClick={() => select(loc)}
                    className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0 text-left ${value?.id === loc.id ? 'bg-blue-50' : ''}`}
                  >
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${(categoryConfig[loc.category] || categoryConfig.academic).color}18` }}>
                      <CatIcon category={loc.category} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{loc.name}</p>
                      <p className="text-xs text-gray-400 truncate">
                        {loc.building}{loc.floorLabel ? ` · ${loc.floorLabel}` : ''}
                      </p>
                      <p className="text-[11px] text-gray-400 truncate">
                        {categoryConfig[loc.category]?.label || loc.category}
                        {loc.panoramaAvailable ? ' · 360° available' : ' · Tour unavailable'}
                      </p>
                    </div>
                    {value?.id === loc.id && <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />}
                  </button>
                ))}
              </div>
            ))}
          </div>

          <div className="px-4 py-2 border-t border-gray-100 bg-slate-50 shrink-0">
            <p className="text-xs text-slate-500">Official campus-tour catalogue · Coordinates require verification</p>
          </div>
        </div>
      )}
    </div>
  );
}
