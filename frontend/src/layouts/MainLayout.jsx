import React from 'react';
import { Outlet } from 'react-router-dom';
import { BackgroundLayer } from '../components/common/BackgroundLayer';
import Sidebar from '../components/navigation/Sidebar';
import Navbar from '../components/navigation/Navbar';
import MobileBottomNav from '../components/navigation/MobileBottomNav';
import PageContainer from '../components/common/PageContainer';

const MainLayout = () => {
  return (
    <div className="flex h-screen overflow-hidden bg-transparent">
      <BackgroundLayer />
      <Sidebar />
      <div className="flex-1 flex flex-col md:ml-64 relative z-10">
        <main className="flex-1 overflow-y-auto pb-24 md:pb-0 scroll-smooth no-scrollbar relative">
          <Navbar />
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
