import React from 'react';
import { Outlet } from 'react-router-dom';
import { BackgroundLayer } from '../components/common/BackgroundLayer';
import PageContainer from '../components/common/PageContainer';

const AuthLayout = () => {
  return (
    <div className="flex h-screen overflow-hidden bg-transparent">
      <BackgroundLayer />
      <div className="flex-1 flex flex-col relative z-10">
        <main className="flex-1 overflow-y-auto scroll-smooth no-scrollbar relative">
          <PageContainer>
            <Outlet />
          </PageContainer>
        </main>
      </div>
    </div>
  );
};

export default AuthLayout;
