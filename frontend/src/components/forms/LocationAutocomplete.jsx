import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Search } from 'lucide-react';
import LocationService from '../../services/location/LocationService';

const LocationAutocomplete = ({ label, value, onChange, placeholder, required }) => {
  const [query, setQuery] = useState(value ? value.label || value : '');
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const wrapperRef = useRef(null);
  const debounceTimer = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    
    // Clear selection if typing again
    onChange(null);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (val.length < 3) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    debounceTimer.current = setTimeout(async () => {
      const results = await LocationService.search(val);
      setSuggestions(results);
      setIsOpen(true);
      setIsLoading(false);
    }, 500);
  };

  const handleSelect = (suggestion) => {
    setQuery(suggestion.displayName);
    onChange(suggestion);
    setIsOpen(false);
  };

  return (
    <div className="flex flex-col relative" ref={wrapperRef}>
      {label && <label className="text-sm font-medium text-gray-300 mb-1.5">{label}</label>}
      <div className="relative">
        <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => { if (suggestions.length > 0) setIsOpen(true); }}
          placeholder={placeholder}
          required={required}
          className="w-full bg-gray-900 border border-gray-800 focus:border-primary text-white rounded-lg pl-10 pr-10 py-2.5 outline-none transition-colors placeholder-gray-600 focus:ring-1 focus:ring-primary"
        />
        {isLoading && (
          <div className="absolute right-3 top-3">
            <div className="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
          </div>
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-2 top-full bg-gray-900 border border-gray-700 rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.5)] overflow-hidden">
          <div className="max-h-60 overflow-y-auto custom-scrollbar">
            {suggestions.map((item, i) => (
              <div
                key={i}
                onClick={() => handleSelect(item)}
                className="px-4 py-3 text-sm text-gray-300 hover:bg-gray-800 hover:text-white cursor-pointer transition-colors border-b border-gray-800/50 last:border-0 flex items-start"
              >
                <Search className="h-4 w-4 mr-3 mt-0.5 text-gray-500 flex-shrink-0" />
                <div className="flex flex-col">
                  <span className="font-medium">{item.displayName}</span>
                  <span className="text-xs text-gray-500 line-clamp-1">{item.address}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LocationAutocomplete;
