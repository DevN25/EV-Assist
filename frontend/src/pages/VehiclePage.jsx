import React from 'react';
import { useVehicleStore } from '../stores/useVehicleStore';
import { useUIStore } from '../stores/useUIStore';

import SectionHeader from '../components/common/SectionHeader';
import Button from '../components/common/Button';
import VehicleCard from '../components/cards/VehicleCard';
import EmptyState from '../components/feedback/EmptyState';

import { Plus, Car } from 'lucide-react';

const VehiclePage = () => {
  const { vehicles, activeVehicleId, setActiveVehicle } = useVehicleStore();
  const { showToast } = useUIStore();

  const handleSelectVehicle = (id) => {
    setActiveVehicle(id);
    showToast('Primary vehicle updated.', 'success');
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-10 mt-6 flex flex-col md:flex-row md:items-end justify-between">
        <div>
          <h1 className="text-4xl font-black text-white mb-2 tracking-tighter">
            Fleet Management
          </h1>
          <p className="text-gray-400 text-sm font-medium tracking-wide">
            Manage your registered electric vehicles and charging specifications.
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Button className="text-xs py-2 px-4 shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)]">
            <Plus size={14} className="mr-1.5 inline" /> Add New Vehicle
          </Button>
        </div>
      </div>

      <SectionHeader title="Active Garage" subtitle="Select a vehicle to use for trip planning" />
      
      {vehicles.length === 0 ? (
        <div className="mb-20">
          <EmptyState 
            title="Your Garage is Empty" 
            description="Add an electric vehicle to your fleet to unlock personalized routing, accurate battery degradation models, and cost estimates."
            action={<Button><Plus size={16} className="mr-2" /> Add Your First EV</Button>}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-20">
          {vehicles.map((vehicle) => (
            <div key={vehicle._id} className="relative">
              {vehicle._id === activeVehicleId && (
                <div className="absolute -top-3 -right-3 z-20 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                  PRIMARY
                </div>
              )}
              <VehicleCard 
                vehicle={vehicle} 
                onSelect={() => handleSelectVehicle(vehicle._id)} 
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VehiclePage;
