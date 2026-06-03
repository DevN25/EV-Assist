import React, { useState, useEffect } from 'react';
import { usePreferenceStore } from '../stores/usePreferenceStore';
import { useUIStore } from '../stores/useUIStore';

import SectionHeader from '../components/common/SectionHeader';
import Card from '../components/common/Card';
import Select from '../components/forms/Select';
import Button from '../components/common/Button';

import { Settings2, Save, Utensils, Hotel, Route } from 'lucide-react';

const PreferencesPage = () => {
  const { preferences, updatePreferences, isLoading } = usePreferenceStore();
  const { showToast } = useUIStore();

  const [routePref, setRoutePref] = useState('BALANCED');
  const [dietary, setDietary] = useState('NONE');
  const [budget, setBudget] = useState('MODERATE');

  useEffect(() => {
    if (preferences) {
      setRoutePref(preferences.route_preference || 'BALANCED');
      setDietary(preferences.dining?.dietary_restrictions?.[0] || 'NONE');
      setBudget(preferences.dining?.budget_level || 'MODERATE');
    }
  }, [preferences]);

  const handleSave = async () => {
    try {
      await updatePreferences({
        route_preference: routePref,
        dining: {
          dietary_restrictions: dietary !== 'NONE' ? [dietary] : [],
          budget_level: budget,
          family_friendly_required: preferences?.dining?.family_friendly_required || false
        }
      });
      showToast('Smart Preference Memory updated!', 'success');
    } catch (err) {
      showToast('Failed to update preferences.', 'error');
    }
  };

  const routeOptions = [
    { value: 'BALANCED', label: 'Balanced (Recommended)' },
    { value: 'FASTEST', label: 'Fastest Route' },
    { value: 'SCENIC', label: 'Scenic Route' },
    { value: 'CHEAPEST', label: 'Cheapest Charging' }
  ];

  const dietaryOptions = [
    { value: 'NONE', label: 'No Restrictions' },
    { value: 'VEGETARIAN', label: 'Vegetarian' },
    { value: 'VEGAN', label: 'Vegan' },
    { value: 'HALAL', label: 'Halal' },
    { value: 'GLUTEN_FREE', label: 'Gluten Free' }
  ];

  const budgetOptions = [
    { value: 'BUDGET', label: 'Budget ($)' },
    { value: 'MODERATE', label: 'Moderate ($$)' },
    { value: 'PREMIUM', label: 'Premium ($$$)' }
  ];

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-10 mt-6 flex flex-col md:flex-row md:items-end justify-between">
        <div>
          <h1 className="text-4xl font-black text-white mb-2 tracking-tighter flex items-center">
            <Settings2 className="text-primary mr-3" size={32} />
            Smart Preference Memory
          </h1>
          <p className="text-gray-400 text-sm font-medium tracking-wide">
            These settings will automatically apply to all future trip generations.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
        
        <div className="space-y-8">
          <SectionHeader title="Routing Defaults" subtitle="Default AI optimization targets" />
          <Card className="p-6 md:p-8">
            <div className="space-y-6">
              <Select 
                label="Default Route Optimization" 
                icon={Route} 
                options={routeOptions}
                value={routePref}
                onChange={(e) => setRoutePref(e.target.value)}
              />
              <p className="text-xs text-gray-400">
                You can always override this on a per-trip basis in the Trip Planner.
              </p>
            </div>
          </Card>
        </div>

        <div className="space-y-8">
          <SectionHeader title="Ecosystem Preferences" subtitle="Dining and Tourism filters" />
          <Card className="p-6 md:p-8">
            <div className="space-y-6">
              <Select 
                label="Dietary Restrictions" 
                icon={Utensils} 
                options={dietaryOptions}
                value={dietary}
                onChange={(e) => setDietary(e.target.value)}
              />
              <Select 
                label="Dining Budget Level" 
                icon={Hotel} 
                options={budgetOptions}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
            </div>
          </Card>
        </div>

      </div>

      <div className="flex justify-end pt-6 border-t border-white/[0.05]">
        <Button 
          onClick={handleSave} 
          disabled={isLoading}
          className="px-8 shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]"
        >
          <Save size={18} className="mr-2" />
          {isLoading ? 'Saving...' : 'Save Preferences'}
        </Button>
      </div>

    </div>
  );
};

export default PreferencesPage;
