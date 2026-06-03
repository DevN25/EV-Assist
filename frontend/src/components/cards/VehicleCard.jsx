import Card from '../common/Card';
import Button from '../common/Button';
import { Battery, Zap, ChevronRight, Settings2, Car } from 'lucide-react';

const VehicleCard = ({ vehicle, onSelect }) => {
  const batteryPercent = Math.round((vehicle.vehicle_range_km / 600) * 100);
  
  return (
    <Card className="relative overflow-hidden hover:border-primary/20 hover:border-t-primary/30 transition-all duration-[250ms] group focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none" tabIndex={0}>
      
      {/* Background Silhouette/Wireframe Motif (5% Opacity) */}
      <div className="absolute -right-8 -bottom-8 opacity-5 text-gray-100 pointer-events-none group-hover:opacity-[0.07] transition-opacity duration-[250ms]">
        <Car size={180} strokeWidth={0.5} />
      </div>
      
      {/* Directional light response */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-[250ms] pointer-events-none"></div>

      <div className="flex justify-between items-start mb-6 relative z-10">
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight">{vehicle.make} {vehicle.model}</h3>
          <p className="text-xs text-gray-500 font-medium tracking-wide mt-1">{vehicle.year} • {vehicle.battery_capacity_kwh} kWh Battery</p>
        </div>
        <div className="bg-[#050505] text-primary px-3 py-1.5 rounded text-xs font-bold border border-primary/20 shadow-[inset_0_0_10px_rgba(59,130,246,0.1)] flex items-center group-hover:shadow-[0_0_15px_rgba(59,130,246,0.2)] transition-all duration-[250ms]">
          <Zap size={14} className="mr-1.5" strokeWidth={2} />
          {vehicle.vehicle_range_km} km
        </div>
      </div>
      
      <div className="mb-8 relative z-10">
        <div className="flex justify-between text-[11px] text-gray-400 mb-2 font-medium tracking-wide">
          <span className="flex items-center uppercase"><Battery size={13} className="mr-1.5 text-gray-500" /> Est. Range</span>
          <span className="text-white font-bold">{batteryPercent}%</span>
        </div>
        <div className="w-full bg-[#050505] rounded-full h-[3px] overflow-hidden relative border border-gray-800/50">
          <div className="absolute inset-y-0 left-0 bg-primary shadow-[0_0_10px_rgba(59,130,246,0.8)] transition-all duration-[250ms] ease-out" style={{ width: `${batteryPercent}%` }}></div>
        </div>
      </div>

      <div className="flex space-x-2 mb-6 relative z-10">
        <span className="text-[9px] uppercase font-bold tracking-widest bg-[#050505] text-gray-400 px-2.5 py-1.5 rounded border border-gray-800/80 flex items-center">
          <Settings2 size={12} className="mr-1.5" />
          {vehicle.connector_types[0] || 'CCS'}
        </span>
        <span className="text-[9px] uppercase font-bold tracking-widest bg-[#050505] text-secondary px-2.5 py-1.5 rounded border border-secondary/20">
          Max {vehicle.max_fast_charge_kw} kW
        </span>
      </div>

      <div className="flex justify-between items-center mt-auto pt-5 border-t border-gray-800/30 relative z-10">
        <span className="text-[10px] text-gray-400 flex items-center font-semibold tracking-widest uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 mr-2 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.6)]"></span>
          Connected
        </span>
        <Button variant="secondary" onClick={() => onSelect?.(vehicle)} className="opacity-0 group-hover:opacity-100 transition-all duration-[250ms] transform translate-y-1 group-hover:translate-y-0 text-xs py-1.5 px-4 flex items-center shadow-[0_0_15px_rgba(59,130,246,0.3)]">
          Configure <ChevronRight size={14} className="ml-1" />
        </Button>
      </div>
    </Card>
  );
};

export default VehicleCard;
