import UserMenu from './UserMenu';
import { Zap, Menu } from 'lucide-react';

const Navbar = ({ toggleSidebar }) => {
  return (
    <div className="sticky top-0 z-40 w-full">
      <header className="h-16 border-b border-white/[0.05] bg-black/45 flex items-center justify-between px-6 shadow-[0_12px_40px_rgba(0,0,0,0.6)] transition-all duration-300">
        <div className="flex items-center">
          <button 
            onClick={toggleSidebar}
            className="p-2 -ml-2 mr-4 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label="Toggle Menu"
          >
            <Menu size={24} />
          </button>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center hidden sm:flex">
            <Zap className="text-primary mr-1.5 fill-primary/20" size={20} />
            EV<span className="text-primary font-normal">-Assist</span>
          </h1>
        </div>
        <div className="hidden md:flex items-center text-xs text-gray-500 font-medium tracking-wide">
          System Status: <span className="text-green-400 ml-2 flex items-center"><span className="w-1.5 h-1.5 bg-green-400 rounded-full mr-1.5 animate-pulse"></span> Online</span>
        </div>
        <div className="flex items-center gap-4">
          <UserMenu />
        </div>
      </header>
    </div>
  );
};

export default Navbar;
