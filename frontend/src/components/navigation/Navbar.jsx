import UserMenu from './UserMenu';
import { Zap } from 'lucide-react';

const Navbar = () => {
  return (
    <div className="sticky top-0 z-40 w-full">
      <header className="h-16 border-b border-white/[0.05] bg-black/45 flex items-center justify-between px-6 shadow-[0_12px_40px_rgba(0,0,0,0.6)] transition-all duration-300">
        <div className="flex md:hidden items-center">
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center">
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
