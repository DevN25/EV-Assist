import React from 'react';
import { useTripStore } from '../stores/useTripStore';

import SectionHeader from '../components/common/SectionHeader';
import TourismCard from '../components/cards/TourismCard';
import EmptyState from '../components/feedback/EmptyState';
import { Compass, Map } from 'lucide-react';

const TourismPage = () => {
  const { routeResults } = useTripStore();
  
  // Try to pull tourism stops from the active route, otherwise empty
  const tourismStops = routeResults?.tourism_stops || [];

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-10 mt-6">
        <h1 className="text-4xl font-black text-white mb-2 tracking-tighter flex items-center">
          <Compass className="text-primary mr-3" size={32} />
          Exploration & Tourism
        </h1>
        <p className="text-gray-400 text-sm font-medium tracking-wide">
          Discover curated points of interest and scenic detours tailored to your electric journey.
        </p>
      </div>

      <SectionHeader title="Recommended Destinations" subtitle="Based on your active route and preferences" />
      
      {tourismStops.length === 0 ? (
        <div className="mb-20">
          <EmptyState 
            title="No Destinations Found" 
            description="Plan a trip using the Trip Planner to generate contextual tourism recommendations along your route."
            action={
              <div className="flex justify-center mt-4 text-primary">
                <Map size={24} />
              </div>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-20">
          {tourismStops.map((poi, idx) => (
            <TourismCard key={`poi-${idx}`} poi={poi} />
          ))}
        </div>
      )}
    </div>
  );
};

export default TourismPage;
