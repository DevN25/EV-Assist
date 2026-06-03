import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/useAuthStore';
import { useVehicleStore } from '../stores/useVehicleStore';
import { useTripStore } from '../stores/useTripStore';

import SectionHeader from '../components/common/SectionHeader';
import Button from '../components/common/Button';
import VehicleCard from '../components/cards/VehicleCard';
import TripCard from '../components/cards/TripCard';
import MetricCard from '../components/analytics/MetricCard';
import BatteryGauge from '../components/analytics/BatteryGauge';
import ProgressRing from '../components/analytics/ProgressRing';
import EmptyState from '../components/feedback/EmptyState';

import { Plus, Route, Zap, Navigation } from 'lucide-react';

const DashboardPage = () => {
  const { user } = useAuthStore();
  const { vehicles, activeVehicleId } = useVehicleStore();
  const { routeResults } = useTripStore();
  const navigate = useNavigate();

  const activeVehicle = vehicles.find(v => v._id === activeVehicleId) || vehicles[0];

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-10 mt-6">
        <h1 className="text-4xl font-black text-white mb-2 tracking-tighter">
          Welcome back, {user?.full_name?.split(' ')[0] || 'Pilot'}
        </h1>
        <p className="text-gray-400 text-sm font-medium tracking-wide">
          Here is the current status of your fleet and active routes.
        </p>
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
          <TripCard trip={routeResults} />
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
        <MetricCard title="Total Distance" value="0" trend={0} icon={Route} />
        <MetricCard title="Cost Saved vs Gas" value="$0" trend={0} icon={Zap} />
        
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
