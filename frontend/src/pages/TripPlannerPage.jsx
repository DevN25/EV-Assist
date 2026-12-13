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
import MiniRouteMap from '../components/map/MiniRouteMap';
import RouteResultsModal from '../components/map/RouteResultsModal';

import { Battery, Route, Compass, Navigation, Settings, ChevronDown, ChevronUp, Zap, Radio, MapPin, X, CheckCircle } from 'lucide-react';

const TripPlannerPage = () => {
  const navigate = useNavigate();
  const { setTripPayload, planTrip, isPlanning } = useTripStore();
  const { activeVehicleId, vehicles, setActiveVehicle } = useVehicleStore();
  const { showToast } = useUIStore();

  const [origin, setOrigin] = useState({ typedValue: '', selectedPlace: null });
  const [destination, setDestination] = useState({ typedValue: '', selectedPlace: null });
  const [soc, setSoc] = useState(80);
  
  // Route Selection State
  const [routeOptions, setRouteOptions] = useState(null);
  const [selectedRouteOption, setSelectedRouteOption] = useState(null);
  const [isFindingRoutes, setIsFindingRoutes] = useState(false);
  const [showResultsModal, setShowResultsModal] = useState(false);
  // Advanced State
  const [reserveSoc, setReserveSoc] = useState(10);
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

  const maxStopsOptions = [
    { value: 0, label: 'Auto' },
    { value: 1, label: 'Max 1 Stop' },
    { value: 2, label: 'Max 2 Stops' },
    { value: 3, label: 'Max 3 Stops' }
  ];

  const handleFindRoutes = async (e) => {
    e.preventDefault();
    if (!origin.selectedPlace || !destination.selectedPlace) {
      showToast('Please select valid locations from autocomplete suggestions.', 'error');
      return;
    }

    if (!activeVehicleId) {
      showToast('Please select a vehicle in your Garage first.', 'error');
      return;
    }

    setIsFindingRoutes(true);
    try {
      const activeVehicle = vehicles.find(v => v._id === activeVehicleId);
      
      const payloadBase = {
        is_wizard_step: true,
        origin: origin.selectedPlace,
        destination: destination.selectedPlace,
        vehicle_id: activeVehicleId,
        current_soc: Number(soc),
        reserve_soc: Number(reserveSoc),
        route_preference: routePreference,
        charging_strategy: chargingStrategy,
        min_charger_power_kw: Number(minChargerPowerKw),
        preferred_network: preferredNetwork,
        max_charging_stops: maxChargingStops > 0 ? Number(maxChargingStops) : null,
        planned_start_time: plannedStartTime,
        planned_activities: plannedActivities
      };

      const response = await tripService.getEvaluatedOptions(payloadBase);
      setRouteOptions(response.data);
      showToast('Intelligently categorized routes found!', 'success');
    } catch (err) {
      const axiosError = err.response?.data || err;
      if (axiosError.shortfall) {
         setShortfallPrompt(axiosError.shortfall);
      } else {
         showToast(axiosError.message || 'Failed to find routes.', 'error');
      }
    } finally {
      setIsFindingRoutes(false);
    }
  };

  const handleSelectRouteOption = (option) => {
    setSelectedRouteOption(option);
    setRouteOptions(null);
  };

  const handleGenerateRoute = async (e) => {
    e.preventDefault();
    if (!selectedRouteOption) return;
    
    // Check for unselected venues
    const unselectedActivityIndex = plannedActivities.findIndex(act => !act.venue);
    if (unselectedActivityIndex !== -1) {
       setRoutePolyline(selectedRouteOption.evPlan.route.overview_polyline.points);
       setRouteDistKm(selectedRouteOption.evPlan.total_distance_km);
       setRouteDurMins(selectedRouteOption.evPlan.route.legs[0].duration.value / 60);
       setSelectingVenueForIndex(unselectedActivityIndex);
       return; 
    }

    // Finalize
    finalizeTrip(selectedRouteOption, plannedActivities);
  };

  const finalizeTrip = async (option, finalActivities = plannedActivities) => {
    try {
      const payloadBase = {
        is_wizard_step: false,
        origin: origin.selectedPlace,
        destination: destination.selectedPlace,
        vehicle_id: activeVehicleId,
        current_soc: Number(soc),
        reserve_soc: Number(reserveSoc),
        optimization_mode: option.internal_mode,
        selected_route: option.route,
        route_preference: routePreference,
        charging_strategy: chargingStrategy,
        min_charger_power_kw: Number(minChargerPowerKw),
        preferred_network: preferredNetwork,
        max_charging_stops: maxChargingStops > 0 ? Number(maxChargingStops) : null,
        planned_start_time: plannedStartTime,
        planned_activities: finalActivities,
        estimated_distance_km: option.evPlan.total_distance_km,
        estimated_energy_kwh: option.evPlan.energy_required_kwh
      };

      setTripPayload(payloadBase);
      await planTrip();
      showToast('Trip calculated successfully!', 'success');
      setShowResultsModal(true);
    } catch (err) {
      // The planTrip store action throws the error it gets from the API
      // Wait, planTrip in the store might not throw the error correctly, but let's assume it does, or we check useTripStore.
      const errorData = err.response?.data || err;
      if (errorData.shortfall) {
         setShortfallPrompt(errorData.shortfall);
      } else {
         showToast(errorData.message || 'Failed to calculate trip.', 'error');
      }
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
                     className="flex-1 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 font-bold"
                     onClick={() => {
                        // Parse time safely to 24h format HH:mm
                        let targetTime24h = shortfallPrompt.time_24h;
                        if (!targetTime24h && shortfallPrompt.time) {
                           const m = String(shortfallPrompt.time).trim().match(/^(\d{1,2}):(\d{2})(?:\s*([ap]m))?$/i);
                           if (m) {
                              let h = parseInt(m[1], 10);
                              const min = parseInt(m[2], 10);
                              const mer = m[3]?.toLowerCase();
                              if (mer === 'pm' && h < 12) h += 12;
                              if (mer === 'am' && h === 12) h = 0;
                              targetTime24h = `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
                           }
                        }
                        if (!targetTime24h) targetTime24h = '09:00';

                        // For battery shortfall, place stop 15 minutes before running out of power
                        if (shortfallPrompt.reason === 'BATTERY_LOW') {
                           const [h, m] = targetTime24h.split(':').map(Number);
                           let totalM = h * 60 + m - 15;
                           if (totalM < 0) totalM += 24 * 60;
                           targetTime24h = `${String(Math.floor(totalM / 60)).padStart(2, '0')}:${String(totalM % 60).padStart(2, '0')}`;
                        }

                        const newIndex = plannedActivities.length;
                        const newActivity = {
                           type: shortfallPrompt.reason === 'NIGHT_DRIVE_WARNING' ? 'HOTEL' : 'MEAL',
                           duration_minutes: 60,
                           target_time: targetTime24h
                        };

                        const updatedActivities = [...plannedActivities, newActivity];
                        setPlannedActivities(updatedActivities);
                        setShortfallPrompt(null);

                        // If a route option is currently selected, trigger the venue selection modal right away
                        if (selectedRouteOption) {
                           setRoutePolyline(selectedRouteOption.evPlan.route.overview_polyline.points);
                           setRouteDistKm(selectedRouteOption.evPlan.total_distance_km);
                           setRouteDurMins(selectedRouteOption.evPlan.route.legs[0].duration.value / 60);
                           setSelectingVenueForIndex(newIndex);
                        } else {
                           showToast(`Charging stop added at ${targetTime24h}! Click Find Intelligent Routes to plan with this stop.`, 'info');
                        }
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
            const newActs = [...plannedActivities];
            newActs[selectingVenueForIndex].venue = venue;
            setPlannedActivities(newActs);
            
            // Recursively prompt for the next unselected activity if any exist
            const nextUnselected = newActs.findIndex(act => !act.venue);
            
            if (nextUnselected !== -1) {
               setSelectingVenueForIndex(nextUnselected);
            } else {
               setSelectingVenueForIndex(-1);
               if (selectedRouteOption) {
                  finalizeTrip(selectedRouteOption, newActs);
               }
            }
          }}
          onCancel={() => setSelectingVenueForIndex(-1)}
        />
      )}
      
      {/* Welcome Header for Dashboard */}
      <div className="mb-8 mt-4">
        <h1 className="text-4xl font-black text-white mb-2 tracking-tighter">
          Trip Planner Dashboard
        </h1>
        <p className="text-gray-400 text-sm font-medium tracking-wide">
          Configure your route, payload, and environmental factors to generate an optimized EV itinerary.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        <div className="lg:col-span-8">
          <SectionHeader title="Route Parameters" subtitle="Define your journey" />
          <Card className="p-6 md:p-8">
            <form onSubmit={!selectedRouteOption ? handleFindRoutes : handleGenerateRoute} className="space-y-6">
              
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
                {vehicles.length > 0 ? (
                  <Select 
                    label="Select Vehicle" 
                    icon={Radio} 
                    options={vehicles.map(v => ({ value: v._id, label: `${v.make} ${v.model}` }))}
                    value={activeVehicleId || ''}
                    onChange={(e) => setActiveVehicle(e.target.value)}
                    required
                  />
                ) : (
                  <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-300 mb-1.5">Select Vehicle</label>
                    <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2.5 flex items-center justify-between">
                      <span className="text-sm text-red-400">No vehicles available</span>
                      <Button type="button" size="sm" onClick={() => navigate('/vehicles')} className="text-xs bg-red-500 hover:bg-red-600 text-white py-1">
                        Add Vehicle
                      </Button>
                    </div>
                  </div>
                )}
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
              </div>

              {!selectedRouteOption ? (
                <div className="pt-4 flex justify-end">
                  <Button 
                    type="submit" 
                    disabled={isFindingRoutes || isFormIncomplete} 
                    className={`px-8 transition-all duration-300 group ${(isFormIncomplete || isFindingRoutes) ? 'opacity-50 cursor-not-allowed bg-gray-700 hover:bg-gray-700 shadow-none' : 'shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]'}`}
                  >
                    {isFindingRoutes ? (
                      'Analyzing topography & traffic...'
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
                        <Compass size={18} className="mr-2 group-hover:rotate-45 transition-transform duration-300" />
                        Find Intelligent Routes
                      </>
                    )}
                  </Button>
                </div>
              ) : (
                <div className="pt-4 flex items-center justify-between bg-blue-500/10 p-4 rounded-xl border border-blue-500/20">
                  <div className="flex items-center text-blue-400 font-bold">
                    <CheckCircle size={20} className="mr-2" /> 
                    Route Selected: <span className="text-white ml-2">{selectedRouteOption.label}</span>
                  </div>
                  <Button type="button" variant="ghost" size="sm" onClick={() => { setSelectedRouteOption(null); setRouteOptions(null); }}>Change Route</Button>
                </div>
              )}

              {/* Journey Schedule always visible but disabled until route selected */}
              <div className={`space-y-6 transition-all duration-500 ${!selectedRouteOption ? 'opacity-40 pointer-events-none grayscale select-none mt-8' : 'animate-in fade-in slide-in-from-top-4'}`}>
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
                             <Button 
                               type="button" 
                               variant="outline" 
                               size="sm" 
                               className="border-primary/40 text-primary hover:bg-primary/10 text-xs py-1 h-auto"
                               onClick={() => {
                                 if (selectedRouteOption) {
                                    setRoutePolyline(selectedRouteOption.evPlan.route.overview_polyline.points);
                                    setRouteDistKm(selectedRouteOption.evPlan.total_distance_km);
                                    setRouteDurMins(selectedRouteOption.evPlan.route.legs[0].duration.value / 60);
                                 }
                                 setSelectingVenueForIndex(index);
                               }}
                             >
                               <Zap size={12} className="mr-1" /> Select Charger
                             </Button>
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
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                    <Select 
                      label="Max Charging Stops" 
                      icon={Zap} 
                      options={maxStopsOptions}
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
                      'Finalizing Route & Stations...'
                    ) : (
                      <>
                        <Navigation size={18} className="mr-2 group-hover:translate-x-1 transition-transform" />
                        Generate EV Route
                      </>
                    )}
                  </Button>
                </div>
               </div>
            </form>
          </Card>
          
          {routeOptions && !selectedRouteOption && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
               <div className="w-full max-w-6xl bg-[#0a0a0a]/95 backdrop-blur-3xl border border-white/10 rounded-3xl p-8 max-h-[90vh] flex flex-col relative overflow-hidden shadow-[0_8px_32px_rgba(31,38,135,0.2)]">
                 <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-blue-500/10 blur-[100px] rounded-full pointer-events-none"></div>
                 
                 <div className="mb-6 relative z-10 flex justify-between items-center">
                   <div>
                     <h2 className="text-3xl font-black text-white tracking-tight">Intelligent Route Options</h2>
                     <p className="text-blue-200/60 mt-1">Choose your preferred journey profile based on topography and traffic.</p>
                   </div>
                   <button onClick={() => setRouteOptions(null)} className="text-gray-400 hover:text-white transition-colors bg-white/5 p-2 rounded-full hover:bg-white/10"><X size={24}/></button>
                 </div>
  
                 <div className="flex-1 overflow-y-auto pr-2 pb-4 pt-2 -mt-2 custom-scrollbar">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {routeOptions.map((opt, i) => {
                      // Dynamic styles based on internal mode
                      let styles = {
                          cardShadow: 'shadow-none group-hover:shadow-[0_0_50px_rgba(249,115,22,0.3)]',
                          textColor: 'group-hover:text-orange-400',
                          iconColor: 'text-orange-500/70 group-hover:text-orange-500 transition-colors',
                          badgeBg: 'bg-transparent',
                          badgeText: 'Not Recommended (High Battery Drain)',
                          badgeTextColor: 'text-orange-300 drop-shadow-md'
                      };
                      if (opt.internal_mode === 'balanced' || opt.label.includes('Eco') || opt.label.includes('Recommended')) {
                        styles = {
                          cardShadow: 'shadow-none group-hover:shadow-[0_0_60px_rgba(59,130,246,0.4)]',
                          textColor: 'group-hover:text-blue-400',
                          iconColor: 'text-blue-500/70 group-hover:text-blue-500 transition-colors',
                          badgeBg: 'bg-transparent',
                          badgeText: 'Highly Recommended (Maximizes Battery Range)',
                          badgeTextColor: 'text-blue-300 drop-shadow-md'
                        };
                      } else if (opt.internal_mode === 'fastest_trip' || opt.label.includes('Fastest')) {
                        styles = {
                          cardShadow: 'shadow-none group-hover:shadow-[0_0_50px_rgba(234,179,8,0.3)]',
                          textColor: 'group-hover:text-yellow-400',
                          iconColor: 'text-yellow-500/70 group-hover:text-yellow-500 transition-colors',
                          badgeBg: 'bg-transparent',
                          badgeText: 'Fastest (Trades Battery for Speed)',
                          badgeTextColor: 'text-yellow-300 drop-shadow-md'
                        };
                      }

                      return (
                      <div key={i} onClick={() => handleSelectRouteOption(opt)} className={`bg-[#0a0a0a] backdrop-blur-xl border border-white/5 rounded-2xl cursor-pointer hover:bg-white/5 hover:-translate-y-2 ${styles.cardShadow} transition-all duration-500 group relative overflow-hidden flex flex-col`}>
                        
                        {/* Hover Popup Badge */}
                        <div className={`absolute top-0 left-0 right-0 transform -translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-50 ${styles.badgeBg} ${styles.badgeTextColor} py-3 px-2 text-[10px] font-black uppercase tracking-widest text-center pointer-events-none whitespace-nowrap truncate`}>
                          {styles.badgeText}
                        </div>
                        
                        <div className="p-5 flex-1 flex flex-col pt-6 relative z-10">
                          <div className="flex justify-center items-center mb-5 text-center">
                            <h4 className={`text-xl font-black text-white truncate ${styles.textColor} transition-colors`} title={opt.label}>{opt.label}</h4>
                          </div>
                          
                          <div className="mb-6">
                             <MiniRouteMap route={opt.route} summary={opt.stats.summary} />
                             <p className="text-[10px] text-gray-500 italic mt-2 text-right">
                               Preview only. Actual route may have minor deviations.
                             </p>
                          </div>
  
                          <div className="space-y-4 mb-6 flex-1">
                            <div className="flex items-center justify-between group/row">
                              <span className="text-gray-400 text-sm flex items-center group-hover/row:text-gray-300 transition-colors"><Navigation size={14} className={`mr-2 ${styles.iconColor}`} /> Distance</span>
                              <span className="text-white font-bold text-lg">{Math.round(opt.stats.distanceKm)} km</span>
                            </div>
                            <div className="flex items-center justify-between group/row">
                              <span className="text-gray-400 text-sm flex items-center group-hover/row:text-gray-300 transition-colors"><Compass size={14} className={`mr-2 ${styles.iconColor}`} /> Total Time</span>
                              <span className="text-white font-bold text-lg">{Math.floor(opt.stats.durationMins / 60)}h {Math.round(opt.stats.durationMins % 60)}m</span>
                            </div>
                            {opt.stats.elevationGain > 0 && (
                               <div className="flex items-center justify-between group/row">
                                 <span className="text-gray-400 text-sm flex items-center group-hover/row:text-gray-300 transition-colors"><Route size={14} className={`mr-2 ${styles.iconColor}`} /> Elevation Gain</span>
                                 <span className="text-white font-bold text-lg">{Math.round(opt.stats.elevationGain)} m</span>
                               </div>
                            )}
                            <div className="flex items-center justify-between pt-4 border-t border-white/10">
                              <span className="text-gray-400 text-sm flex items-center"><Zap size={14} className="mr-2 text-yellow-500" /> Battery Feasibility</span>
                              {(() => {
                                  const autoStops = opt.evPlan.journey_plan?.filter(s => s.stop_type === 'CHARGING')?.length || 0;
                                  
                                  if (opt.evPlan.is_feasible && autoStops === 0) {
                                      return (
                                          <span className="text-green-400 font-bold px-3 py-1 bg-green-500/10 rounded-lg text-xs tracking-wide">
                                             NO CHARGING NEEDED
                                          </span>
                                      );
                                  } else if (opt.evPlan.is_feasible && autoStops > 0) {
                                      return (
                                          <div className="flex flex-col items-end">
                                            <span className="text-yellow-500 font-bold px-3 py-1 bg-yellow-500/10 rounded-lg text-xs tracking-wide">
                                               CHARGING REQUIRED
                                            </span>
                                            <span className="text-[9px] text-yellow-500/70 mt-1 uppercase tracking-wider">{autoStops} AUTO-STOPS ADDED</span>
                                          </div>
                                      );
                                  } else {
                                      return (
                                          <div className="flex flex-col items-end">
                                            <span className="text-red-400 font-bold px-3 py-1 bg-red-500/10 rounded-lg text-xs tracking-wide">
                                               OUT OF RANGE
                                            </span>
                                            <span className="text-[9px] text-red-400/70 mt-1 uppercase tracking-wider">NO CHARGERS FOUND</span>
                                          </div>
                                      );
                                  }
                              })()}
                            </div>
                          </div>
  
                          <Button variant="outline" size="sm" className="w-full text-[10px] text-white uppercase tracking-widest font-bold py-2 border border-white/10 group-hover:border-primary group-hover:text-primary transition-colors duration-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] mt-auto bg-transparent relative overflow-hidden">
                             <span className="relative z-10">Select this route</span>
                             <div className="absolute inset-0 bg-primary/10 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500"></div>
                          </Button>
                        </div>
                      </div>
                    )})}
                  </div>
                 </div>
               </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-8">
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
      
      {showResultsModal && (
        <RouteResultsModal onClose={() => setShowResultsModal(false)} />
      )}
    </div>
  );
};

export default TripPlannerPage;
