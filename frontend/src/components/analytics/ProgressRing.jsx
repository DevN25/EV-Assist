const ProgressRing = ({ label, value, max = 100 }) => {
  const percentage = Math.round((value / max) * 100);
  
  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-28 h-28 mb-4">
        <svg className="w-full h-full transform rotate-90" viewBox="0 0 36 36">
          <path className="text-gray-900" strokeWidth="2.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          <path className="text-secondary drop-shadow-[0_0_12px_rgba(34,211,238,0.4)] transition-all duration-1000 ease-out" strokeDasharray={`${percentage} ${100 - percentage}`} strokeWidth="2.5" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black text-white">{value}</span>
        </div>
      </div>
      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{label}</span>
    </div>
  );
};

export default ProgressRing;
