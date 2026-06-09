import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTripStore } from '../stores/useTripStore';

import SectionHeader from '../components/common/SectionHeader';
import Button from '../components/common/Button';
import TripCard from '../components/cards/TripCard';
import ChargerCard from '../components/cards/ChargerCard';
import TourismCard from '../components/cards/TourismCard';
import RouteMap from '../components/map/RouteMap';
import EmptyState from '../components/feedback/EmptyState';

import { Navigation, Plus, Map as MapIcon } from 'lucide-react';

const RouteResultsPage = () => {
  const navigate = useNavigate();
  const { routeResults } = useTripStore();

  if (!routeResults) {
    return (
      <div className="animate-in fade-in duration-500 pt-10">
        <EmptyState 
          title="No Active Route" 
          description="You haven't calculated a route yet. Please generate a new trip plan first."
          action={<Button onClick={() => navigate('/trips/plan')}><Navigation size={16} className="mr-2" /> Plan a Trip</Button>}
        />
      </div>
    );
  }

  // Extract chargers from the dynamic journey plan
  const chargers = routeResults.journey_plan 
    ? routeResults.journey_plan.filter(stop => stop.stop_type === 'CHARGING' && stop.charger).map(stop => stop.charger)
    : [];
  const tourism = routeResults.tourism_stops || [];

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-10 mt-6 flex flex-col md:flex-row md:items-end justify-between">
        <div>
          <span className="text-primary font-bold tracking-widest uppercase text-[10px] mb-3 flex items-center">
            <MapIcon size={12} className="mr-2" /> Active Telemetry
          </span>
          <h1 className="text-4xl font-black text-white mb-2 tracking-tighter">
            Route Analysis Complete
          </h1>
          <p className="text-gray-400 text-sm font-medium tracking-wide">
            {routeResults.route_summary || 'Your dynamic trip itinerary with charging logistics.'}
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Button onClick={() => navigate('/trips/plan')} variant="outline" className="text-xs py-2 px-4">
            <Plus size={14} className="mr-1.5 inline" /> Modify Route
          </Button>
        </div>
      </div>

      <SectionHeader title="Route Overview" subtitle="Real-time RRS scoring and distance" />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-20">
        <TripCard trip={routeResults} />
        <RouteMap routeData={routeResults} />
      </div>

      {(chargers.length > 0 || tourism.length > 0) && (
        <SectionHeader title="Ecosystem Recommendations" subtitle="Context-aware charging and tourism waypoints" />
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
        {chargers.map((charger, idx) => (
          <ChargerCard key={`charger-${idx}`} charger={charger} />
        ))}
        {tourism.map((poi, idx) => (
          <TourismCard key={`poi-${idx}`} poi={poi} />
        ))}
      </div>
    </div>
  );
};

export default RouteResultsPage;
