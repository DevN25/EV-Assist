import React, { useState } from 'react';
import { useTripStore } from '../../stores/useTripStore';
import { tripService } from '../../services/tripService';

import SectionHeader from '../common/SectionHeader';
import Button from '../common/Button';
import Card from '../common/Card';
import TripCard from '../cards/TripCard';
import ChargerCard from '../cards/ChargerCard';
import TourismCard from '../cards/TourismCard';
import RouteMap from './RouteMap';

import { Map as MapIcon, X, Bookmark, ExternalLink, Coffee, Utensils, Hotel, MapPin } from 'lucide-react';
import { openInGoogleMaps } from '../../utils/googleMapsUrl';

const RouteResultsModal = ({ onClose }) => {
  const { routeResults } = useTripStore();
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(routeResults?.is_saved || false);

  if (!routeResults) return null;

  const journeyPlan = routeResults.journey_plan || [];

  // 1. User-planned activities (Coffee break, Meal, Hotel, Rest stop)
  const activityStops = journeyPlan.filter(stop => 
    stop.stop_type !== 'START' && 
    stop.stop_type !== 'DESTINATION' && 
    stop.stop_type !== 'DRIVE' && 
    stop.stop_type !== 'CHARGING'
  );

  // 2. Pure charging stops
  const chargingStops = journeyPlan
    .filter(stop => stop.stop_type === 'CHARGING' && stop.charger)
    .map(stop => stop.charger);

  // 3. Tourism stops
  const tourism = routeResults.tourism_stops || [];

  const handleSaveRoute = async () => {
    setIsSaving(true);
    try {
      const originName = typeof routeResults.origin === 'object'
        ? (routeResults.origin?.displayName || routeResults.origin?.name || routeResults.origin?.address || 'Origin')
        : (routeResults.origin || 'Origin');
      const destName = typeof routeResults.destination === 'object'
        ? (routeResults.destination?.displayName || routeResults.destination?.name || routeResults.destination?.address || 'Destination')
        : (routeResults.destination || 'Destination');
      
      await tripService.toggleSaveTrip(routeResults._id, { 
         is_saved: !isSaved, 
         saved_name: !isSaved ? `${originName} to ${destName}` : '' 
      });
      setIsSaved(!isSaved);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const getActivityBadge = (type) => {
    if (type === 'COFFEE' || type === 'CAFE') return '☕ Short Coffee Break';
    if (type === 'MEAL' || type === 'RESTAURANT') return '🍽️ Meal / Food Stop';
    if (type === 'HOTEL') return '🏨 Hotel Stay';
    if (type === 'REST') return '🛌 Rest Stop';
    return '📍 Planned Stop';
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-[95vw] md:max-w-7xl max-h-[90vh] bg-[#0a0a0a]/95 backdrop-blur-3xl border border-white/10 rounded-3xl flex flex-col relative overflow-hidden shadow-[0_8px_32px_rgba(31,38,135,0.4)]">
        
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-primary/10 blur-[100px] rounded-full pointer-events-none"></div>

        {/* Header Section */}
        <div className="relative z-10 flex justify-between items-start p-8 pb-4 border-b border-white/5">
          <div>
            <span className="text-primary font-bold tracking-widest uppercase text-[10px] mb-2 flex items-center">
              <MapIcon size={12} className="mr-2" /> Active Telemetry
            </span>
            <h2 className="text-3xl font-black text-white tracking-tight">Route Analysis Complete</h2>
            <p className="text-gray-400 text-sm font-medium mt-1">
              {routeResults.route_summary || 'Your dynamic trip itinerary with charging logistics.'}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
               onClick={() => openInGoogleMaps(routeResults)}
               className="flex items-center bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs py-2 px-3.5 shadow-[0_0_15px_rgba(59,130,246,0.35)]"
               title="Open route with all charging stops in Google Maps"
            >
               <ExternalLink size={15} className="mr-1.5" /> Open in Google Maps
            </Button>
            <Button 
               onClick={handleSaveRoute} 
               disabled={isSaving}
               variant={isSaved ? "primary" : "outline"}
               className={`flex items-center transition-all ${isSaved ? 'bg-purple-600 hover:bg-purple-700 border-purple-500' : 'border-purple-500/30 text-purple-400 hover:bg-purple-500/10 hover:border-purple-500/60'}`}
            >
               <Bookmark size={16} className={`mr-2 ${isSaved ? 'fill-white' : ''}`} />
               {isSaving ? 'Saving...' : (isSaved ? 'Saved to Bookmarks' : 'Save Route')}
            </Button>
            <button 
              onClick={onClose} 
              className="text-gray-400 hover:text-white transition-colors bg-white/5 p-2 rounded-full hover:bg-white/10"
            >
              <X size={24}/>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <SectionHeader title="Route Overview" subtitle="Real-time RRS scoring and distance" />
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-12">
            <TripCard trip={routeResults} />
            <RouteMap routeData={routeResults} />
          </div>

          {/* User-Planned Stops (Coffee breaks, Meals, Hotels, etc.) */}
          {activityStops.length > 0 && (
            <div className="mb-10">
              <SectionHeader title="Planned Stops & Activities" subtitle="Your customized scheduled stops along the route" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activityStops.map((stop, idx) => (
                  <Card key={`act-${idx}`} className="border border-amber-500/30 bg-[#0c0c0c] hover:border-amber-500/60 transition-all p-5 relative overflow-hidden group shadow-lg">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                          {getActivityBadge(stop.stop_type)}
                        </span>
                        <h4 className="text-lg font-bold text-white mt-2 group-hover:text-amber-300 transition-colors">
                          {stop.venue_name || stop.reason || 'Custom Stop'}
                        </h4>
                        <p className="text-xs text-gray-400 mt-1 font-medium">
                          {stop.duration_minutes || 10} minutes planned duration
                        </p>
                      </div>
                      {stop.charger && (
                        <div className="text-right">
                          <span className="text-xs font-bold text-green-400 bg-green-400/10 px-2 py-1 rounded flex items-center border border-green-400/20 shadow-[0_0_8px_rgba(74,222,128,0.2)]">
                            ⚡ {stop.charger.max_power_kw || stop.charger.power_capacity || 50} kW
                          </span>
                          <span className="text-[9px] text-gray-400 block mt-1 font-semibold uppercase tracking-wider">Fast Charger On-Site</span>
                        </div>
                      )}
                    </div>
                    {stop.amenity?.rating && (
                      <div className="text-xs text-amber-300 flex items-center mt-3 pt-3 border-t border-white/5 font-semibold">
                        ⭐ {stop.amenity.rating} Rating
                        {stop.amenity.user_ratings_total && <span className="text-gray-500 ml-1 font-normal">({stop.amenity.user_ratings_total} reviews)</span>}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          )}

          {(chargingStops.length > 0 || tourism.length > 0) && (
            <SectionHeader title="Ecosystem Recommendations" subtitle="Context-aware charging and tourism waypoints" />
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {chargingStops.map((charger, idx) => (
              <ChargerCard key={`charger-${idx}`} charger={charger} />
            ))}
            {tourism.map((poi, idx) => (
              <TourismCard key={`poi-${idx}`} poi={poi} />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default RouteResultsModal;
