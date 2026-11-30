import { useState, useRef, useEffect } from 'react';
import { Search, X, MapPin, FlaskConical, BookOpen, BookMarked, Home, Trophy, Mic2, Briefcase, Lightbulb, Car, Users, Heart, UtensilsCrossed, Building2 } from 'lucide-react';
import { searchLocations } from '../services/locationService.js';
import { categoryConfig } from '../data/campusData.js';

const iconMap = { MapPin, FlaskConical, BookOpen, BookMarked, Home, Trophy, Mic2, Briefcase, Lightbulb, Car, Users, Heart, UtensilsCrossed, Building2 };

function CategoryIcon({ category, size = 16 }) {
  const cfg = categoryConfig[category] || categoryConfig['academic'];
  const Icon = iconMap[cfg.icon] || MapPin;
  return <Icon size={size} style={{ color: cfg.color }} />;
}

export default function SearchBar({ placeholder, value, onChange, onSelect, autoFocus, className = '' }) {
  const [query, setQuery] = useState(value || '');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => { setQuery(value || ''); }, [value]);

  useEffect(() => {
    const handler = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function handleChange(e) {
    const q = e.target.value;
    setQuery(q);
    onChange?.(q);
    if (q.length >= 1) {
      setResults(searchLocations(q));
      setOpen(true);
    } else {
      setResults([]);
      setOpen(false);
    }
  }

  function handleSelect(loc) {
    setQuery(loc.name);
    setOpen(false);
    onSelect?.(loc);
  }

  function clear() {
    setQuery('');
    onChange?.('');
    setResults([]);
    setOpen(false);
    onSelect?.(null);
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div className="flex items-center bg-white rounded-xl shadow-sm border border-gray-200 px-3 py-2.5 gap-2">
        <Search size={18} className="text-gray-400 shrink-0" />
        <input
          autoFocus={autoFocus}
          className="flex-1 outline-none text-sm text-gray-800 placeholder-gray-400 bg-transparent"
          placeholder={placeholder || 'Search locations...'}
          value={query}
          onChange={handleChange}
          onFocus={() => query.length >= 1 && setOpen(true)}
        />
        {query && <button onClick={clear} className="text-gray-400 hover:text-gray-600"><X size={16} /></button>}
      </div>

      {open && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-gray-100 z-50 overflow-hidden max-h-72 overflow-y-auto">
          {results.map(loc => (
            <button
              key={loc.id}
              onClick={() => handleSelect(loc)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-50 text-left transition-colors border-b border-gray-50 last:border-0"
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${(categoryConfig[loc.category] || categoryConfig['academic']).color}15` }}>
                <CategoryIcon category={loc.category} size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{loc.name}</p>
                <p className="text-xs text-gray-500 truncate">
                  {loc.building}{loc.floorLabel ? ` · ${loc.floorLabel}` : ''} · {categoryConfig[loc.category]?.label || loc.category}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {open && query.length >= 2 && results.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-gray-100 z-50 px-4 py-3">
          <p className="text-sm text-gray-500">No locations found for "{query}"</p>
        </div>
      )}
    </div>
  );
}
