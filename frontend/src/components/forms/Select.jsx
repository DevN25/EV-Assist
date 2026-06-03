import React from 'react';

const Select = React.forwardRef(({ label, error, options = [], className = '', ...props }, ref) => {
  return (
    <div className={`flex flex-col ${className}`}>
      {label && <label className="text-sm font-medium text-gray-300 mb-1.5">{label}</label>}
      <div className="relative">
        <select 
          ref={ref}
          className={`w-full appearance-none bg-gray-900 border ${error ? 'border-red-500' : 'border-gray-800 focus:border-primary'} text-white rounded-lg px-4 py-2.5 outline-none transition-colors focus:ring-1 focus:ring-primary`}
          {...props} 
        >
          {options.map((opt, i) => (
            <option key={i} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
          <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
          </svg>
        </div>
      </div>
      {error && <span className="text-xs text-red-500 mt-1.5">{error}</span>}
    </div>
  );
});

Select.displayName = 'Select';
export default Select;
