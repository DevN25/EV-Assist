import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTripStore } from '../stores/useTripStore';
import { useVehicleStore } from '../stores/useVehicleStore';
import { useUIStore } from '../stores/useUIStore';

import SectionHeader from '../components/common/SectionHeader';
import Card from '../components/common/Card';
import Input from '../components/forms/Input';
import Select from '../components/forms/Select';
import Button from '../components/common/Button';
import LocationAutocomplete from '../components/forms/LocationAutocomplete';
import { RouteService } from '../services/RouteService';
import { TripPlanningService } from '../services/TripPlanningService';

import { Battery, Route, Compass, Navigation } from 'lucide-react';

const TripPlannerPage = () => {
  const navigate = useNavigate();
  const { setTripPayload, planTrip, isPlanning } = useTripStore();
  const { activeVehicleId, vehicles } = useVehicleStore();
  const { showToast } = useUIStore();

  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [soc, setSoc] = useState(80);
  const [tripMode, setTripMode] = useState('BALANCED');

  const tripModeOptions = [
    { value: 'BALANCED', label: 'Balanced (Recommended)' },
    { value: 'FASTEST', label: 'Fastest Route' },
    { value: 'SCENIC', label: 'Scenic / Tourism' },
    { value: 'CHEAPEST', label: 'Cheapest Charging' }
  ];

  const handlePlanTrip = async (e) => {
    e.preventDefault();
    if (!origin || !destination) {
      showToast('Please provide an origin and destination.', 'error');
      return;
    }

    if (!activeVehicleId) {
      showToast('Please select a vehicle in your Garage first.', 'error');
      return;
    }

    try {
      const activeVehicle = vehicles.find(v => v._id === activeVehicleId);
      
      const originCoords = { lat: origin.latitude, lon: origin.longitude };
      const destCoords = { lat: destination.latitude, lon: destination.longitude };
      
      const routeBase = await RouteService.getRoute(originCoords, destCoords);
      const availableEnergy = TripPlanningService.calculateAvailableEnergy(activeVehicle, Number(soc));
      const requiredEnergy = TripPlanningService.estimateEnergyRequired(activeVehicle, routeBase.distance_km);

      setTripPayload({
        origin: origin,
        destination: destination,
        vehicle_id: activeVehicleId,
        current_soc: Number(soc),
        trip_mode: tripMode,
        estimated_distance_km: routeBase.distance_km,
        estimated_duration_hrs: routeBase.duration_hrs,
        estimated_energy_kwh: requiredEnergy
      });
      await planTrip();
      showToast('Trip calculated successfully!', 'success');
      navigate('/trips/results');
    } catch (err) {
      showToast(err || 'Failed to calculate trip.', 'error');
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-10 mt-6">
        <h1 className="text-4xl font-black text-white mb-2 tracking-tighter">
          Trip Intelligence
        </h1>
        <p className="text-gray-400 text-sm font-medium tracking-wide">
          Input your parameters to generate an optimized EV-Assist route.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
        <div className="lg:col-span-8">
          <SectionHeader title="Route Parameters" subtitle="Define your journey" />
          <Card className="p-6 md:p-8">
            <form onSubmit={handlePlanTrip} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <LocationAutocomplete 
                  label="Origin" 
                  placeholder="e.g. Mumbai, Maharashtra" 
                  value={origin}
                  onChange={(val) => setOrigin(val)}
                  required
                />
                <LocationAutocomplete 
                  label="Destination" 
                  placeholder="e.g. Pune, Maharashtra" 
                  value={destination}
                  onChange={(val) => setDestination(val)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input 
                  label="Current Battery SOC (%)" 
                  type="number" 
                  min="5" 
                  max="100"
                  icon={Battery} 
                  value={soc}
                  onChange={(e) => setSoc(e.target.value)}
                  required
                />
                <Select 
                  label="Optimization Mode" 
                  icon={Route} 
                  options={tripModeOptions}
                  value={tripMode}
                  onChange={(e) => setTripMode(e.target.value)}
                />
              </div>

              <div className="pt-4 border-t border-white/[0.05] flex justify-end">
                <Button 
                  type="submit" 
                  disabled={isPlanning || !origin || !destination || !activeVehicleId} 
                  className={`px-8 transition-all duration-300 group ${(!origin || !destination || !activeVehicleId || isPlanning) ? 'opacity-50 cursor-not-allowed bg-gray-700 hover:bg-gray-700 shadow-none' : 'shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]'}`}
                >
                  {isPlanning ? (
                    'Analyzing topography & chargers...'
                  ) : (
                    <>
                      <Navigation size={18} className="mr-2 group-hover:translate-x-1 transition-transform" />
                      Generate Route
                    </>
                  )}
                </Button>
              </div>

            </form>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6 mt-14 lg:mt-0">
           <Card className="p-6 border-primary/20 bg-primary/5">
             <div className="flex items-center space-x-3 mb-3">
               <Compass className="text-primary" size={20} />
               <h3 className="text-white font-bold tracking-tight">Smart Routing</h3>
             </div>
             <p className="text-sm text-gray-400 leading-relaxed">
               Our system calculates elevation changes, real-time weather drag, and optimal charging stops to ensure you arrive with exactly your desired reserve battery.
             </p>
           </Card>
        </div>
      </div>
    </div>
  );
};

export default TripPlannerPage;
