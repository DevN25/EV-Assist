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
import VenueSelectionModal from '../components/forms/VenueSelectionModal';
import { RouteService } from '../services/RouteService';
import { TripPlanningService } from '../services/TripPlanningService';
import { tripService } from '../services/tripService';

import { Battery, Route, Compass, Navigation, Settings, ChevronDown, ChevronUp, Zap, Radio, MapPin } from 'lucide-react';

const TripPlannerPage = () => {
  const navigate = useNavigate();
  const { setTripPayload, planTrip, isPlanning } = useTripStore();
  const { activeVehicleId, vehicles, setActiveVehicle } = useVehicleStore();
  const { showToast } = useUIStore();

  const [origin, setOrigin] = useState({ typedValue: '', selectedPlace: null });
  const [destination, setDestination] = useState({ typedValue: '', selectedPlace: null });
  const [soc, setSoc] = useState(80);
  const [tripMode, setTripMode] = useState('BALANCED');
  
  // Advanced State
  const [reserveSoc, setReserveSoc] = useState(15);
  const [minChargerPowerKw, setMinChargerPowerKw] = useState(0);
  const [preferredNetwork, setPreferredNetwork] = useState('any');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [routePreference, setRoutePreference] = useState('balanced');
  const [chargingStrategy, setChargingStrategy] = useState('fewest_stops');
  const [maxChargingStops, setMaxChargingStops] = useState(0);

  // Temporal & Experience State
  const [plannedStartTime, setPlannedStartTime] = useState(new Date().toISOString().slice(0, 16));
  const [plannedActivities, setPlannedActivities] = useState([]);
  
  // Wizard State
  const [routePolyline, setRoutePolyline] = useState('');
  const [routeDistKm, setRouteDistKm] = useState(0);
  const [routeDurMins, setRouteDurMins] = useState(0);
  const [selectingVenueForIndex, setSelectingVenueForIndex] = useState(-1);
  const [shortfallPrompt, setShortfallPrompt] = useState(null);

  React.useEffect(() => {
    if (vehicles.length === 0) {
      useVehicleStore.getState().loadVehicles();
    }
  }, [vehicles.length]);

  const addActivity = (defaultType = 'MEAL', defaultTime = '14:00') => {
    setPlannedActivities([...plannedActivities, { type: defaultType, duration_minutes: 60, target_time: defaultTime }]);
  };

  const removeActivity = (index) => {
    setPlannedActivities(plannedActivities.filter((_, i) => i !== index));
  };

  const updateActivity = (index, field, value) => {
    const newActs = [...plannedActivities];
    newActs[index][field] = value;
    setPlannedActivities(newActs);
  };

  const tripModeOptions = [
    { value: 'BALANCED', label: 'Balanced (Recommended)' },
    { value: 'FASTEST', label: 'Fastest Route' },
    { value: 'SCENIC', label: 'Scenic / Tourism' },
    { value: 'CHEAPEST', label: 'Cheapest Charging' }
  ];
  
  const chargerPowerOptions = [
    { value: 0, label: 'Any' },
    { value: 30, label: '30+ kW' },
    { value: 60, label: '60+ kW' },
    { value: 120, label: '120+ kW' }
  ];

  const networkOptions = [
    { value: 'any', label: 'Any' },
    { value: 'Tata Power', label: 'Tata Power' },
    { value: 'Zeon Charging', label: 'Zeon Charging' },
    { value: 'ChargeZone', label: 'ChargeZone' },
    { value: 'Jio-bp pulse', label: 'Jio-bp pulse' },
    { value: 'Statiq', label: 'Statiq' }
  ];

  const routePreferenceOptions = [
    { value: 'fastest', label: 'Fastest' },
    { value: 'most_reliable', label: 'Most Reliable' },
    { value: 'lowest_energy', label: 'Lowest Energy' },
    { value: 'balanced', label: 'Balanced' }
  ];

  const chargingStrategyOptions = [
    { value: 'fewest_stops', label: 'Fewest Stops' },
    { value: 'fastest_trip', label: 'Fastest Trip' },
    { value: 'max_safety_margin', label: 'Maximum Safety Margin' },
    { value: 'balanced', label: 'Balanced' }
  ];

  const handlePlanTrip = async (e) => {
    e.preventDefault();
    if (!origin.selectedPlace || !destination.selectedPlace) {
      showToast('Please select valid locations from autocomplete suggestions.', 'error');
      return;
    }

    if (!activeVehicleId) {
      showToast('Please select a vehicle in your Garage first.', 'error');
      return;
    }

    try {
      const activeVehicle = vehicles.find(v => v._id === activeVehicleId);
      
      const payloadBase = {
        is_wizard_step: true,
        origin: origin.selectedPlace,
        destination: destination.selectedPlace,
        vehicle_id: activeVehicleId,
        current_soc: Number(soc),
        reserve_soc: Number(reserveSoc),
        optimization_mode: tripMode.toLowerCase(),
        route_preference: routePreference,
        charging_strategy: chargingStrategy,
        min_charger_power_kw: Number(minChargerPowerKw),
        preferred_network: preferredNetwork,
        max_charging_stops: maxChargingStops > 0 ? Number(maxChargingStops) : null,
        planned_start_time: plannedStartTime,
        planned_activities: plannedActivities
      };

      // 1. Ask Backend for initial route and polyline
      const simResponse = await tripService.simulateStep(payloadBase);
      const simResult = simResponse.data;

      // 2. Check for unselected venues
      const unselectedActivityIndex = plannedActivities.findIndex(act => !act.venue);
      if (unselectedActivityIndex !== -1) {
         setRoutePolyline(simResult.route.overview_polyline.points);
         setRouteDistKm(simResult.total_distance_km);
         setRouteDurMins(simResult.route.legs[0].duration.value / 60);
         setSelectingVenueForIndex(unselectedActivityIndex);
         return; // Pause plan generation to let user pick venue
      }

      // 3. Set full payload and complete generation
      setTripPayload({
        ...payloadBase,
        is_wizard_step: false, // Turn off wizard mode for final save
        estimated_distance_km: simResult.total_distance_km,
        estimated_energy_kwh: simResult.energy_required_kwh
      });
      await planTrip();
      showToast('Trip calculated successfully!', 'success');
      navigate('/trips/results');
    } catch (err) {
      const axiosError = err.response?.data || err;
      if (axiosError.shortfall) {
         setShortfallPrompt(axiosError.shortfall);
         return;
      }
      showToast(axiosError.message || 'Failed to calculate trip.', 'error');
    }
  };

  const isFormIncomplete = !origin.selectedPlace || !destination.selectedPlace || !activeVehicleId;

  return (
    <div className="animate-in fade-in duration-500">
      {shortfallPrompt && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="w-full max-w-md p-8 bg-[#0a0a0a]/90 backdrop-blur-3xl border border-red-500/30 rounded-2xl shadow-[0_0_50px_rgba(239,68,68,0.15)] relative overflow-hidden">
             {/* Ambient Red Glow */}
             <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-red-500/20 blur-[60px] rounded-full pointer-events-none"></div>
             
             <div className="relative z-10">
               <h2 className="text-xl font-bold text-red-400 mb-3 flex items-center">
                 <span className="text-2xl mr-2">⚠️</span> 
                 {shortfallPrompt.reason === 'NIGHT_DRIVE_WARNING' ? 'Night Drive Warning' : 'Battery Shortfall'}
               </h2>
               <p className="text-gray-300 text-sm mb-6 leading-relaxed">
                  {shortfallPrompt.reason === 'NIGHT_DRIVE_WARNING' 
                     ? `You will be driving between 10 PM and 4 AM around ${shortfallPrompt.time}. For safety, please add an Overnight Hotel stay.`
                     : `Your battery will drop below reserve levels around ${shortfallPrompt.time}. Please add a Charging or Meal stop.`}
               </p>
               <div className="flex gap-4">
                  <Button 
                     className="flex-1 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30"
                     onClick={() => {
                        addActivity(shortfallPrompt.reason === 'NIGHT_DRIVE_WARNING' ? 'HOTEL' : 'MEAL', shortfallPrompt.time);
                        setShortfallPrompt(null);
                     }}
                  >
                    Add Stop Here
                  </Button>
                  <Button variant="outline" className="flex-1 border-white/10 hover:bg-white/5" onClick={() => setShortfallPrompt(null)}>Cancel</Button>
               </div>
             </div>
          </div>
        </div>
      )}

      {selectingVenueForIndex !== -1 && (
        <VenueSelectionModal 
          activity={plannedActivities[selectingVenueForIndex]}
          routePolyline={routePolyline}
          distKm={routeDistKm}
          durMins={routeDurMins}
          startTime={plannedStartTime}
          onSelect={(venue) => {
            updateActivity(selectingVenueForIndex, 'venue', venue);
            setSelectingVenueForIndex(-1);
            // Wait for state to update, then user can click generate again
            // Or we could auto-trigger handlePlanTrip here
          }}
          onCancel={() => setSelectingVenueForIndex(-1)}
        />
      )}
      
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

              <div className="pt-4 border-t border-white/[0.05]">
                <h3 className="text-white font-bold mb-4 flex items-center">
                  <Compass className="mr-2 text-primary" size={18} />
                  Journey Schedule & Experience
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <Input 
                    label="Estimated Start Time" 
                    type="datetime-local" 
                    icon={Navigation} 
                    value={plannedStartTime}
                    onChange={(e) => setPlannedStartTime(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Planned Stops (Optional)</label>
                    <Button type="button" variant="outline" size="sm" onClick={() => addActivity()}>+ Add Stop</Button>
                  </div>
                  
                  {plannedActivities.length === 0 ? (
                    <div className="text-sm font-bold text-gray-500 italic p-4 bg-black/20 rounded-lg border border-white/5">
                      No additional stops planned. The AI will add charging stops automatically where needed.
                    </div>
                  ) : (
                    plannedActivities.map((act, index) => (
                      <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 bg-black/40 rounded-lg border border-white/10 relative group">
                        <button type="button" onClick={() => removeActivity(index)} className="absolute top-2 right-2 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">✕</button>
                        
                        <div className="col-span-4">
                          <Select 
                            label="Stop Type" 
                            options={[
                              {value: 'MEAL', label: 'Food / Meal'},
                              {value: 'COFFEE', label: 'Short Coffee Break'},
                              {value: 'REST', label: 'Rest Stop'},
                              {value: 'TOURISM', label: 'Tourism / Sightseeing'},
                              {value: 'HOTEL', label: 'Overnight Hotel Stay'}
                            ]}
                            value={act.type}
                            onChange={(e) => updateActivity(index, 'type', e.target.value)}
                          />
                        </div>
                        <div className="col-span-4">
                          <Input 
                            label="Duration (mins)" 
                            type="number" 
                            value={act.duration_minutes}
                            onChange={(e) => updateActivity(index, 'duration_minutes', Number(e.target.value))}
                          />
                        </div>
                        <div className="col-span-4">
                          <Input 
                            label="When?" 
                            type="time" 
                            value={act.target_time}
                            onChange={(e) => updateActivity(index, 'target_time', e.target.value)}
                          />
                        </div>
                        <div className="col-span-4 flex flex-col justify-center">
                          {act.venue ? (
                               <div className="flex flex-col">
                                 <div className="flex items-center text-sm font-bold text-primary truncate">
                                   <MapPin size={14} className="mr-1 shrink-0" />
                                   <span className="truncate">{act.venue.venue_name}</span>
                                 </div>
                                 {act.type === 'MEAL' && (!act.venue.amenity || act.venue.amenity.type !== 'RESTAURANT') && (
                                   <div className="text-[10px] text-yellow-300 mt-1 flex items-start">
                                     <span className="mr-1">💡</span> 
                                     <span className="leading-tight">Order delivery 20 mins early 😉</span>
                                   </div>
                                 )}
                               </div>
                          ) : (
                             <div className="text-sm font-bold text-gray-500 italic">No Venue Selected</div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
              
              <div className="pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center text-sm font-bold text-gray-400 hover:text-white transition-colors duration-200"
                >
                  <Settings size={14} className="mr-2" />
                  Advanced Preferences
                  {showAdvanced ? <ChevronUp size={16} className="ml-1" /> : <ChevronDown size={16} className="ml-1" />}
                </button>
              </div>

              {showAdvanced && (
                <div className="space-y-6 pt-4 border-t border-white/[0.05] animate-in slide-in-from-top-2 duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Select 
                      label="Select Vehicle" 
                      icon={Radio} 
                      options={vehicles.length > 0 ? vehicles.map(v => ({ value: v._id, label: `${v.make} ${v.model}` })) : [{ value: '', label: 'No Vehicles found' }]}
                      value={activeVehicleId || ''}
                      onChange={(e) => setActiveVehicle(e.target.value)}
                    />
                    <Input 
                      label="Reserve SOC (%)" 
                      type="number" 
                      min="5" 
                      max="50"
                      icon={Battery} 
                      value={reserveSoc}
                      onChange={(e) => setReserveSoc(e.target.value)}
                    />
                    <Select 
                      label="Min Charger Power" 
                      icon={Zap} 
                      options={chargerPowerOptions}
                      value={minChargerPowerKw}
                      onChange={(e) => setMinChargerPowerKw(e.target.value)}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Select 
                      label="Route Preference" 
                      icon={Route} 
                      options={routePreferenceOptions}
                      value={routePreference}
                      onChange={(e) => setRoutePreference(e.target.value)}
                    />
                    <Select 
                      label="Charging Strategy" 
                      icon={Battery} 
                      options={chargingStrategyOptions}
                      value={chargingStrategy}
                      onChange={(e) => setChargingStrategy(e.target.value)}
                    />
                    <Input 
                      label="Max Charging Stops (0=Auto)" 
                      type="number" 
                      min="0" 
                      max="20"
                      icon={Navigation} 
                      value={maxChargingStops}
                      onChange={(e) => setMaxChargingStops(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-white/[0.05] flex justify-end">
                <Button 
                  type="submit" 
                  disabled={isPlanning || isFormIncomplete} 
                  className={`px-8 transition-all duration-300 group ${(isFormIncomplete || isPlanning) ? 'opacity-50 cursor-not-allowed bg-gray-700 hover:bg-gray-700 shadow-none' : 'shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]'}`}
                >
                  {isPlanning ? (
                    'Analyzing topography & chargers...'
                  ) : !activeVehicleId ? (
                    <>
                      <Navigation size={18} className="mr-2" />
                      Select Vehicle in Advanced Settings
                    </>
                  ) : (!origin.selectedPlace || !destination.selectedPlace) ? (
                    <>
                      <Navigation size={18} className="mr-2" />
                      Enter Origin & Destination
                    </>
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
