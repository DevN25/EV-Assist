import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVehicleStore } from '../stores/useVehicleStore';
import { useUIStore } from '../stores/useUIStore';

import SectionHeader from '../components/common/SectionHeader';
import Button from '../components/common/Button';
import VehicleCard from '../components/cards/VehicleCard';
import EmptyState from '../components/feedback/EmptyState';
import Input from '../components/forms/Input';
import Select from '../components/forms/Select';
import SearchableSelect from '../components/forms/SearchableSelect';

import { Plus, Car, Navigation } from 'lucide-react';

const VehiclePage = () => {
  const navigate = useNavigate();
  const { vehicles, metadata, activeVehicleId, loadVehicles, loadMetadata, setDefaultVehicle, addVehicle, deleteVehicle, isLoading } = useVehicleStore();
  const { showToast } = useUIStore();
  
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    variant: '',
    year: new Date().getFullYear(),
    odometer_km: ''
  });

  useEffect(() => {
    loadVehicles();
    loadMetadata();
  }, [loadVehicles, loadMetadata]);

  const brands = metadata ? Object.keys(metadata) : [];
  const models = (metadata && formData.make && metadata[formData.make]) ? Object.keys(metadata[formData.make]) : [];
  const variants = (metadata && formData.make && formData.model && metadata[formData.make][formData.model]) 
    ? Object.keys(metadata[formData.make][formData.model]) : [];

  const handleSelectVehicle = async (id) => {
    try {
      await setDefaultVehicle(id);
      showToast('Primary vehicle updated.', 'success');
    } catch (e) {
      showToast('Failed to update primary vehicle.', 'error');
    }
  };

  const handleDeleteVehicle = async (id) => {
    try {
      await deleteVehicle(id);
      showToast('Vehicle deleted.', 'success');
    } catch (e) {
      showToast('Failed to delete vehicle.', 'error');
    }
  };

  const handleAddVehicle = async () => {
    try {
      await addVehicle(formData);
      showToast('Vehicle added to fleet.', 'success');
      setIsAdding(false);
    } catch (e) {
      showToast('Failed to add vehicle.', 'error');
    }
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
        <div className="mt-4 md:mt-0 flex items-center space-x-3">
          <Button 
            onClick={() => navigate('/trips/plan')} 
            className="text-xs py-2 px-4 shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)] flex items-center"
          >
            <Navigation size={14} className="mr-1.5 inline" /> Plan Trip
          </Button>
          <Button 
            variant="secondary"
            onClick={() => setIsAdding(true)} 
            className="text-xs py-2 px-4 flex items-center"
          >
            <Plus size={14} className="mr-1.5 inline" /> Add New Vehicle
          </Button>
        </div>
      </div>

      <SectionHeader title="Active Garage" subtitle="Select a vehicle to use for trip planning" />
      
      {isAdding && (
        <div className="mb-10 bg-background/50 border border-gray-800 rounded p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Add New Vehicle</h2>
            <div className="flex space-x-2 bg-gray-900 rounded p-1">
              <button 
                onClick={() => setFormData({...formData, is_custom: false})}
                className={`px-4 py-1.5 text-xs font-semibold rounded ${!formData.is_custom ? 'bg-primary text-white shadow' : 'text-gray-400 hover:text-white'}`}
              >
                Select Existing EV
              </button>
              <button 
                onClick={() => setFormData({...formData, is_custom: true})}
                className={`px-4 py-1.5 text-xs font-semibold rounded ${formData.is_custom ? 'bg-primary text-white shadow' : 'text-gray-400 hover:text-white'}`}
              >
                Add My Vehicle
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {!formData.is_custom ? (
              <>
                <SearchableSelect 
                  label="Brand" 
                  value={formData.make} 
                  onChange={(e) => setFormData({...formData, make: e.target.value, model: '', variant: ''})}
                  options={[{value: '', label: 'Select Brand'}, ...brands.map(b => ({value: b, label: b}))]}
                />
                <SearchableSelect 
                  label="Model" 
                  value={formData.model} 
                  onChange={(e) => setFormData({...formData, model: e.target.value, variant: ''})}
                  options={[{value: '', label: 'Select Model'}, ...models.map(m => ({value: m, label: m}))]}
                  disabled={!formData.make}
                />
                <SearchableSelect 
                  label="Variant" 
                  value={formData.variant} 
                  onChange={(e) => setFormData({...formData, variant: e.target.value})}
                  options={[{value: '', label: 'Select Variant'}, ...variants.map(v => ({value: v, label: v}))]}
                  disabled={!formData.model}
                />
              </>
            ) : (
              <>
                <div className="md:col-span-2 mb-2 p-3 bg-blue-900/20 border border-blue-800/50 rounded-lg text-sm text-blue-200">
                  <p>You can manually enter specifications for unsupported or newly launched EVs.</p>
                </div>
                <Input 
                  label="Brand" 
                  type="text" 
                  value={formData.make} 
                  onChange={(e) => setFormData({...formData, make: e.target.value})} 
                  placeholder="e.g. Aptera"
                />
                <Input 
                  label="Model" 
                  type="text" 
                  value={formData.model} 
                  onChange={(e) => setFormData({...formData, model: e.target.value})} 
                  placeholder="e.g. 3 Motors"
                />
                <Input 
                  label="Variant (Optional)" 
                  type="text" 
                  value={formData.variant} 
                  onChange={(e) => setFormData({...formData, variant: e.target.value})} 
                  placeholder="e.g. Launch Edition"
                />
                <Input 
                  label="Battery Capacity (kWh)" 
                  type="number" 
                  value={formData.battery_capacity_kwh || ''} 
                  onChange={(e) => setFormData({...formData, battery_capacity_kwh: e.target.value === '' ? '' : Number(e.target.value)})} 
                />
                <Input 
                  label="Certified Range (km)" 
                  type="number" 
                  value={formData.rated_range_km || ''} 
                  onChange={(e) => setFormData({...formData, rated_range_km: e.target.value === '' ? '' : Number(e.target.value)})} 
                />
                <Input 
                  label="AC Charging Speed (kW)" 
                  type="number" 
                  value={formData.max_ac_charge_kw || ''} 
                  onChange={(e) => setFormData({...formData, max_ac_charge_kw: e.target.value === '' ? '' : Number(e.target.value)})} 
                />
                <Input 
                  label="DC Fast Charging Speed (kW)" 
                  type="number" 
                  value={formData.max_dc_charge_kw || ''} 
                  onChange={(e) => setFormData({...formData, max_dc_charge_kw: e.target.value === '' ? '' : Number(e.target.value)})} 
                />
              </>
            )}

            <Input 
              label="Manufacturing Year" 
              type="number" 
              value={formData.year} 
              onChange={(e) => setFormData({...formData, year: e.target.value === '' ? '' : Number(e.target.value)})} 
            />
            <Input 
              label="Current Odometer (km)" 
              type="number" 
              placeholder="e.g. 12500"
              value={formData.odometer_km} 
              onChange={(e) => setFormData({...formData, odometer_km: e.target.value === '' ? '' : Number(e.target.value)})} 
            />
          </div>
          <div className="flex gap-4">
            <Button onClick={handleAddVehicle} isLoading={isLoading}>Save Vehicle</Button>
            <Button variant="secondary" onClick={() => setIsAdding(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {vehicles.length === 0 && !isLoading && !isAdding ? (
        <div className="mb-20">
          <EmptyState 
            title="Your Garage is Empty" 
            description="Add an electric vehicle to your fleet to unlock personalized routing, accurate battery degradation models, and cost estimates."
            action={<Button onClick={() => setIsAdding(true)}><Plus size={16} className="mr-2" /> Add Your First EV</Button>}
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
                onDelete={handleDeleteVehicle}
                onPlanTrip={() => {
                  handleSelectVehicle(vehicle._id);
                  navigate('/trips/plan');
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VehiclePage;
