import { useState, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../stores/useAuthStore';
import { User, LogOut, Settings } from 'lucide-react';

const UserMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const timeoutRef = useRef(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  return (
    <div 
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 p-1.5 rounded-full hover:bg-white/5 transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none group"
      >
        <div className="h-8 w-8 rounded-full bg-[#0A0A0A] border border-primary/30 flex items-center justify-center text-primary font-bold text-sm shadow-[inset_0_0_8px_rgba(59,130,246,0.2),0_0_10px_rgba(59,130,246,0.2)] group-hover:shadow-[inset_0_0_12px_rgba(59,130,246,0.4),0_0_15px_rgba(59,130,246,0.4)] group-hover:border-primary/60 transition-all duration-300">
          {user?.full_name?.charAt(0) || 'U'}
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-[100%] pt-2 w-56 z-50 transform origin-top-right transition-all group/dropdown">
          
          {/* Border Beam Wrapper: We use an absolute inner layer for glass so the layout size never changes */}
          <div className="relative rounded-2xl overflow-hidden shadow-2xl">
            
            {/* ISOLATED BEAM WRAPPER: Traps overflow-hidden strictly to prevent scrollbars without breaking the mask */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {/* MASK LAYER: Strictly creates the 2px cutout. MUST have rounded-2xl so the mask curves smoothly! */}
              <div className="absolute inset-0 rounded-2xl"
                   style={{
                     padding: '2px',
                     WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                     WebkitMaskComposite: 'xor',
                     maskComposite: 'exclude'
                   }}
              >
                <div className="absolute inset-[-100%] animate-[spin_6s_linear_infinite] opacity-0 group-hover/dropdown:opacity-100 transition-opacity duration-500 pointer-events-none" 
                     style={{ background: 'conic-gradient(from 0deg, transparent 270deg, rgba(59,130,246,1) 360deg)' }}>
                </div>
              </div>
            </div>
            
            {/* Inner Frosted Glass Core (Inset 2px to reveal the beam around the edge) */}
            <div className="absolute inset-[2px] bg-black/45 backdrop-blur-md rounded-[14px] z-10 pointer-events-none border border-white/[0.08]"></div>
            
            {/* Actual Content */}
            <div className="relative z-20 w-full h-full py-2">
              <div className="px-4 py-3 border-b border-gray-800/50 mb-1">
                <p className="text-sm font-semibold text-white truncate">{user?.full_name || 'Premium User'}</p>
                <p className="text-xs text-gray-500 truncate mt-0.5">{user?.email || 'user@ev-assist.app'}</p>
              </div>
              <NavLink 
                to="/profile" 
                onClick={() => setIsOpen(false)}
                className="flex items-center px-4 py-2.5 text-sm text-gray-300 hover:bg-primary/5 hover:text-primary transition-colors group/nav"
              >
                <User size={16} className="mr-3 text-gray-500 group-hover/nav:text-primary transition-colors" /> Profile Details
              </NavLink>
              <NavLink 
                to="/profile/preferences" 
                onClick={() => setIsOpen(false)}
                className="flex items-center px-4 py-2.5 text-sm text-gray-300 hover:bg-primary/5 hover:text-primary transition-colors group/nav"
              >
                <Settings size={16} className="mr-3 text-gray-500 group-hover/nav:text-primary transition-colors" /> Route Preferences
              </NavLink>
              <button 
                onClick={() => { setIsOpen(false); logout(); }}
                className="flex w-full items-center text-left px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors mt-2 border-t border-gray-800/50"
              >
                <LogOut size={16} className="mr-3" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
