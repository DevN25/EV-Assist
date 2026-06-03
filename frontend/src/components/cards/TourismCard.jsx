import Card from '../common/Card';
import { Mountain, MapPin } from 'lucide-react';

const TourismCard = ({ poi }) => {
  return (
    <Card noPadding className="group cursor-pointer transition-all duration-[250ms] border border-white/[0.05] hover:border-white/[0.1] hover:border-t-primary/30 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none relative overflow-hidden" tabIndex={0}>
      
      {/* Background Contour Line Motif (3% Opacity) */}
      <div className="absolute top-0 right-0 opacity-[0.02] text-primary pointer-events-none group-hover:opacity-[0.05] transition-opacity duration-[250ms]">
        <Mountain size={180} strokeWidth={0.5} />
      </div>

      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-[250ms] pointer-events-none z-10"></div>
      
      <div className="h-44 bg-[#050505] relative overflow-hidden">
        {/* Subdued map mesh instead of bright dots */}
        <div className="absolute inset-0 opacity-[0.02] bg-[length:20px_20px] transition-transform duration-[250ms]" style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)' }}></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/40 to-transparent z-10 pointer-events-none"></div>
        <div className="absolute top-4 right-4 z-20 bg-[#050505]/90 backdrop-blur-xl text-white text-[10px] px-2.5 py-1.5 rounded border border-gray-800 flex items-center font-bold shadow-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 mr-2 shadow-[0_0_5px_rgba(250,204,21,0.8)]"></span> {poi.rating || '4.5'}
        </div>
      </div>
      
      <div className="p-6 relative z-20 -mt-10 bg-gradient-to-t from-[#080808] via-[#080808] to-transparent pt-10">
        <h4 className="text-lg font-bold text-white group-hover:text-primary transition-colors duration-[250ms] tracking-tight leading-snug">{poi.name}</h4>
        <p className="text-[9px] font-bold text-secondary uppercase tracking-widest mt-1.5">{poi.category}</p>
        
        <div className="mt-5 pt-4 border-t border-gray-800/30 flex justify-between items-center">
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center"><MapPin size={10} className="mr-1.5 group-hover:text-primary transition-colors duration-[250ms]" /> Route Impact</p>
          <p className="text-[10px] font-bold text-white bg-[#050505] px-2.5 py-1 rounded border border-gray-800 shadow-inner">+{poi.distance_m}m</p>
        </div>
      </div>
    </Card>
  );
};

export default TourismCard;
