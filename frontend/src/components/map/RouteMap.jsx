import Card from '../common/Card';
import { Navigation, MapPin } from 'lucide-react';

const RouteMap = () => {
  return (
    <Card noPadding className="h-full min-h-[400px] bg-[#050505] relative overflow-hidden group border border-gray-800/50 rounded-xl shadow-[inset_0_0_80px_rgba(0,0,0,0.9)]">
      {/* Map Background Base */}
      <div className="absolute inset-0 bg-[#050505]"></div>
      
      {/* Abstract Map Vector Routing Network (Premium EV vibe) */}
      <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(circle at center, #3b82f6 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#050505]/80 to-[#050505] pointer-events-none z-0"></div>
      
      {/* Mock Polyline & Waypoints */}
      <div className="absolute inset-0 flex items-center justify-center p-8 z-10">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Faint structural route path */}
          <path d="M 10,90 Q 30,50 50,50 T 90,10" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" strokeLinecap="round" />
          
          {/* Primary blue route trace */}
          <path d="M 10,90 Q 30,50 50,50 T 90,10" fill="none" stroke="rgba(59,130,246,0.2)" strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
          
          {/* Animated intelligent energy flow */}
          <path d="M 10,90 Q 30,50 50,50 T 90,10" fill="none" stroke="#3B82F6" strokeWidth="2" className="animate-[flowLine_5s_linear_infinite] drop-shadow-[0_0_12px_rgba(59,130,246,0.9)]" strokeDasharray="15 150" strokeDashoffset="100" strokeLinecap="round" />
        </svg>
        
        {/* Origin Marker */}
        <div className="absolute bottom-[10%] left-[10%] -translate-x-1/2 translate-y-1/2 flex flex-col items-center">
          <div className="w-2.5 h-2.5 bg-gray-300 rounded-full border-2 border-[#0A0A0A] shadow-[0_0_10px_rgba(255,255,255,0.3)] z-10 transition-transform duration-[250ms] group-hover:scale-110"></div>
          <span className="text-[7px] font-bold text-gray-400 bg-transparent px-1 mt-1.5 uppercase tracking-widest">Origin</span>
        </div>

        {/* Charger Waypoint */}
        <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
          <div className="w-3 h-3 bg-[#0A0A0A] rounded-full border-[1.5px] border-secondary flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.4)] z-10 relative transition-transform duration-[250ms] group-hover:scale-110">
             <div className="absolute w-6 h-6 bg-secondary/10 rounded-full animate-ping" style={{ animationDuration: '3s' }}></div>
             <div className="w-1 h-1 bg-secondary rounded-full shadow-[0_0_5px_rgba(34,211,238,1)]"></div>
          </div>
          <span className="text-[7px] font-bold text-secondary bg-transparent px-1 mt-1.5 uppercase tracking-widest whitespace-nowrap">250kW</span>
        </div>

        {/* Destination Marker (Subtle Radar Beacon) */}
        <div className="absolute top-[10%] right-[10%] translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
          <div className="w-5 h-5 bg-[#050505] border-[1.5px] border-primary rounded-full flex items-center justify-center z-10 text-primary animate-[beacon_4s_ease-out_infinite] transition-transform duration-[250ms] group-hover:scale-110 shadow-[inset_0_0_8px_rgba(59,130,246,0.5)]">
            <div className="w-1.5 h-1.5 bg-primary rounded-full shadow-[0_0_10px_rgba(59,130,246,1)]"></div>
          </div>
          <span className="text-[7px] font-bold text-primary bg-transparent px-1 mt-1.5 uppercase tracking-widest drop-shadow-[0_0_5px_rgba(59,130,246,0.5)]">Dest</span>
        </div>
      </div>

      <div className="absolute bottom-5 left-5 right-5 flex justify-between pointer-events-none z-20">
        <div className="bg-[#050505]/90 backdrop-blur-xl border border-gray-800/80 px-4 py-2.5 rounded shadow-2xl">
           <p className="text-[8px] text-gray-500 uppercase tracking-widest font-bold mb-0.5">Telemetry Status</p>
           <p className="text-white text-[10px] font-bold flex items-center tracking-wide"><Navigation size={10} className="text-primary mr-1.5" /> Intelligence Engine Online</p>
        </div>
      </div>
    </Card>
  );
};

export default RouteMap;
