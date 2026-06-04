import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search } from 'lucide-react';

const SearchableSelect = ({ label, options = [], value, onChange, disabled, placeholder = 'Select...' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef(null);

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter(opt => 
    opt.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (val) => {
    onChange({ target: { value: val } });
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className="flex flex-col" ref={wrapperRef}>
      {label && <label className="text-sm font-medium text-gray-300 mb-1.5">{label}</label>}
      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full flex items-center justify-between bg-gray-900 border ${
            isOpen ? 'border-primary ring-1 ring-primary' : 'border-gray-800'
          } ${disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:border-gray-700'} 
          text-white rounded-lg px-4 py-2.5 outline-none transition-colors text-left`}
        >
          <span className={`block truncate ${!selectedOption ? 'text-gray-600' : ''}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown className="h-4 w-4 text-gray-500 ml-2 flex-shrink-0" />
        </button>

        {isOpen && !disabled && (
          <div className="absolute z-50 w-full mt-1 bg-gray-900 border border-gray-700 rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.5)] overflow-hidden">
            <div className="p-2 border-b border-gray-800">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-gray-800 text-white text-sm rounded border border-gray-700 pl-9 pr-3 py-2 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                />
              </div>
            </div>
            
            <div className="max-h-60 overflow-y-auto custom-scrollbar">
              {filteredOptions.length === 0 ? (
                <div className="p-4 text-center text-sm text-gray-500">
                  No matches found
                </div>
              ) : (
                <div className="p-1">
                  {filteredOptions.map((opt, i) => (
                    <div
                      key={i}
                      onClick={() => handleSelect(opt.value)}
                      className={`px-3 py-2 text-sm rounded cursor-pointer transition-colors ${
                        opt.value === value 
                          ? 'bg-primary/20 text-primary font-medium' 
                          : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchableSelect;
