'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { ChefHat, ArrowRight, Loader } from 'lucide-react';
import { motion } from 'framer-motion';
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

export default function PortalLandingPage() {
  const params = useParams();
  const router = useRouter();
  const portalUrl = params.portal_url as string;

  const [restaurant, setRestaurant] = useState<RestaurantConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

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

        // Store portal URL for use in child routes
        sessionStorage.setItem('customer_portal_url', portalUrl);
      } catch (err) {
        setError('Restaurant not found. Please check the URL.');
        toast.error('Restaurant not found');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRestaurantConfig();
  }, [portalUrl]);

  const handleContinue = () => {
    router.push(`/${portalUrl}/auth`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-500 font-medium italic">Loading your favorite restaurant...</p>
        </div>
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-black dark:via-gray-950 dark:to-black flex items-center justify-center p-4">
        <Card className="border-0 shadow-2xl rounded-3xl max-w-md w-full">
          <CardContent className="p-8 text-center">
            <ChefHat className="w-12 h-12 text-red-500 mx-auto mb-4 opacity-50" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Restaurant Not Found
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
              {error || 'This restaurant portal does not exist.'}
            </p>
            <Button
              onClick={() => router.push('/')}
              className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl shadow-lg shadow-primary/20 transition-all active:scale-95"
            >
              Go Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-black dark:via-gray-950 dark:to-black flex items-center justify-center p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-50%] right-[-20%] w-[500px] h-[500px] bg-gradient-to-br from-primary/10 to-orange-200/5 dark:from-primary/10 dark:to-orange-900/5 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-[-50%] left-[-20%] w-[500px] h-[500px] bg-gradient-to-tr from-amber-200/10 to-primary/5 dark:from-amber-900/10 dark:to-primary/5 rounded-full blur-3xl opacity-50" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md"
      >
        <Card className="premium-card overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.06)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
          {/* Header with gradient */}
          <div className="bg-gradient-to-br from-primary via-orange-500 to-amber-400 px-6 py-10 text-center">
            {restaurant.logo_url ? (
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="mb-4 inline-block bg-white/20 backdrop-blur-xl p-4 rounded-2xl border border-white/30"
              >
                <Image
                  src={restaurant.logo_url.startsWith('/static/') ? `${BASE_URL}${restaurant.logo_url}` : restaurant.logo_url}
                  alt={restaurant.name}
                  width={60}
                  height={60}
                  className="w-15 h-15 object-contain"
                />
              </motion.div>
            ) : (
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="mb-4 inline-block bg-white/20 backdrop-blur-xl p-4 rounded-2xl border border-white/30"
              >
                <ChefHat className="w-8 h-8 text-white" />
              </motion.div>
            )}
            <h1 className="text-3xl font-black text-white mb-2 tracking-tight">{restaurant.name}</h1>
            <p className="text-white/80 text-[12px] font-black uppercase tracking-widest">Order Your Favorite Meals Online</p>
          </div>

          <CardContent className="pt-8">
            <div className="space-y-6">
              {/* Restaurant Info */}
              {(restaurant.address || restaurant.phone) && (
                <div className="space-y-2">
                  {restaurant.address && (
                    <div className="text-sm">
                      <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1">
                        ADDRESS
                      </p>
                      <p className="text-gray-700 dark:text-gray-300">{restaurant.address}</p>
                    </div>
                  )}
                  {restaurant.phone && (
                    <div className="text-sm">
                      <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1">
                        PHONE
                      </p>
                      <a
                        href={`tel:${restaurant.phone}`}
                        className="text-primary font-bold hover:underline"
                      >
                        {restaurant.phone}
                      </a>
                    </div>
                  )}
                </div>
              )}

              <Button
                onClick={handleContinue}
                className="w-full h-16 bg-primary hover:bg-primary/90 text-white font-black text-lg rounded-[24px] shadow-xl shadow-primary/20 flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
              >
                Start Ordering
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>

            {/* Info Section */}
            <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                How it works
              </h3>
              <div className="space-y-3">
                {[
                  { num: '1', title: 'Sign In', desc: 'Create account or login' },
                  { num: '2', title: 'Browse Menu', desc: 'Select your favorite dishes' },
                  { num: '3', title: 'Place Order', desc: 'Dine-in, delivery, or pickup' },
                  { num: '4', title: 'Track Status', desc: 'Real-time order updates' },
                ].map((step) => (
                  <div key={step.num} className="flex gap-4 items-center">
                    <div className="flex-shrink-0 w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center text-sm font-black border border-primary/20 shadow-sm">
                      {step.num}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">
                        {step.title}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <p className="text-center text-xs text-gray-500 dark:text-gray-500 mt-8">
              Your data is secure and encrypted. © 2026 {restaurant.name}
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
