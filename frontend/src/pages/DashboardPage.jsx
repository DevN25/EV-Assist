import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/useAuthStore';
import { useVehicleStore } from '../stores/useVehicleStore';
import { useTripStore } from '../stores/useTripStore';
import { tripService } from '../services/tripService';

import SectionHeader from '../components/common/SectionHeader';
import Button from '../components/common/Button';
import VehicleCard from '../components/cards/VehicleCard';
import TripCard from '../components/cards/TripCard';
import RouteMap from '../components/map/RouteMap';
import MetricCard from '../components/analytics/MetricCard';
import BatteryGauge from '../components/analytics/BatteryGauge';
import ProgressRing from '../components/analytics/ProgressRing';
import EmptyState from '../components/feedback/EmptyState';

import { Plus, Route, Zap, Navigation, Map, History, Activity, Bookmark, Settings, X } from 'lucide-react';

const DashboardPage = () => {
  const { user } = useAuthStore();
  const { vehicles, activeVehicleId } = useVehicleStore();
  const { routeResults } = useTripStore();
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState({ total_distance_km: 0, cost_saved_inr: 0 });

  const activeVehicle = vehicles.find(v => v._id === activeVehicleId) || vehicles[0];

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await tripService.getAnalytics();
        if (res?.success || res?.status === 'success') {
          setAnalytics(res.data);
        } else if (res?.total_distance_km !== undefined) {
          setAnalytics(res);
        }
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      }
    };
    fetchAnalytics();
  }, []);

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8 mt-6">
        <h1 className="text-4xl font-black text-white mb-2 tracking-tighter">
          Welcome back, {user?.full_name?.split(' ')[0] || 'Pilot'}
        </h1>
        <p className="text-gray-400 text-sm font-medium tracking-wide">
          Here is the current status of your fleet and active routes.
        </p>
      </div>

      {/* Quick Actions / App Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14">
        <button onClick={() => navigate('/trips/plan')} className="flex flex-col items-center justify-center p-6 bg-[#0A0A0A] border border-gray-800/80 rounded-2xl hover:border-blue-500/50 hover:bg-blue-500/5 transition-all group shadow-lg">
          <div className="bg-blue-500/10 p-3.5 rounded-xl mb-3 text-blue-500 group-hover:scale-110 group-hover:bg-blue-500/20 transition-all duration-300">
            <Navigation size={26} strokeWidth={2} />
          </div>
          <span className="text-sm font-bold text-white tracking-wide">Plan Trip</span>
        </button>
        
        <button onClick={() => {
           import('../stores/useUIStore').then(module => {
              module.useUIStore.getState().openModal('COMING_SOON', {
                 title: 'Under Construction',
                 content: 'The Phase-2 Tourism & Activity Module is currently under active development. This will feature AI-driven restaurant and scenic detour recommendations!'
              });
           });
        }} className="flex flex-col items-center justify-center p-6 bg-[#0A0A0A] border border-gray-800/80 rounded-2xl hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all group shadow-lg">
          <div className="bg-cyan-500/10 p-3.5 rounded-xl mb-3 text-cyan-400 group-hover:scale-110 group-hover:bg-cyan-500/20 transition-all duration-300">
            <Zap size={26} strokeWidth={2} />
          </div>
          <span className="text-sm font-bold text-white tracking-wide">Find Chargers</span>
        </button>
        
        <button onClick={() => navigate('/trips/saved')} className="flex flex-col items-center justify-center p-6 bg-[#0A0A0A] border border-gray-800/80 rounded-2xl hover:border-purple-500/50 hover:bg-purple-500/5 transition-all group shadow-lg">
          <div className="bg-purple-500/10 p-3.5 rounded-xl mb-3 text-purple-400 group-hover:scale-110 group-hover:bg-purple-500/20 transition-all duration-300">
            <Bookmark size={26} strokeWidth={2} />
          </div>
          <span className="text-sm font-bold text-white tracking-wide">Saved Routes</span>
        </button>
        
        <button onClick={() => navigate('/vehicles')} className="flex flex-col items-center justify-center p-6 bg-[#0A0A0A] border border-gray-800/80 rounded-2xl hover:border-green-500/50 hover:bg-green-500/5 transition-all group shadow-lg">
          <div className="bg-green-500/10 p-3.5 rounded-xl mb-3 text-green-400 group-hover:scale-110 group-hover:bg-green-500/20 transition-all duration-300">
            <Activity size={26} strokeWidth={2} />
          </div>
          <span className="text-sm font-bold text-white tracking-wide">Battery Health</span>
        </button>
      </div>

      <SectionHeader 
        title="Active Route" 
        subtitle="Currently planned or ongoing trip"
        action={
          <Button onClick={() => navigate('/trips/plan')} className="text-xs py-2 px-4 shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)]">
            <Plus size={14} className="mr-1.5 inline" /> Plan New Trip
          </Button>
        }
      />
      <div className="mb-16">
        {routeResults ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <TripCard trip={routeResults} hideMiniMap={true} />
            <RouteMap routeData={routeResults} />
          </div>
        ) : (
          <EmptyState 
            title="No Active Trip" 
            description="You don't have any trips planned right now. Start by planning a new route."
            action={<Button onClick={() => navigate('/trips/plan')}><Navigation size={16} className="mr-2" /> Plan Trip</Button>}
          />
        )}
      </div>

      <SectionHeader 
        title="Primary Vehicle" 
        subtitle="Your currently selected EV"
        action={
          <Button onClick={() => navigate('/vehicles')} variant="outline" className="text-xs py-2 px-4">
            Manage Fleet
          </Button>
        }
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-16">
        {activeVehicle ? (
          <VehicleCard vehicle={activeVehicle} />
        ) : (
          <EmptyState 
            title="No Vehicles Found" 
            description="Add your electric vehicle to get personalized routing and charging predictions."
            action={<Button onClick={() => navigate('/vehicles')}><Plus size={16} className="mr-2" /> Add Vehicle</Button>}
          />
        )}
      </div>

      <SectionHeader title="Telemetry & Analytics" subtitle="High-level fleet summary" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
        <MetricCard title="Total Distance" value={`${analytics.total_distance_km.toLocaleString()} km`} trend={0} icon={Route} />
        <MetricCard title="Cost Saved vs Gas" value={`₹${analytics.cost_saved_inr.toLocaleString()}`} trend={0} icon={Zap} />
        
        <div className="flex justify-center border border-gray-800/80 rounded-xl bg-[#0A0A0A] p-6 shadow-2xl relative group overflow-hidden">
           <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
           <BatteryGauge percentage={activeVehicle ? 85 : 0} />
        </div>
        
        <div className="flex justify-center border border-gray-800/80 rounded-xl bg-[#0A0A0A] p-6 shadow-2xl relative group overflow-hidden">
           <div className="absolute inset-0 bg-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
           <ProgressRing label="System Health" value={100} />
        </div>
      </div>

    </div>
  );
};

export default DashboardPage;
