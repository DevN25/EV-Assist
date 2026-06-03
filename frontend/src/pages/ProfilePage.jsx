import React from 'react';
import { useAuthStore } from '../stores/useAuthStore';

import SectionHeader from '../components/common/SectionHeader';
import Card from '../components/common/Card';
import Input from '../components/forms/Input';
import Button from '../components/common/Button';

import { User, Mail, Shield, Save } from 'lucide-react';

const ProfilePage = () => {
  const { user } = useAuthStore();

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-10 mt-6 flex flex-col md:flex-row md:items-end justify-between">
        <div>
          <h1 className="text-4xl font-black text-white mb-2 tracking-tighter flex items-center">
            <User className="text-primary mr-3" size={32} />
            Pilot Profile
          </h1>
          <p className="text-gray-400 text-sm font-medium tracking-wide">
            Manage your personal account details and security settings.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-20">
        <div className="lg:col-span-8">
          <SectionHeader title="Account Information" subtitle="Update your personal details" />
          <Card className="p-6 md:p-8">
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input 
                  label="Full Name" 
                  icon={User} 
                  defaultValue={user?.full_name || ''}
                />
                <Input 
                  label="Email Address" 
                  type="email" 
                  icon={Mail} 
                  defaultValue={user?.email || ''}
                  disabled
                />
              </div>

              <div className="pt-4 border-t border-white/[0.05] flex justify-end">
                <Button type="button" className="px-8 shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]">
                  <Save size={18} className="mr-2" />
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6 mt-14 lg:mt-0">
          <SectionHeader title="Security" subtitle="Password & Auth" />
          <Card className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Shield className="text-primary" size={20} />
              <h3 className="text-white font-bold tracking-tight">Account Security</h3>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-6">
              Ensure your account uses a strong password. Two-factor authentication is recommended for fleet managers.
            </p>
            <Button variant="outline" className="w-full justify-center text-xs py-2">
              Change Password
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
