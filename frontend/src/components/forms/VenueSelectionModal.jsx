import React, { useState, useEffect } from 'react';
import { tripService } from '../../services/tripService';
import Card from '../common/Card';
import Button from '../common/Button';
import { MapPin, Zap, ChevronRight, Star } from 'lucide-react';

const VenueSelectionModal = ({ activity, routePolyline, distKm, durMins, startTime, onSelect, onCancel }) => {
  const [venues, setVenues] = useState([]);
  const [targetInfo, setTargetInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVenues = async () => {
      setLoading(true);
      try {
        const response = await tripService.suggestVenues({
          route_polyline: routePolyline,
          start_time: startTime,
          target_time: activity.target_time,
          stop_type: activity.type,
          dist_km: distKm,
          dur_mins: durMins
        });
        setVenues(response.data.venues || []);
        setTargetInfo({
           lat: response.data.target_location?.lat,
           lng: response.data.target_location?.lng,
           distance: response.data.target_distance_km
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (routePolyline && activity) {
      fetchVenues();
    }
  }, [activity, routePolyline, startTime, distKm, durMins]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-4xl bg-white/[0.02] backdrop-blur-[50px] border border-white/[0.08] shadow-[0_8px_32px_rgba(31,38,135,0.2)] rounded-3xl p-8 max-h-[90vh] flex flex-col relative overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-blue-500/10 blur-[100px] rounded-full pointer-events-none"></div>
        
        <div className="mb-6 relative z-10">
          <h2 className="text-2xl font-black text-white tracking-tight">Select a Venue for {activity.type}</h2>
          <p className="text-blue-200/60 text-sm mt-1">
             We searched within a ±30 minute buffer around your target time of {activity.target_time}
             {targetInfo?.distance ? ` (approx. ${Math.round(targetInfo.distance)} km into your journey)` : ''}.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 pb-4 pt-2 -mt-2 custom-scrollbar space-y-4 relative z-10">
          {loading ? (
            <div className="text-center py-20 text-blue-400/80 animate-pulse font-bold tracking-widest uppercase text-sm">Scanning route corridor...</div>
          ) : venues.length === 0 ? (
            <div className="text-center py-20 text-red-400 font-bold">No {activity.type} venues found within a 30-min buffer of {activity.target_time}. Try adjusting your time or changing the stop type.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-2">
              {venues.map((v, i) => (
                <div key={i} onClick={() => onSelect(v)} className="bg-white/5 backdrop-blur-md border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.3)] rounded-2xl cursor-pointer hover:bg-white/10 hover:border-primary/50 hover:-translate-y-2 hover:shadow-[0_8px_32px_rgba(59,130,246,0.15)] transition-all duration-300 group relative overflow-hidden flex flex-col">
                  {/* Consistent Image Block */}
                  <div className="h-32 w-full relative bg-gradient-to-br from-[#1a1a2e] to-[#0a0a1a] rounded-t-[15px] border-b border-white/5 flex flex-col items-center justify-center">
                    {v.amenity?.photo_url ? (
                      <>
                        <img src={v.amenity.photo_url} alt={v.amenity.name} className="w-full h-full object-cover rounded-t-[15px] opacity-80 group-hover:opacity-100 transition-opacity" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent rounded-t-[15px]"></div>
                      </>
                    ) : (
                      <div className="text-white/10 flex flex-col items-center justify-center z-0">
                        <MapPin size={24} className="mb-1" />
                        <span className="text-[8px] uppercase tracking-[0.2em] font-black">No Image</span>
                      </div>
                    )}
                    
                    {/* Top Left Warning Tooltip if No Amenity */}
                    {!v.amenity && (
                      <div className="absolute top-3 left-3 z-20 group/warn cursor-help">
                        <div className="bg-yellow-500/20 text-yellow-400 p-1.5 rounded-full border border-yellow-500/30 backdrop-blur-md shadow-lg flex items-center justify-center">
                          <span className="text-[12px] leading-none">⚠️</span>
                        </div>
                        <div className="absolute top-full left-0 mt-2 w-56 bg-[#1a1a2e]/95 backdrop-blur-xl border border-yellow-500/30 p-3 rounded-lg shadow-2xl opacity-0 invisible group-hover/warn:opacity-100 group-hover/warn:visible transition-all duration-200 z-30 pointer-events-none space-y-2">
                          <div className="text-[10px] font-bold text-yellow-400/90 leading-tight">No exact {activity.type} matched here, but this is the best charger in the region.</div>
                          <div className="text-[10px] font-bold text-yellow-300 leading-tight">💡 Pro Tip: Order delivery 20 mins early 😉</div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col pt-3 relative">
                    
                    <div className="flex justify-between items-start mb-3">
                       <h3 className="text-white font-black text-sm truncate pr-6">{v.venue_name}</h3>
                       {v.amenity?.rating && (
                         <div className="flex items-center bg-black/50 backdrop-blur-md px-1.5 py-0.5 rounded text-[10px] text-yellow-400 font-bold ml-2 shrink-0">
                           {v.amenity.rating} <Star size={10} fill="currentColor" className="ml-1" />
                           <span className="text-gray-400 ml-1">({v.amenity.user_ratings_total})</span>
                         </div>
                       )}
                    </div>
                    
                    <div className="space-y-2.5 mb-4 flex-1">
                      <div className="flex items-center text-xs font-bold text-gray-300">
                        <Zap size={14} className="mr-2 text-secondary shrink-0" /> <span className="truncate">{v.charger?.max_power_kw || 50} kW Fast Charger</span>
                      </div>
                      {v.amenity ? (
                        <div className="flex items-center text-xs font-bold text-gray-300">
                          <MapPin size={14} className="mr-2 text-primary shrink-0" /> 
                          <span className="truncate">{v.amenity.name}</span>
                          {activity.type === 'MEAL' && v.amenity.type !== 'RESTAURANT' && (
                             <div className="ml-2 group/tip relative cursor-help flex items-center justify-center bg-yellow-500/10 rounded-full w-5 h-5 shrink-0 border border-yellow-500/20">
                               <span className="text-[10px]">💡</span>
                               <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-[#1a1a2e]/95 backdrop-blur-xl border border-yellow-500/30 p-2.5 rounded-lg shadow-2xl opacity-0 invisible group-hover/tip:opacity-100 group-hover/tip:visible transition-all duration-200 z-30 text-center">
                                 <div className="text-[10px] font-bold text-yellow-300 leading-tight">Pro Tip: Order delivery 20 mins early 😉</div>
                               </div>
                             </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center text-xs font-bold text-gray-500 italic">
                          <MapPin size={14} className="mr-2 shrink-0" /> <span className="truncate">Local options only</span>
                        </div>
                      )}
                    </div>
                    <Button variant="outline" size="sm" className="w-full text-[10px] text-white uppercase tracking-widest font-bold py-2 border border-white/10 group-hover:border-primary group-hover:text-primary transition-colors duration-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] mt-auto bg-transparent">Select Venue</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="mt-6 pt-4 border-t border-white/10 flex justify-end relative z-10">
          <Button variant="ghost" onClick={onCancel}>Cancel / Go Back</Button>
        </div>
      </div>
    </div>
  );
};

export default VenueSelectionModal;
