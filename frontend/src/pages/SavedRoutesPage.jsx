import React, { useEffect, useState } from 'react';
import { tripService } from '../services/tripService';
import SectionHeader from '../components/common/SectionHeader';
import TripCard from '../components/cards/TripCard';
import EmptyState from '../components/feedback/EmptyState';
import { Bookmark, History, Target, Zap, Clock, BookmarkCheck } from 'lucide-react';
import Button from '../components/common/Button';
import { useNavigate } from 'react-router-dom';

const SavedRoutesPage = () => {
  const [savedTrips, setSavedTrips] = useState([]);
  const [recentTrips, setRecentTrips] = useState([]);
  const [frequentTrips, setFrequentTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAllData = async () => {
      setIsLoading(true);
      try {
        const [savedRes, recentRes, freqRes] = await Promise.all([
          tripService.getSavedTrips(),
          tripService.getRecentTrips(),
          tripService.getFrequentTrips()
        ]);

        const extractData = (res) => {
          if (!res) return [];
          if (Array.isArray(res)) return res;
          if (Array.isArray(res.data)) return res.data;
          if (res.data && Array.isArray(res.data.data)) return res.data.data;
          return [];
        };

        setSavedTrips(extractData(savedRes));
        setRecentTrips(extractData(recentRes));
        setFrequentTrips(extractData(freqRes));
      } catch (error) {
        console.error('Failed to fetch routes data', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();
  }, []);

  const topFrequent = frequentTrips.length > 0 ? frequentTrips[0] : null;

  return (
    <div className="animate-in fade-in duration-500 max-w-7xl mx-auto">
      <div className="mb-10 mt-6">
        <h1 className="text-4xl font-black text-white mb-2 tracking-tighter flex items-center">
          <Bookmark className="text-purple-500 mr-3 shadow-[0_0_15px_rgba(168,85,247,0.3)] rounded-lg" size={32} />
          Saved & History
        </h1>
        <p className="text-gray-400 text-sm font-medium tracking-wide">
          Manage your favorite routes and review your travel history.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-12">
          {/* Most Frequent Route Highlight */}
          {topFrequent && (
            <section>
              <SectionHeader 
                title="Most Frequent Route" 
                subtitle="Based on your travel history"
                icon={<Target className="text-secondary" size={18} />}
              />
              <div className="bg-gradient-to-r from-secondary/10 to-transparent border border-secondary/20 rounded-2xl p-1 shadow-[inset_0_0_40px_rgba(34,211,238,0.05)] relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4">
                  <div className="bg-secondary/20 text-secondary text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full flex items-center">
                    <Zap size={10} className="mr-1" /> #1 Route
                  </div>
                </div>
                <TripCard trip={topFrequent} />
              </div>
            </section>
          )}

          {/* Explicitly Saved Routes */}
          <section>
            <SectionHeader 
              title="Saved Routes" 
              subtitle="Routes you've bookmarked"
              icon={<Bookmark className="text-purple-400" size={18} />}
            />
            {savedTrips.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedTrips.map(trip => (
                  <div key={trip._id} className="relative group">
                    {trip.saved_name && (
                      <div className="absolute -top-3 left-4 z-20 bg-purple-500/20 text-purple-300 backdrop-blur-md border border-purple-500/30 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-[0_4px_12px_rgba(168,85,247,0.2)]">
                        {trip.saved_name}
                      </div>
                    )}
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        try {
                          await tripService.toggleSaveTrip(trip._id, { is_saved: false });
                          setSavedTrips(prev => prev.filter(t => t._id !== trip._id));
                        } catch (err) {
                          console.error('Failed to unsave trip:', err);
                        }
                      }}
                      className="absolute -top-3 right-4 z-20 bg-black/80 hover:bg-red-500/20 text-gray-400 hover:text-red-400 border border-gray-700 hover:border-red-500/40 text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md transition-all flex items-center gap-1 cursor-pointer"
                      title="Remove from saved routes"
                    >
                      <BookmarkCheck size={11} />
                      <span>Saved</span>
                    </button>
                    <TripCard trip={trip} />
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState 
                title="No saved routes yet" 
                message="Bookmark your favorite trips to access them quickly."
                icon={Bookmark}
                action={<Button onClick={() => navigate('/trips/plan')}>Plan a Trip</Button>}
              />
            )}
          </section>

          {/* Recent History */}
          <section>
            <SectionHeader 
              title="Recent History" 
              subtitle="Your last few planned trips"
              icon={<History className="text-gray-400" size={18} />}
            />
            {recentTrips.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 opacity-80 hover:opacity-100 transition-opacity duration-300">
                {recentTrips.map(trip => (
                  <div key={trip._id} className="relative">
                    <div className="absolute top-4 right-4 z-20 bg-black/50 backdrop-blur-md text-gray-400 border border-gray-800 text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded flex items-center">
                      <Clock size={10} className="mr-1" />
                      {new Date(trip.createdAt).toLocaleDateString()}
                    </div>
                    <TripCard trip={trip} />
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState 
                title="No trip history" 
                message="Your recent trips will appear here."
                icon={History}
              />
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default SavedRoutesPage;
