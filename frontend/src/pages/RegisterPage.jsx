import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/useAuthStore';
import { useUIStore } from '../stores/useUIStore';
import Card from '../components/common/Card';
import Input from '../components/forms/Input';
import Button from '../components/common/Button';
import { Zap, Mail, Lock, User, ArrowRight } from 'lucide-react';

const RegisterPage = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { register, isLoading } = useAuthStore();
  const { showToast } = useUIStore();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await register({ full_name: fullName, email, password });
      showToast('Registration successful! Welcome to EV-Assist.', 'success');
      navigate('/dashboard');
    } catch (err) {
      const errorMsg = err?.message || err || 'Failed to register';
      showToast(errorMsg, 'error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-3">
            <div className="h-12 w-12 rounded-xl bg-[#0A0A0A] border border-primary/30 flex items-center justify-center shadow-[inset_0_0_12px_rgba(59,130,246,0.3),0_0_20px_rgba(59,130,246,0.4)]">
              <Zap className="text-primary fill-primary/20" size={24} />
            </div>
            <span className="text-3xl font-black text-white tracking-tighter">EV<span className="text-primary">ASSIST</span></span>
          </div>
        </div>
        
        <Card className="p-8 backdrop-blur-xl">
          <h2 className="text-2xl font-bold text-white mb-2">Create Account</h2>
          <p className="text-gray-400 text-sm mb-8">Join the next generation of EV travel planning.</p>
          
          <form onSubmit={handleRegister} className="space-y-5">
            <Input 
              label="Full Name" 
              type="text" 
              placeholder="Jane Doe" 
              icon={User} 
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input 
              label="Email Address" 
              type="email" 
              placeholder="pilot@ev-assist.app" 
              icon={Mail} 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input 
              label="Password" 
              type="password" 
              placeholder="••••••••" 
              icon={Lock} 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            
            <div className="pt-2">
              <Button type="submit" className="w-full justify-center group" disabled={isLoading}>
                {isLoading ? 'Creating account...' : 'Create Account'} 
                {!isLoading && <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />}
              </Button>
            </div>
          </form>
          
          <div className="mt-8 pt-6 border-t border-white/[0.05] text-center">
            <p className="text-sm text-gray-400">
              Already have an account? <Link to="/login" className="text-primary hover:text-white transition-colors">Sign in here</Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;
