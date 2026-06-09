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

      <div className="flex flex-col items-center justify-center mt-20 p-10 border border-white/5 bg-white/[0.02] rounded-3xl backdrop-blur-sm relative overflow-hidden group">
        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-50"></div>
        
        <div className="bg-primary/10 p-5 rounded-full mb-6 ring-1 ring-primary/30 relative">
          <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full"></div>
          <Compass className="text-primary relative z-10 animate-[spin_10s_linear_infinite]" size={48} />
        </div>
        
        <h2 className="text-3xl font-bold text-white tracking-tight mb-3">Coming Soon</h2>
        <p className="text-gray-400 text-center max-w-md mb-8 leading-relaxed">
          The Phase-2 Tourism & Activity Module is currently under active development. In the future, this engine will automatically recommend highly-rated restaurants, scenic detours, and hotels based on your specific EV charging itinerary!
        </p>
        
        <div className="flex space-x-3 text-sm text-gray-500 font-medium tracking-wide bg-black/40 px-6 py-3 rounded-full border border-white/10">
          <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-primary mr-2 animate-pulse"></span> Phase 2</span>
          <span>•</span>
          <span>AI Recommendations</span>
          <span>•</span>
          <span>Contextual Stops</span>
        </div>
      </div>
    </div>
  );
};

export default TourismPage;
