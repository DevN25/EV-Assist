import React, { useState } from 'react';
import Card from '../common/Card';
import Button from '../common/Button';
import { Route, MapPin, Navigation, Banknote, BatteryCharging, ChevronRight, Zap, Coffee, Utensils, ShoppingBag, Hotel, Car, ExternalLink } from 'lucide-react';
import MiniRouteMap from '../map/MiniRouteMap';
import { openInGoogleMaps } from '../../utils/googleMapsUrl';

const TripCard = ({ trip, hideMiniMap = false }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const originText = typeof trip?.origin === 'object'
    ? (trip?.origin?.displayName || trip?.origin?.name || trip?.origin?.address || 'Origin')
    : (trip?.origin || 'Origin');
  const destText = typeof trip?.destination === 'object'
    ? (trip?.destination?.displayName || trip?.destination?.name || trip?.destination?.address || 'Destination')
    : (trip?.destination || 'Destination');

  return (
    <Card className="relative overflow-hidden transition-all duration-[250ms] ease-out hover:border-gray-700/80 hover:border-t-primary/30 group focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer" tabIndex={0}>
      
      {/* Soft directional illumination (Top right ambient light) */}
      <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-primary/5 rounded-full -z-10 blur-[80px] transition-all duration-700 pointer-events-none group-hover:opacity-100 opacity-60 group-hover:bg-primary/10"></div>
      
      <div className="flex flex-col md:flex-row justify-between items-start mb-8 relative z-10 gap-6">
        <div className="flex-1 w-full md:w-2/3">
          <div className="flex items-center text-xs font-medium mb-5 w-full">
            <span className="text-gray-400 truncate max-w-[140px] flex items-center tracking-wide" title={originText}>
              <MapPin size={12} className="mr-1.5 text-gray-500 shrink-0" /> {originText}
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
            <span className="text-gray-400 truncate max-w-[140px] text-right flex items-center justify-end tracking-wide" title={destText}>
               {destText} <Navigation size={12} className="ml-1.5 text-gray-500 shrink-0" />
            </span>
          </div>
          <h3 className="text-4xl font-black text-white tracking-tighter flex items-end drop-shadow-sm">{typeof trip?.total_distance_km === 'number' ? Math.round(trip.total_distance_km) : (trip?.total_distance_km || 0)} <span className="text-[10px] font-bold text-gray-500 tracking-widest uppercase ml-2 mb-1.5">Total KM</span></h3>
        </div>
        
        {/* Render Map if route is available */}
        {!hideMiniMap && (trip.route || trip.route_polyline) && (
           <div className="hidden md:block w-1/3 h-32 rounded-xl overflow-hidden border border-gray-800/40 relative shadow-inner">
             <MiniRouteMap route={trip.route || { route_polyline: trip.route_polyline }} summary={false} />
           </div>
        )}
      </div>
      
      <div className="grid grid-cols-3 gap-3 mb-6 relative z-10">
        <div className="bg-[#050505] p-3 rounded-xl border border-gray-800/40 transition-colors duration-[250ms] group-hover:border-gray-700/60 group-hover:bg-[#060606]">
          <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1.5 font-bold flex items-center"><BatteryCharging size={10} className="mr-1.5 text-gray-400" /> Stops</p>
          <p className="text-xl font-bold text-white flex items-center tracking-tight">
            {trip.journey_plan ? trip.journey_plan.filter(s => s.stop_type !== 'DRIVE' && s.stop_type !== 'START' && s.stop_type !== 'DESTINATION').length : 0}
          </p>
        </div>
        <div className="bg-[#050505] p-3 rounded-xl border border-gray-800/40 transition-colors duration-[250ms] group-hover:border-gray-700/60 group-hover:bg-[#060606]">
          <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1.5 font-bold flex items-center"><Banknote size={10} className="mr-1.5 text-gray-400" /> Cost</p>
          <p className="text-xl font-bold text-white tracking-tight">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format((trip.estimated_cost || 0) + (trip.charging_cost_inr || 0))}</p>
        </div>
        <div className="bg-[#050505] p-3 rounded-xl border border-gray-800/40 transition-colors duration-[250ms] group-hover:border-gray-700/60 group-hover:bg-[#060606] relative overflow-hidden">
          <div className="absolute bottom-0 left-0 w-full h-[2px] bg-secondary/50 shadow-[0_0_8px_rgba(34,211,238,0.5)]"></div>
          <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1.5 font-bold flex items-center"><Navigation size={10} className="mr-1.5 text-gray-400" /> RRS</p>
          <p className="text-xl font-bold text-secondary drop-shadow-[0_0_8px_rgba(34,211,238,0.3)] tracking-tight">{trip.rrs_score || 100}%</p>
        </div>
      </div>

      <div className="flex gap-2 relative z-10">
        <Button 
          onClick={() => setIsExpanded(!isExpanded)}
          variant="ghost" 
          className="flex-1 justify-center border border-gray-800/60 group-hover:bg-white/5 transition-all duration-[250ms] group-hover:border-gray-700 text-xs font-semibold tracking-wide flex items-center"
        >
          {isExpanded ? 'Hide Details' : 'Review Route'} <ChevronRight size={14} className={`ml-1 opacity-50 transition-transform ${isExpanded ? 'rotate-90' : 'group-hover:opacity-100'}`} />
        </Button>
        <Button 
          onClick={(e) => { e.stopPropagation(); openInGoogleMaps(trip); }}
          className="bg-blue-600/90 hover:bg-blue-500 text-white text-xs font-semibold px-3.5 py-2 flex items-center shadow-[0_0_12px_rgba(59,130,246,0.3)]"
          title="Open complete route and stops in Google Maps"
        >
          <ExternalLink size={13} className="mr-1.5" /> Google Maps
        </Button>
      </div>

      {isExpanded && trip.route?.legs?.[0]?.steps && (
        <div className="mt-4 pt-4 border-t border-gray-800/60 relative z-10 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
             <div className="bg-[#050505] p-2 rounded border border-gray-800/30 text-center">
               <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mb-1">Feasibility</p>
               <p className={`text-xs font-bold ${trip.risk_level === 'CRITICAL' ? 'text-red-500' : 'text-green-400'}`}>{trip.risk_level === 'CRITICAL' ? 'Infeasible' : 'Feasible'}</p>
             </div>
             <div className="bg-[#050505] p-2 rounded border border-gray-800/30 text-center">
               <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mb-1">Arrival SOC</p>
               <p className="text-xs text-white font-bold">{trip.predicted_arrival_soc ? trip.predicted_arrival_soc.toFixed(0) : 0}%</p>
             </div>
             <div className="bg-[#050505] p-2 rounded border border-gray-800/30 text-center">
               <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mb-1">Reserve Target</p>
               <p className="text-xs text-white font-bold">{trip.minimum_safe_soc || 0}%</p>
             </div>
             <div className="bg-[#050505] p-2 rounded border border-gray-800/30 text-center">
               <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mb-1">Opt Strategy</p>
               <p className="text-xs text-white font-bold capitalize">{trip.trip_mode || 'Balanced'}</p>
             </div>
             <div className="bg-[#050505] p-2 rounded border border-gray-800/30 text-center">
               <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mb-1">Energy Req</p>
               <p className="text-xs text-white font-bold">{trip.energy_required_kwh ? trip.energy_required_kwh.toFixed(1) : 0} kWh</p>
             </div>
             <div className="bg-[#050505] p-2 rounded border border-gray-800/30 text-center">
               <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mb-1">Charge Added</p>
               <p className="text-xs text-secondary font-bold">{trip.energy_needed_kwh ? trip.energy_needed_kwh.toFixed(1) : 0} kWh</p>
             </div>
             <div className="bg-[#050505] p-2 rounded border border-gray-800/30 text-center">
               <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mb-1">Rec Score</p>
               <p className="text-xs text-white font-bold">{trip.recommendation_score ? trip.recommendation_score.toFixed(1) : 0}</p>
             </div>
             <div className="bg-[#050505] p-2 rounded border border-gray-800/30 text-center flex items-center justify-center">
               <Car size={14} className="text-gray-400" />
             </div>
          </div>

          {trip.journey_plan && trip.journey_plan.length > 0 && (
            <div className="mb-6">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-3 flex items-center"><Route size={10} className="mr-1.5 text-primary" /> Journey Timeline</p>
              <div className="space-y-2 relative ml-2 border-l border-gray-800/60 pl-4">
                {trip.journey_plan.filter(s => s.stop_type !== 'DRIVE').map((stop, idx) => {
                  const getIcon = (type) => {
                     if (type === 'START' || type === 'DESTINATION') return <MapPin size={10} />;
                     if (type === 'CAFE' || type === 'COFFEE') return <Coffee size={10} className="text-amber-400" />;
                     if (type === 'RESTAURANT' || type === 'MEAL') return <Utensils size={10} className="text-secondary" />;
                     if (type === 'MALL' || type === 'SHOPPING') return <ShoppingBag size={10} className="text-secondary" />;
                     if (type === 'HOTEL' || type === 'REST') return <Hotel size={10} className="text-secondary" />;
                     return <Zap size={10} className="text-secondary" />;
                  };

                  const formatTime = (isoString) => {
                    if (!isoString) return '';
                    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  };

                  const venueName = stop.venue_name || stop.reason || stop.charger?.station_name || stop.charger?.AddressInfo?.Title || stop.charger?.name || stop.amenity?.name || (typeof stop.location === 'string' ? stop.location : stop.location?.name || 'Waypoint');

                  const lat = stop.location?.latitude || stop.charger?.AddressInfo?.Latitude || stop.charger?.latitude || stop.amenity?.lat || stop.lat;
                  const lng = stop.location?.longitude || stop.charger?.AddressInfo?.Longitude || stop.charger?.longitude || stop.amenity?.lng || stop.lng;
                  const mapQuery = (lat && lng) ? `${lat},${lng}` : encodeURIComponent(venueName);

                  const getStopLabel = (type) => {
                    if (type === 'CHARGE' || type === 'CHARGING') return 'Charging Stop';
                    if (type === 'COFFEE' || type === 'CAFE') return 'Coffee Break';
                    if (type === 'MEAL' || type === 'RESTAURANT') return 'Meal Stop';
                    if (type === 'REST') return 'Rest Stop';
                    if (type === 'HOTEL') return 'Hotel Stay';
                    if (type === 'TOURISM') return 'Sightseeing';
                    return type;
                  };

                  return (
                    <div key={idx} className="relative flex flex-col bg-[#050505] p-2.5 rounded border border-gray-800/30">
                      <div className="absolute -left-[23px] top-3 w-2 h-2 rounded-full bg-gray-800 ring-2 ring-[#050505]"></div>
                      <div className="flex items-center justify-between mb-1">
                         <div className="font-bold text-white text-[11px] flex items-center">
                           {getIcon(stop.stop_type)}
                           <span className="ml-1.5 tracking-wide">{getStopLabel(stop.stop_type)}</span>
                         </div>
                         <div className="flex flex-col items-end">
                           <span className="text-[10px] text-secondary font-bold tracking-widest">{formatTime(stop.arrival_time)} {stop.departure_time !== stop.arrival_time ? `- ${formatTime(stop.departure_time)}` : ''}</span>
                           <span className="text-[8px] font-bold tracking-widest uppercase text-gray-500">{stop.duration_minutes || stop.charging_duration_minutes || 0} MIN</span>
                         </div>
                      </div>
                      <div className="flex justify-between items-end mt-1">
                        <div className="flex-1 overflow-hidden mr-2">
                          <div className="text-[11px] text-white font-bold leading-relaxed truncate">{venueName}</div>
                          {stop.reason && stop.reason !== venueName && <div className="text-[9px] text-gray-400 mt-0.5 leading-relaxed truncate">{stop.reason}</div>}
                        </div>
                        {stop.stop_type !== 'START' && (
                          <a 
                            href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[9px] font-bold tracking-widest uppercase text-primary hover:text-white transition-colors flex items-center whitespace-nowrap bg-primary/10 px-2 py-1 rounded"
                          >
                            <MapPin size={8} className="mr-1" /> View Map
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-3 flex items-center"><Navigation size={10} className="mr-1.5 text-primary" /> Turn-by-Turn Navigation</p>
          <div className="space-y-3">
            {trip.route.legs[0].steps.map((step, idx) => (
              <div key={idx} className="flex flex-col bg-[#050505] p-2.5 rounded border border-gray-800/30">
                <p className="text-white text-xs font-medium leading-relaxed" dangerouslySetInnerHTML={{ __html: step.html_instructions }}></p>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-800/30">
                   <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{step.distance?.text}</span>
                   <span className="text-[9px] text-secondary font-bold uppercase tracking-widest">{step.duration?.text}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};

export default TripCard;
