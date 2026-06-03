import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Map, Car, User } from 'lucide-react';

const MobileBottomNav = () => {
  const links = [
    { name: 'Home', path: '/dashboard', icon: <LayoutDashboard size={22} strokeWidth={1.5} /> },
    { name: 'Plan', path: '/trips/plan', icon: <Map size={22} strokeWidth={1.5} /> },
    { name: 'Cars', path: '/vehicles', icon: <Car size={22} strokeWidth={1.5} /> },
    { name: 'Profile', path: '/profile', icon: <User size={22} strokeWidth={1.5} /> }
  ];

  return (
    <nav className="md:hidden fixed bottom-0 w-full bg-[#0A0A0A]/90 backdrop-blur-2xl border-t border-gray-800 z-50 pb-safe">
      <div className="flex justify-around items-center h-16 px-2">
        {links.map((link) => (
          <NavLink
            key={link.name}
            to={link.path}
            className={({ isActive }) => 
              `flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-300 ${
                isActive ? 'text-primary scale-105' : 'text-gray-500 hover:text-gray-300'
              }`
            }
          >
            <div>{link.icon}</div>
            <span className="text-[10px] font-medium tracking-wide">{link.name}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
