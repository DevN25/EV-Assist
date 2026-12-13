import Card from '../common/Card';
import { Zap, Navigation, Network } from 'lucide-react';

const ChargerCard = ({ charger }) => {
  return (
    <Card className="group hover:bg-white/[0.02] transition-all duration-[250ms] cursor-pointer border border-white/[0.05] hover:border-white/[0.1] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none relative overflow-hidden" tabIndex={0}>
      
      {/* Background Network Motif (5% Opacity) */}
      <div className="absolute -left-6 -top-6 opacity-[0.03] text-secondary pointer-events-none group-hover:opacity-[0.06] transition-opacity duration-[250ms]">
        <Network size={140} strokeWidth={1} />
      </div>

      {/* Replaced decorative accent line with functional top illumination on hover */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-secondary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-[250ms]"></div>

      <div className="flex justify-between items-start pl-2 relative z-10">
        <div>
          <h4 className="text-lg font-bold text-white group-hover:text-white transition-colors tracking-tight">{charger.station_name || charger.name || charger.AddressInfo?.Title || 'Unknown Station'}</h4>
          <p className="text-[9px] text-gray-500 font-bold tracking-widest uppercase mt-1">{charger.recommendation_reason || charger.operator || charger.OperatorInfo?.Title || 'Public Network'}</p>
        </div>
        <div className="flex flex-col items-end">
          {/* Emphasized metric hierarchy */}
          <span className="text-2xl font-black text-white tracking-tighter flex items-center group-hover:text-secondary group-hover:drop-shadow-[0_0_8px_rgba(34,211,238,0.5)] transition-all duration-[250ms]">
            {charger.charger_power_kw || charger.max_power_kw || (charger.Connections?.[0]?.PowerKW) || 50} <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest ml-1 mt-1.5">kW</span>
          </span>
          <span className="text-[9px] font-bold text-green-400 bg-green-400/5 px-2 py-0.5 rounded mt-1.5 uppercase tracking-widest flex items-center border border-green-400/20 shadow-[inset_0_0_5px_rgba(74,222,128,0.1)]">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 mr-1.5 animate-pulse shadow-[0_0_5px_rgba(74,222,128,0.8)]"></span> Rank #{charger.route_rank || 1}
          </span>
        </div>
      </div>
      
      <div className="mt-6 flex items-center text-[11px] text-gray-400 bg-[#050505] p-2.5 rounded border border-gray-800/30 font-medium pl-3 relative z-10">
        <span className="mr-5 flex items-center uppercase tracking-wider"><Zap size={12} className="text-gray-500 mr-1.5" /> Score: {charger.recommendation_score || 90}</span>
        <span className="flex items-center text-gray-500"><Navigation size={12} className="text-gray-500 mr-1.5 group-hover:text-primary transition-colors duration-[250ms]" /> {Number(charger.distance_from_route_km || charger.distance_km || charger.AddressInfo?.Distance || 0).toFixed(1)} km detour</span>
      </div>
    </Card>
  );
};

export default ChargerCard;
