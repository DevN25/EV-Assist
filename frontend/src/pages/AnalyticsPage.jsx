import React, { useEffect } from 'react';
import { useAnalyticsStore } from '../stores/useAnalyticsStore';

import SectionHeader from '../components/common/SectionHeader';
import MetricCard from '../components/analytics/MetricCard';
import BatteryGauge from '../components/analytics/BatteryGauge';
import ProgressRing from '../components/analytics/ProgressRing';
import Card from '../components/common/Card';

import { BarChart3, Route, Zap, TrendingUp, DollarSign } from 'lucide-react';

const AnalyticsPage = () => {
  const { dashboardMetrics, fetchDashboard, isLoading } = useAnalyticsStore();

  useEffect(() => {
    fetchDashboard('30d');
  }, [fetchDashboard]);

  const metrics = dashboardMetrics || {
    total_distance_km: 1240,
    cost_saved_vs_gas: 125,
    avg_efficiency_wh_km: 155,
    total_trips: 8,
    fleet_health: 98,
    avg_battery_degradation: 2.1
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-10 mt-6">
        <h1 className="text-4xl font-black text-white mb-2 tracking-tighter flex items-center">
          <BarChart3 className="text-primary mr-3" size={32} />
          Telemetry & Analytics
        </h1>
        <p className="text-gray-400 text-sm font-medium tracking-wide">
          Historical data, efficiency metrics, and cost savings analysis.
        </p>
      </div>

      <SectionHeader title="30-Day Performance" subtitle="Aggregated fleet metrics" />
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <MetricCard 
          title="Total Distance" 
          value={metrics.total_distance_km.toLocaleString()} 
          unit="km"
          trend={12} 
          icon={Route} 
        />
        <MetricCard 
          title="Cost Saved vs Gas" 
          value={`$${metrics.cost_saved_vs_gas}`} 
          trend={-5} 
          icon={DollarSign} 
        />
        <MetricCard 
          title="Avg Efficiency" 
          value={metrics.avg_efficiency_wh_km} 
          unit="Wh/km"
          trend={-2} 
          icon={TrendingUp} 
        />
        <MetricCard 
          title="Total Trips" 
          value={metrics.total_trips} 
          trend={8} 
          icon={Zap} 
        />
      </div>

      <SectionHeader title="System Health" subtitle="Hardware and algorithmic scoring" />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
        <Card className="p-8 flex flex-col items-center justify-center">
          <h3 className="text-white font-bold mb-8">Fleet RRS Score</h3>
          <div className="relative group overflow-hidden w-full max-w-[300px] flex justify-center">
            <ProgressRing label="System Health" value={metrics.fleet_health} />
          </div>
          <p className="text-sm text-gray-400 mt-8 text-center max-w-sm">
            Reliability and Routing Success (RRS) score across all historical trips. A score above 90 indicates highly accurate charging predictions.
          </p>
        </Card>

        <Card className="p-8 flex flex-col items-center justify-center">
          <h3 className="text-white font-bold mb-8">Avg Fleet Battery Health</h3>
          <div className="relative group overflow-hidden w-full max-w-[300px] flex justify-center">
            <BatteryGauge percentage={100 - metrics.avg_battery_degradation} />
          </div>
          <p className="text-sm text-gray-400 mt-8 text-center max-w-sm">
            Estimated battery degradation based on charging patterns. Maintaining a charge between 20% and 80% improves longevity.
          </p>
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsPage;
