import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Map, Car, MapPin, BarChart3, Settings, Zap, Route } from 'lucide-react';

const Sidebar = () => {
  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={18} strokeWidth={1.5} /> },
    { name: 'Plan Trip', path: '/trips/plan', icon: <Map size={18} strokeWidth={1.5} /> },
    { name: 'Active Route', path: '/trips/results', icon: <Route size={18} strokeWidth={1.5} /> },
    { name: 'My Vehicles', path: '/vehicles', icon: <Car size={18} strokeWidth={1.5} /> },
    { name: 'Tourism', path: '/tourism', icon: <MapPin size={18} strokeWidth={1.5} /> },
    { name: 'Analytics', path: '/analytics', icon: <BarChart3 size={18} strokeWidth={1.5} /> }
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 z-50 group border-r border-white/[0.05] shadow-[12px_0_40px_rgba(0,0,0,0.6)] overflow-hidden transition-transform duration-[400ms]">
      
      {/* The Inner Layer: Glassy 45% opacity (no blur so the pattern isn't destroyed) */}
      <div className="absolute inset-0 bg-black/45 z-10 pointer-events-none"></div>
      <div className="absolute inset-0 border-r border-white/[0.05] z-10 pointer-events-none"></div>

      {/* ISOLATED BEAM WRAPPER: Rendered ON TOP of the glass (z-[15]) so it traces all 4 sides without being blurred! */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-[15]">
        <div className="absolute inset-0 pointer-events-none"
             style={{
               padding: '2px',
               WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
               WebkitMaskComposite: 'xor',
               maskComposite: 'exclude'
             }}
        >
          {/* The Sharp Laser Border Beam */}
          <div className="absolute inset-[-100%] animate-[spin_12s_linear_infinite] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" 
               style={{ background: 'conic-gradient(from 0deg, transparent 270deg, rgba(59,130,246,1) 360deg)' }}>
          </div>
        </div>
      </div>

      {/* The Actual Content */}
      <div className="relative z-20 flex flex-col h-full w-full">
        <div className="p-8 pb-4">
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center">
            <Zap className="text-primary mr-2 fill-primary/20 shadow-[0_0_15px_rgba(59,130,246,0.2)] rounded-full" size={20} />
            EV<span className="font-normal text-gray-400 ml-0.5">Assist</span>
          </h1>
        </div>
        <nav className="flex-1 px-4 space-y-1 mt-6 relative">
          {links.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) => 
                `relative flex items-center px-4 py-3 rounded-xl transition-all duration-[250ms] ease-out group/item focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                  isActive ? 'text-white' : 'text-gray-500'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {/* Active Indicator & Glow */}
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent rounded-xl border-l-2 border-primary shadow-[inset_15px_0_30px_rgba(59,130,246,0.05)]"></div>
                  )}
                  
                  {/* Hover Background Layer */}
                  {!isActive && (
                    <div className="absolute inset-0 bg-white/0 group-hover/item:bg-primary/5 rounded-xl transition-colors duration-[250ms]"></div>
                  )}

                  <div className={`relative z-10 mr-4 transition-all duration-[250ms] ${
                    isActive 
                      ? 'text-primary drop-shadow-[0_0_10px_rgba(59,130,246,0.6)]' 
                      : 'group-hover/item:scale-105 group-hover/item:text-primary group-hover/item:drop-shadow-[0_0_8px_rgba(59,130,246,0.3)]'
                  }`}>
                    {link.icon}
                  </div>
                  <span className={`relative z-10 text-[13px] font-medium tracking-wide transition-all duration-[250ms] ${isActive ? '' : 'group-hover/item:translate-x-1 group-hover/item:text-primary'}`}>
                    {link.name}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 mb-4">
          <NavLink 
            to="/profile"
            className={({ isActive }) => `relative flex items-center px-4 py-3 rounded-xl transition-all duration-[250ms] ease-out group/item focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${isActive ? 'text-white' : 'text-gray-500'}`}
          >
            {({ isActive }) => (
               <>
                  {isActive && <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent rounded-xl border-l-2 border-primary"></div>}
                  {!isActive && <div className="absolute inset-0 bg-white/0 group-hover/item:bg-primary/5 rounded-xl transition-colors duration-[250ms]"></div>}
                  
                  <div className={`relative z-10 mr-4 transition-all duration-[250ms] ${isActive ? 'text-primary drop-shadow-[0_0_10px_rgba(59,130,246,0.6)]' : 'group-hover/item:scale-105 group-hover/item:text-primary group-hover/item:drop-shadow-[0_0_8px_rgba(59,130,246,0.3)]'}`}>
                    <Settings size={18} strokeWidth={1.5} />
                  </div>
                  <span className={`relative z-10 text-[13px] font-medium tracking-wide transition-all duration-[250ms] ${isActive ? '' : 'group-hover/item:translate-x-1 group-hover/item:text-primary'}`}>
                    Settings
                  </span>
               </>
            )}
          </NavLink>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
