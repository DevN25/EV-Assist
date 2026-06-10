import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { BackgroundLayer } from '../components/common/BackgroundLayer';
import Sidebar from '../components/navigation/Sidebar';
import Navbar from '../components/navigation/Navbar';
import MobileBottomNav from '../components/navigation/MobileBottomNav';
import PageContainer from '../components/common/PageContainer';

const MainLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-transparent">
      <BackgroundLayer />
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <div className="flex-1 flex flex-col relative z-10 w-full">
        <main className="flex-1 overflow-y-auto pb-24 md:pb-0 no-scrollbar relative">
          <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />
          <PageContainer>
            <Outlet />
          </PageContainer>
        </main>
        <MobileBottomNav />
      </div>
    </div>
  );
};

export default MainLayout;
