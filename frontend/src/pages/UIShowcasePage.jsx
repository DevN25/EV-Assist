import React from 'react';
import Navbar from '../components/navigation/Navbar';
import Sidebar from '../components/navigation/Sidebar';
import MobileBottomNav from '../components/navigation/MobileBottomNav';
import PageContainer from '../components/common/PageContainer';
import SectionHeader from '../components/common/SectionHeader';
import Button from '../components/common/Button';
import VehicleCard from '../components/cards/VehicleCard';
import TripCard from '../components/cards/TripCard';
import ChargerCard from '../components/cards/ChargerCard';
import TourismCard from '../components/cards/TourismCard';
import MetricCard from '../components/analytics/MetricCard';
import BatteryGauge from '../components/analytics/BatteryGauge';
import ProgressRing from '../components/analytics/ProgressRing';
import RouteMap from '../components/map/RouteMap';
import { SkeletonCard } from '../components/feedback/SkeletonCard';
import { useUIStore } from '../stores/useUIStore';
import { BackgroundLayer } from '../components/common/BackgroundLayer';
import { Plus, Zap, Route, MapPin, Gauge } from 'lucide-react';

const UIShowcasePage = () => {
  const { showToast, openModal } = useUIStore();

  const mockVehicle = { make: 'Tesla', model: 'Model 3 Long Range', year: 2023, effective_battery_capacity_kwh: 82, estimated_real_world_range_km: 576, connector_types: ['Tesla', 'CCS2'], max_dc_charge_kw: 250 };
  const mockTrip = { origin: 'San Francisco, CA', destination: 'Los Angeles, CA', total_distance_km: 615, status: 'ACTIVE', estimated_cost: 35.50, rrs_score: 98, charging_stops: [{}, {}] };
  const mockCharger = { name: 'Supercharger Kettleman City', operator: 'Tesla Network', max_power_kw: 250, connection_type: 'CCS2', distance_km: 12.5 };
  const mockPOI = { name: 'Yosemite Valley View', category: 'Scenic Detour', rating: '4.9', distance_m: 8500 };

  return (
    <div className="flex h-screen overflow-hidden bg-transparent">
      <BackgroundLayer />
      <Sidebar />
      <div className="flex-1 flex flex-col md:ml-64 relative z-10">
        <main className="flex-1 overflow-y-auto pb-24 md:pb-0 scroll-smooth no-scrollbar relative">
          <Navbar />
          <PageContainer>
            
            <div className="mb-16 mt-10">
              <span className="text-primary font-bold tracking-widest uppercase text-[10px] mb-3 block flex items-center">
                <Zap size={12} className="mr-2" /> Phase 3D.6 Visual Architecture
              </span>
              <h1 className="text-5xl font-black text-white mb-4 tracking-tighter">Premium UI System</h1>
              <p className="text-gray-400 text-sm font-medium tracking-wide max-w-2xl leading-relaxed">
                The complete visual foundation of EV-Assist. Designed to feel like a high-end automotive instrument cluster combined with a modern travel planner. Clean, dark, and highly responsive.
              </p>
            </div>

            <SectionHeader 
              title="Active Fleet" 
              subtitle="Your registered electric vehicles"
              action={<Button className="text-xs py-2 px-4 shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)]"><Plus size={14} className="mr-1.5 inline" /> Add Vehicle</Button>} 
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-20">
              <VehicleCard vehicle={mockVehicle} onSelect={() => showToast('Vehicle Selected!', 'success')} />
              <SkeletonCard type="vehicle" />
            </div>

            <SectionHeader title="Intelligent Routing" subtitle="Real-time trip analysis and RRS scoring" />
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-20">
              <TripCard trip={mockTrip} />
              <RouteMap />
            </div>

            <SectionHeader title="Ecosystem Recommendations" subtitle="Context-aware charging and tourism waypoints" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
              <ChargerCard charger={mockCharger} />
              <TourismCard poi={mockPOI} />
              <SkeletonCard type="generic" />
            </div>

            <SectionHeader title="Telemetry & Analytics" subtitle="Fleet-wide battery and cost analysis" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
              <MetricCard title="Total Distance" value="1,240" trend={12} icon={Route} />
              <MetricCard title="Cost Saved vs Gas" value="$125" trend={-5} icon={Zap} />
              <div className="flex justify-center border border-gray-800/80 rounded-xl bg-[#0A0A0A] p-6 shadow-2xl relative group overflow-hidden">
                 <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                 <BatteryGauge percentage={45} />
              </div>
              <div className="flex justify-center border border-gray-800/80 rounded-xl bg-[#0A0A0A] p-6 shadow-2xl relative group overflow-hidden">
                 <div className="absolute inset-0 bg-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                 <ProgressRing label="RRS Score" value={98} />
              </div>
            </div>

          </PageContainer>
        </main>
        <MobileBottomNav />
      </div>
    </div>
  );
};

export default UIShowcasePage;
