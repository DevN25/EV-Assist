import React from 'react';
import { useTripStore } from '../../stores/useTripStore';

import SectionHeader from '../common/SectionHeader';
import Button from '../common/Button';
import TripCard from '../cards/TripCard';
import ChargerCard from '../cards/ChargerCard';
import TourismCard from '../cards/TourismCard';
import RouteMap from './RouteMap';

import { Map as MapIcon, X } from 'lucide-react';

const RouteResultsModal = ({ onClose }) => {
  const { routeResults } = useTripStore();

  if (!routeResults) return null;

  const chargers = routeResults.journey_plan 
    ? routeResults.journey_plan.filter(stop => stop.stop_type === 'CHARGING' && stop.charger).map(stop => stop.charger)
    : [];
  const tourism = routeResults.tourism_stops || [];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-[95vw] md:max-w-7xl h-[90vh] bg-[#0a0a0a]/95 backdrop-blur-3xl border border-white/10 rounded-3xl flex flex-col relative overflow-hidden shadow-[0_8px_32px_rgba(31,38,135,0.4)]">
        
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
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-white transition-colors bg-white/5 p-2 rounded-full hover:bg-white/10"
          >
            <X size={24}/>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <SectionHeader title="Route Overview" subtitle="Real-time RRS scoring and distance" />
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-12">
            <TripCard trip={routeResults} />
            <RouteMap routeData={routeResults} />
          </div>

          {(chargers.length > 0 || tourism.length > 0) && (
            <SectionHeader title="Ecosystem Recommendations" subtitle="Context-aware charging and tourism waypoints" />
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {chargers.map((charger, idx) => (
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
