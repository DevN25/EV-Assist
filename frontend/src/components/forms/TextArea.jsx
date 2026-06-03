import React from 'react';

const TextArea = React.forwardRef(({ label, error, className = '', ...props }, ref) => {
  return (
    <div className={`flex flex-col ${className}`}>
      {label && <label className="text-sm font-medium text-gray-300 mb-1.5">{label}</label>}
      <textarea 
        ref={ref}
        className={`bg-gray-900 border ${error ? 'border-red-500' : 'border-gray-800 focus:border-primary'} text-white rounded-lg px-4 py-2.5 outline-none transition-colors placeholder-gray-600 focus:ring-1 focus:ring-primary min-h-[100px] resize-y`}
        {...props} 
      />
      {error && <span className="text-xs text-red-500 mt-1.5">{error}</span>}
    </div>
  );
});

TextArea.displayName = 'TextArea';
export default TextArea;
