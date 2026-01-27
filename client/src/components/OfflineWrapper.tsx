import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wifi, WifiOff, Download, X, RefreshCw, Gamepad2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface OfflineWrapperProps {
  children: React.ReactNode;
}

export default function OfflineWrapper({ children }: OfflineWrapperProps) {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [showOfflineBanner, setShowOfflineBanner] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showUpdateBanner, setShowUpdateBanner] = useState(false);
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);

  const registerServiceWorker = useCallback(async () => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }
    
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
        updateViaCache: 'none'
      });
      setSwRegistration(registration);

      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              setShowUpdateBanner(true);
            }
          });
        }
      });

      if (registration.waiting) {
        setShowUpdateBanner(true);
      }

      setInterval(() => {
        registration.update();
      }, 60000);

    } catch (err) {
      console.error('Service worker registration failed:', err);
    }
  }, []);

  useEffect(() => {
    registerServiceWorker();

    const handleOnline = () => {
      setIsOnline(true);
      setShowOfflineBanner(false);
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      setShowOfflineBanner(true);
    };

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      const dismissed = localStorage.getItem('installPromptDismissed');
      const dismissedTime = localStorage.getItem('installPromptDismissedTime');
      
      if (!dismissed || (dismissedTime && Date.now() - parseInt(dismissedTime) > 7 * 24 * 60 * 60 * 1000)) {
        setTimeout(() => setShowInstallPrompt(true), 5000);
      }
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowInstallPrompt(false);
      setDeferredPrompt(null);
      localStorage.removeItem('installPromptDismissed');
      localStorage.removeItem('installPromptDismissedTime');
    };

    if (typeof window !== 'undefined') {
      if (window.matchMedia('(display-mode: standalone)').matches || 
          (window.navigator as any).standalone === true) {
        setIsInstalled(true);
      }
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    let refreshing = false;
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [registerServiceWorker]);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    
    setShowInstallPrompt(false);
    setDeferredPrompt(null);
  };

  const dismissInstallPrompt = () => {
    setShowInstallPrompt(false);
    localStorage.setItem('installPromptDismissed', 'true');
    localStorage.setItem('installPromptDismissedTime', Date.now().toString());
  };

  const handleUpdate = () => {
    if (swRegistration?.waiting) {
      swRegistration.waiting.postMessage('skipWaiting');
    }
    setShowUpdateBanner(false);
  };

  return (
    <div className="relative min-h-screen">
      {children}

      <AnimatePresence>
        {showUpdateBanner && (
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-3 flex items-center justify-center gap-3 shadow-lg"
            data-testid="update-banner"
          >
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span className="font-medium">New version available!</span>
            <Button
              size="sm"
              onClick={handleUpdate}
              className="bg-white text-green-700 hover:bg-green-50"
              data-testid="button-update-app"
            >
              Update Now
            </Button>
            <button 
              onClick={() => setShowUpdateBanner(false)}
              className="ml-2 p-1 hover:bg-green-700 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showOfflineBanner && (
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-3 flex items-center justify-center gap-3 shadow-lg"
            data-testid="offline-banner"
          >
            <WifiOff className="w-5 h-5" />
            <span className="font-medium">You're offline - MzansiGames still works!</span>
            <button 
              onClick={() => setShowOfflineBanner(false)}
              className="ml-2 p-1 hover:bg-amber-600 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showInstallPrompt && !isInstalled && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-4 left-4 right-4 z-50 max-w-md mx-auto"
            data-testid="install-prompt"
          >
            <div className="bg-gradient-to-br from-pink-600 via-purple-600 to-indigo-600 rounded-2xl p-5 shadow-2xl border border-white/20 backdrop-blur">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-white/20 rounded-xl shrink-0">
                  <Gamepad2 className="w-10 h-10 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-white text-xl">Install MzansiGames</h3>
                  <p className="text-white/90 text-sm mt-1 leading-relaxed">
                    Add to your home screen for instant access - play all 8 games offline anytime, anywhere!
                  </p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    <Button
                      onClick={handleInstall}
                      className="bg-white text-purple-700 hover:bg-purple-50 font-semibold"
                      data-testid="button-install-app"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Install Free
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={dismissInstallPrompt}
                      className="text-white/80 hover:text-white hover:bg-white/20"
                      data-testid="button-dismiss-install"
                    >
                      Maybe Later
                    </Button>
                  </div>
                </div>
                <button 
                  onClick={dismissInstallPrompt}
                  className="p-1.5 hover:bg-white/20 rounded-lg text-white/60 hover:text-white shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-4 right-4 z-40" data-testid="connection-indicator">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          className={`p-2.5 rounded-full shadow-lg transition-colors ${
            isOnline 
              ? 'bg-green-500 hover:bg-green-600' 
              : 'bg-amber-500 hover:bg-amber-600'
          }`}
          title={isOnline ? 'Online - scores syncing' : 'Offline - playing locally'}
        >
          {isOnline ? (
            <Wifi className="w-4 h-4 text-white" />
          ) : (
            <WifiOff className="w-4 h-4 text-white" />
          )}
        </motion.div>
      </div>
    </div>
  );
}
