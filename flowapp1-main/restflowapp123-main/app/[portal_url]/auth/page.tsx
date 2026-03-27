'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChefHat,
  Mail,
  Lock,
  Phone,
  User,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  ArrowLeft
} from 'lucide-react';
import { toast } from 'sonner';
import Image from 'next/image';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface RestaurantConfig {
  restaurant_id: string;
  name: string;
  logo_url?: string;
  customer_portal_url: string;
  address?: string;
  phone?: string;
  email?: string;
}

export default function PortalAuthPage() {
  const router = useRouter();
  const params = useParams();
  const portalUrl = params.portal_url as string;

  const [restaurant, setRestaurant] = useState<RestaurantConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerPhone, setRegisterPhone] = useState('');

  useEffect(() => {
    const fetchRestaurantConfig = async () => {
      try {
        const res = await fetch(
          `${BASE_URL}/api/restaurants/portal/${portalUrl}`
        );

        if (!res.ok) {
          throw new Error('Restaurant not found');
        }

        const data = await res.json();
        setRestaurant(data);
      } catch (err) {
        if (isMounted) {
          toast.error('Restaurant not found');
          router.replace('/');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchRestaurantConfig();
  }, [portalUrl, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(
        `${BASE_URL}/api/auth/portal/${portalUrl}/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: loginEmail,
            password: loginPassword,
          }),
        }
      );

      if (!res.ok) {
        const error = await res.json();
        const errorMsg = Array.isArray(error.detail)
          ? error.detail.map((e: any) => `${e.loc?.join('.') || 'Error'}: ${e.msg}`).join(', ')
          : (error.detail || 'Login failed');
        toast.error(errorMsg);
        return;
      }

      const data = await res.json();
      localStorage.setItem('customer_auth', JSON.stringify(data));
      localStorage.setItem('customer_portal_url', portalUrl);
      localStorage.setItem('customer_restaurant_id', data.restaurant_id);
      toast.success('Welcome!');
      router.replace(`/${portalUrl}/customer`);
    } catch (err) {
      toast.error('Failed to login. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerName || !registerEmail || !registerPassword) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(
        `${BASE_URL}/api/auth/portal/${portalUrl}/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: registerName,
            email: registerEmail,
            password: registerPassword,
            phone: registerPhone || undefined,
          }),
        }
      );

      if (!res.ok) {
        const error = await res.json();
        const errorMsg = Array.isArray(error.detail)
          ? error.detail.map((e: any) => `${e.loc?.join('.') || 'Error'}: ${e.msg}`).join(', ')
          : (error.detail || 'Registration failed');
        toast.error(errorMsg);
        return;
      }

      const data = await res.json();
      localStorage.setItem('customer_auth', JSON.stringify(data));
      localStorage.setItem('customer_portal_url', portalUrl);
      localStorage.setItem('customer_restaurant_id', data.restaurant_id);
      toast.success('Account created successfully!');
      router.replace(`/${portalUrl}/customer`);
    } catch (err) {
      toast.error('Failed to register. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium italic">Loading...</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return null;
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-start overflow-x-hidden pb-12">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] animate-pulse-glow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-orange-400/10 rounded-full blur-[120px] animate-pulse-glow" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header Splash Area */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-full h-52 bg-gradient-to-br from-primary via-orange-500 to-amber-500 relative flex items-end justify-center pb-12 overflow-hidden"
      >
        <div className="absolute inset-0 opacity-20">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 100 C 20 80, 50 120, 100 80 L 100 0 L 0 0 Z" fill="white" />
          </svg>
        </div>

        <motion.div
          initial={{ scale: 0.8, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: "spring", damping: 15 }}
          className="relative z-10 flex flex-col items-center"
        >
          <div className="bg-white p-3.5 rounded-[22px] shadow-2xl shadow-black/10 mb-3 animate-float transition-transform hover:scale-105">
            {restaurant.logo_url ? (
              <Image
                src={restaurant.logo_url.startsWith('/static/') ? `${BASE_URL}${restaurant.logo_url}` : restaurant.logo_url}
                alt={restaurant.name}
                width={40}
                height={40}
                className="w-10 h-10 object-contain"
              />
            ) : (
              <ChefHat className="w-8 h-8 text-primary" />
            )}
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight drop-shadow-sm">
            {restaurant.name}
          </h1>
        </motion.div>

        {/* Waves bottom decoration */}
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-background rounded-t-[32px]" />
      </motion.div>

      <div className="w-full max-w-[420px] px-6 -mt-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-8"
        >
          <h2 className="text-2xl font-bold text-foreground">
            {activeTab === 'login' ? 'Welcome Back!' : 'Create Account'}
          </h2>
          <p className="text-muted-foreground text-sm mt-1.5 px-4 font-medium">
            {activeTab === 'login'
              ? 'Taste the world again with your favorite dishes'
              : 'Join us and start your delicious journey today'}
          </p>
        </motion.div>

        {/* Auth Navigation - Modern Capsule Style */}
        <div className="bg-muted/50 p-1 rounded-2xl flex items-center mb-8 border border-white dark:border-white/5 backdrop-blur-sm shadow-inner">
          <button
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 relative ${activeTab === 'login' ? 'text-white font-black' : 'text-muted-foreground hover:text-foreground'
              }`}
          >
            {activeTab === 'login' && (
              <motion.div
                layoutId="activeTabBg"
                className="absolute inset-0 bg-primary rounded-xl shadow-[0_4px_15px_rgba(255,107,0,0.3)]"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span className="relative z-10">Sign In</span>
          </button>
          <button
            onClick={() => setActiveTab('register')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 relative ${activeTab === 'register' ? 'text-white font-black' : 'text-muted-foreground hover:text-foreground'
              }`}
          >
            {activeTab === 'register' && (
              <motion.div
                layoutId="activeTabBg"
                className="absolute inset-0 bg-primary rounded-xl shadow-[0_4px_15px_rgba(255,107,0,0.3)]"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span className="relative z-10">Register</span>
          </button>
        </div>

        {/* Forms Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: activeTab === 'login' ? -10 : 10, filter: 'blur(8px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: activeTab === 'login' ? 10 : -10, filter: 'blur(8px)' }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="space-y-5 pb-4"
          >
            {activeTab === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-foreground/80 ml-1">Email Address</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
                      <Mail className="w-5 h-5" />
                    </div>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      disabled={isSubmitting}
                      placeholder="Enter your email"
                      className="w-full h-14 pl-11 pr-4 rounded-[20px] bg-white dark:bg-black/20 border border-border focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all text-[15px] font-medium placeholder:text-muted-foreground/50 shadow-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <label className="text-[13px] font-bold text-foreground/80">Password</label>
                    <button type="button" className="text-xs font-bold text-primary hover:text-primary/80 transition-colors">
                      Forgot?
                    </button>
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
                      <Lock className="w-5 h-5" />
                    </div>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      disabled={isSubmitting}
                      placeholder="••••••••"
                      className="w-full h-14 pl-11 pr-4 rounded-[20px] bg-white dark:bg-black/20 border border-border focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all text-[15px] font-medium placeholder:text-muted-foreground/50 shadow-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-14 mt-4 bg-primary text-white font-bold rounded-[22px] flex items-center justify-center gap-2 transition-all active:scale-[0.97] disabled:opacity-70 shadow-[0_10px_25px_-5px_rgba(255,107,0,0.4)] hover:shadow-[0_15px_30px_-5px_rgba(255,107,0,0.5)] group h-14"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-foreground/80 ml-1">Full Name</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
                      <User className="w-5 h-5" />
                    </div>
                    <input
                      type="text"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      disabled={isSubmitting}
                      placeholder="How should we call you?"
                      className="w-full h-14 pl-11 pr-4 rounded-[20px] bg-white dark:bg-black/20 border border-border focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all text-[15px] font-medium placeholder:text-muted-foreground/50 shadow-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-foreground/80 ml-1">Email Address</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
                      <Mail className="w-5 h-5" />
                    </div>
                    <input
                      type="email"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      disabled={isSubmitting}
                      placeholder="you@example.com"
                      className="w-full h-14 pl-11 pr-4 rounded-[20px] bg-white dark:bg-black/20 border border-border focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all text-[15px] font-medium placeholder:text-muted-foreground/50 shadow-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-foreground/80 ml-1">Phone Number</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
                      <Phone className="w-5 h-5" />
                    </div>
                    <input
                      type="tel"
                      value={registerPhone}
                      onChange={(e) => setRegisterPhone(e.target.value)}
                      disabled={isSubmitting}
                      placeholder="+(971) --- ----"
                      className="w-full h-14 pl-11 pr-4 rounded-[20px] bg-white dark:bg-black/20 border border-border focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all text-[15px] font-medium placeholder:text-muted-foreground/50 shadow-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-foreground/80 ml-1">Password</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
                      <Lock className="w-5 h-5" />
                    </div>
                    <input
                      type="password"
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      disabled={isSubmitting}
                      placeholder="Minimum 8 characters"
                      className="w-full h-14 pl-11 pr-4 rounded-[20px] bg-white dark:bg-black/20 border border-border focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all text-[15px] font-medium placeholder:text-muted-foreground/50 shadow-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-14 mt-4 bg-primary text-white font-bold rounded-[22px] flex items-center justify-center gap-2 transition-all active:scale-[0.97] disabled:opacity-70 shadow-[0_10px_25px_-5px_rgba(255,107,0,0.4)] hover:shadow-[0_15px_30px_-5px_rgba(255,107,0,0.5)] group h-14"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Create Account
                      <Sparkles className="w-5 h-5 transition-transform group-hover:rotate-12" />
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer Info */}
        <div className="flex flex-col items-center gap-4 mt-auto py-4">
          <div className="flex items-center gap-6 opacity-60">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-green-500" />
              Secure
            </div>
            <div className="w-1 h-1 rounded-full bg-border" />
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Fast
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.back()}
            className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors mt-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  );
}
