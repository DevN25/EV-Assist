const BatteryGauge = ({ percentage }) => {
  const strokeDasharray = `${percentage} ${100 - percentage}`;
  const colorClass = percentage < 20 ? 'text-red-500' : percentage < 50 ? 'text-yellow-500' : 'text-primary';
  const glowClass = percentage < 20 ? 'drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]' : percentage < 50 ? 'drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]' : 'drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]';

  return (
    <div className="relative w-40 h-40 flex items-center justify-center">
      <svg className="w-full h-full transform -rotate-90 drop-shadow-xl" viewBox="0 0 36 36">
        <path
          className="text-gray-900"
          strokeWidth="2.5"
          stroke="currentColor"
          fill="none"
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
        <path
          className={`${colorClass} transition-all duration-[1500ms] ease-out ${glowClass}`}
          strokeDasharray={strokeDasharray}
          strokeWidth="2.5"
          strokeLinecap="round"
          stroke="currentColor"
          fill="none"
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full">
        <span className="text-4xl font-black text-white tracking-tighter">{percentage}<span className="text-xl text-gray-500 font-medium ml-1">%</span></span>
        <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold mt-1">Remaining</span>
      </div>
    </div>
  );
};

export default BatteryGauge;
