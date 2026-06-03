import Card from '../common/Card';
import { TrendingUp, TrendingDown } from 'lucide-react';

const MetricCard = ({ title, value, trend, icon: IconComponent }) => {
  const isPositive = trend >= 0;
  return (
    <Card className="flex flex-col relative overflow-hidden group border border-gray-800/80 hover:border-gray-700 hover:border-t-primary/30 transition-all duration-500">
      {/* Directional light layer */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>

      <div className="absolute -right-4 -top-4 text-9xl opacity-[0.015] group-hover:scale-110 transition-transform duration-700 pointer-events-none text-white">
        {IconComponent && <IconComponent size={140} strokeWidth={1} />}
      </div>
      <div className="flex justify-between items-start mb-6 relative z-10">
        <span className="text-gray-500 text-[9px] font-bold uppercase tracking-widest">{title}</span>
        <span className="text-primary/80 bg-primary/5 p-2 rounded-lg border border-primary/20 shadow-[inset_0_0_10px_rgba(59,130,246,0.1)] group-hover:shadow-[inset_0_0_15px_rgba(59,130,246,0.2)] transition-shadow">
          {IconComponent && <IconComponent size={14} strokeWidth={2} />}
        </span>
      </div>
      <div className="flex flex-col mt-auto relative z-10">
        <span className="text-3xl font-black text-white tracking-tighter drop-shadow-md">{value}</span>
        {trend !== undefined && (
          <span className={`text-[9px] mt-2 font-bold flex items-center tracking-widest uppercase ${isPositive ? 'text-secondary' : 'text-red-400'}`}>
            <span className={`mr-2 px-1.5 py-0.5 rounded flex items-center ${isPositive ? 'bg-secondary/5 border border-secondary/20 shadow-[0_0_5px_rgba(34,211,238,0.1)]' : 'bg-red-400/5 border border-red-400/20 shadow-[0_0_5px_rgba(248,113,113,0.1)]'}`}>
              {isPositive ? <TrendingUp size={10} className="mr-1" /> : <TrendingDown size={10} className="mr-1" />} 
              {Math.abs(trend)}%
            </span>
            <span className="text-gray-600 font-medium">vs last month</span>
          </span>
        )}
      </div>
    </Card>
  );
};

export default MetricCard;
