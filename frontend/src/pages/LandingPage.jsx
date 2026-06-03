import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import { Zap, Navigation, BarChart3, Shield } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-1000">
      
      <div className="mb-8 relative">
        <div className="absolute inset-0 bg-primary/20 blur-[50px] rounded-full animate-pulse-slow"></div>
        <div className="h-24 w-24 rounded-3xl bg-[#0A0A0A] border border-primary/30 flex items-center justify-center shadow-[inset_0_0_20px_rgba(59,130,246,0.3),0_0_40px_rgba(59,130,246,0.4)] relative z-10 mx-auto">
          <Zap className="text-primary fill-primary/20" size={48} />
        </div>
      </div>
      
      <h1 className="text-6xl md:text-7xl font-black text-white tracking-tighter mb-6">
        EV<span className="text-primary">ASSIST</span>
      </h1>
      
      <p className="text-xl md:text-2xl text-gray-400 font-medium tracking-wide max-w-2xl leading-relaxed mb-12">
        The ultimate travel planner and telemetry dashboard for electric vehicles.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 mb-20">
        <Button 
          onClick={() => navigate('/register')} 
          className="px-10 py-4 text-lg shadow-[0_0_30px_rgba(59,130,246,0.4)] hover:shadow-[0_0_50px_rgba(59,130,246,0.6)] group"
        >
          Initialize System
          <Zap size={20} className="ml-2 group-hover:fill-current transition-all" />
        </Button>
        <Button 
          onClick={() => navigate('/login')} 
          variant="outline" 
          className="px-10 py-4 text-lg"
        >
          Pilot Login
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full">
        <div className="p-6 border border-white/[0.05] rounded-2xl bg-black/20 backdrop-blur-sm">
          <Navigation className="text-primary mb-4" size={28} />
          <h3 className="text-white font-bold mb-2">Intelligent Routing</h3>
          <p className="text-sm text-gray-400">Context-aware charging waypoints based on your exact vehicle model and battery degradation.</p>
        </div>
        <div className="p-6 border border-white/[0.05] rounded-2xl bg-black/20 backdrop-blur-sm">
          <BarChart3 className="text-secondary mb-4" size={28} />
          <h3 className="text-white font-bold mb-2">Fleet Telemetry</h3>
          <p className="text-sm text-gray-400">Track cost savings, efficiency trends, and hardware health over 30-day windows.</p>
        </div>
        <div className="p-6 border border-white/[0.05] rounded-2xl bg-black/20 backdrop-blur-sm">
          <Shield className="text-accent mb-4" size={28} />
          <h3 className="text-white font-bold mb-2">Smart Preferences</h3>
          <p className="text-sm text-gray-400">Set dietary restrictions, budget levels, and route behaviors globally via Smart Memory.</p>
        </div>
      </div>

    </div>
  );
};

export default LandingPage;
