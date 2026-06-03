import Card from '../common/Card';
import Button from '../common/Button';
import { Route, MapPin, Navigation, Banknote, BatteryCharging, ChevronRight } from 'lucide-react';

const TripCard = ({ trip }) => {
  return (
    <Card className="relative overflow-hidden transition-all duration-[250ms] ease-out hover:border-gray-700/80 hover:border-t-primary/30 group focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer" tabIndex={0}>
      
      {/* Soft directional illumination (Top right ambient light) */}
      <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-primary/5 rounded-full -z-10 blur-[80px] transition-all duration-700 pointer-events-none group-hover:opacity-100 opacity-60 group-hover:bg-primary/10"></div>
      
      <div className="flex justify-between items-start mb-8 relative z-10">
        <div className="flex-1 w-full">
          <div className="flex items-center text-xs font-medium mb-5 w-full">
            <span className="text-gray-400 truncate max-w-[100px] flex items-center tracking-wide">
              <MapPin size={12} className="mr-1.5 text-gray-500" /> {trip.origin}
            </span>
            <div className="flex-1 mx-4 flex items-center opacity-70 group-hover:opacity-100 transition-opacity duration-[250ms]">
              <div className="h-[1px] bg-gray-800 flex-1 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary to-transparent w-[200%] animate-[sweep_3s_ease-in-out_infinite]"></div>
              </div>
              <Route size={14} className="mx-3 text-primary drop-shadow-[0_0_5px_rgba(59,130,246,0.6)]" />
              <div className="h-[1px] bg-gray-800 flex-1 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary to-transparent w-[200%] animate-[sweep_3s_ease-in-out_infinite_1.5s]"></div>
              </div>
            </div>
            <span className="text-gray-400 truncate max-w-[100px] text-right flex items-center justify-end tracking-wide">
               {trip.destination} <Navigation size={12} className="ml-1.5 text-gray-500" />
            </span>
          </div>
          <h3 className="text-4xl font-black text-white tracking-tighter flex items-end drop-shadow-sm">{trip.total_distance_km} <span className="text-[10px] font-bold text-gray-500 tracking-widest uppercase ml-2 mb-1.5">Total KM</span></h3>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-3 mb-6 relative z-10">
        <div className="bg-[#050505] p-3 rounded-xl border border-gray-800/40 transition-colors duration-[250ms] group-hover:border-gray-700/60 group-hover:bg-[#060606]">
          <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1.5 font-bold flex items-center"><BatteryCharging size={10} className="mr-1.5 text-gray-400" /> Stops</p>
          <p className="text-xl font-bold text-white flex items-center tracking-tight">
            {trip.charging_stops.length}
          </p>
        </div>
        <div className="bg-[#050505] p-3 rounded-xl border border-gray-800/40 transition-colors duration-[250ms] group-hover:border-gray-700/60 group-hover:bg-[#060606]">
          <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1.5 font-bold flex items-center"><Banknote size={10} className="mr-1.5 text-gray-400" /> Cost</p>
          <p className="text-xl font-bold text-white tracking-tight">${trip.estimated_cost || '0.00'}</p>
        </div>
        <div className="bg-[#050505] p-3 rounded-xl border border-gray-800/40 transition-colors duration-[250ms] group-hover:border-gray-700/60 group-hover:bg-[#060606] relative overflow-hidden">
          <div className="absolute bottom-0 left-0 w-full h-[2px] bg-secondary/50 shadow-[0_0_8px_rgba(34,211,238,0.5)]"></div>
          <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1.5 font-bold flex items-center"><Navigation size={10} className="mr-1.5 text-gray-400" /> RRS</p>
          <p className="text-xl font-bold text-secondary drop-shadow-[0_0_8px_rgba(34,211,238,0.3)] tracking-tight">{trip.rrs_score || 100}%</p>
        </div>
      </div>

      <Button variant="ghost" className="w-full justify-center border border-gray-800/60 group-hover:bg-white/5 transition-all duration-[250ms] group-hover:border-gray-700 text-xs font-semibold tracking-wide flex items-center relative z-10">
        Review Route <ChevronRight size={14} className="ml-1 opacity-50 group-hover:opacity-100 transition-opacity" />
      </Button>
    </Card>
  );
};

export default TripCard;
