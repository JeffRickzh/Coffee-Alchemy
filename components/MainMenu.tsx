
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AppState } from '../types';
import { Compass, BookOpen, Image as ImageIcon, ArrowRight, Download } from 'lucide-react';
import { COLORS } from '../constants';

interface MainMenuProps {
  onNavigate: (state: AppState) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ onNavigate }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: any) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    // Show the install prompt
    deferredPrompt.prompt();
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    }
    setDeferredPrompt(null);
  };

  const menuItems = [
    {
      id: AppState.GALAXY,
      title: '咖啡星系',
      subtitle: '探索经典配方',
      icon: <Compass size={32} />,
      color: COLORS.CREMA_GOLD
    },
    {
      id: AppState.GALLERY,
      title: '私家珍藏',
      subtitle: '您的创作画廊',
      icon: <ImageIcon size={32} />,
      color: '#A89F91'
    },
    {
      id: AppState.WIKI,
      title: '咖啡图鉴',
      subtitle: '历史与风味科普',
      icon: <BookOpen size={32} />,
      color: '#D4A017'
    }
  ];

  return (
    <div className="w-full h-screen bg-[#19120F] flex flex-col items-center justify-center relative overflow-hidden p-6">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
         <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-orange-900/10 blur-[100px]" />
         <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-orange-800/5 blur-[80px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-10 z-10 relative"
      >
        <h1 className="text-4xl md:text-5xl font-serif text-white mb-2">咖啡厅</h1>
        <div className="w-24 h-1 bg-gradient-to-r from-transparent via-crema-gold to-transparent mx-auto opacity-50" />
        
        {/* PWA Install Button - Only shows if installable */}
        {deferredPrompt && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={handleInstall}
            className="absolute -right-32 top-1/2 -translate-y-1/2 hidden md:flex items-center gap-2 text-[#A89F91] hover:text-white border border-[#A89F91]/30 hover:border-white/50 px-3 py-1.5 rounded-full text-xs transition-all uppercase tracking-wider"
          >
            <Download size={12} />
            <span>安装应用</span>
          </motion.button>
        )}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl z-10">
        {menuItems.map((item, index) => (
          <motion.button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.2 }}
            whileHover={{ scale: 1.03, y: -5 }}
            whileTap={{ scale: 0.98 }}
            className="group relative bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 backdrop-blur-md rounded-2xl p-8 flex flex-col items-start text-left h-64 justify-between transition-all"
          >
             <div className="p-4 rounded-full bg-black/20 text-white/80 group-hover:text-crema-gold transition-colors">
                {item.icon}
             </div>
             
             <div>
                <h3 className="text-2xl font-serif text-white mb-1 group-hover:text-crema-gold transition-colors">{item.title}</h3>
                <p className="text-white/40 text-sm tracking-wide uppercase">{item.subtitle}</p>
             </div>

             <div className="absolute top-8 right-8 opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                <ArrowRight className="text-white/50" />
             </div>
          </motion.button>
        ))}
      </div>
      
      {/* Mobile Install Button Position */}
      {deferredPrompt && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleInstall}
            className="md:hidden mt-8 flex items-center gap-2 text-[#A89F91] hover:text-white border border-[#A89F91]/30 px-4 py-2 rounded-full text-xs transition-all uppercase tracking-wider z-20 bg-black/40 backdrop-blur-md"
          >
            <Download size={14} />
            <span>安装到桌面</span>
          </motion.button>
      )}
    </div>
  );
};
