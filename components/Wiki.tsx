
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, BookOpen, Image as ImageIcon, Sparkles, Loader2, RotateCcw } from 'lucide-react';
import { WIKI_DATA } from '../constants';
import { WikiItem } from '../types';
import { generateCoffeeImage } from '../services/geminiService';
import { getItem, saveItem } from '../services/db';

interface WikiProps {
  onBack: () => void;
}

export const Wiki: React.FC<WikiProps> = ({ onBack }) => {
  const [selectedTopic, setSelectedTopic] = useState<WikiItem | null>(null);
  const [cachedImage, setCachedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState(false);

  // Generate image logic, isolated for reuse (auto-trigger or retry)
  const generateAndCache = async (topic: WikiItem) => {
      setIsGenerating(true);
      setGenError(false);
      
      const prompt = `
        Professional, cinematic, highly detailed food photography of ${topic.title}.
        Description: ${topic.description}
        Style: Dark moody cafe lighting, macro shot, shallow depth of field, 8k resolution, photorealistic.
        The coffee should look delicious and authentic.
      `;

      try {
          const base64 = await generateCoffeeImage(prompt);
          if (base64) {
              setCachedImage(base64);
              // Cache it
              await saveItem({
                  id: `wiki_cache_${topic.id}`,
                  imageData: base64,
                  name: topic.title,
                  date: Date.now()
              });
          } else {
              setGenError(true);
          }
      } catch (e) {
          console.error("Wiki Gen Error", e);
          setGenError(true);
      } finally {
          setIsGenerating(false);
      }
  };

  // When topic changes, check DB for cached AI image, if not found, auto-generate
  useEffect(() => {
      setCachedImage(null);
      setGenError(false);
      setIsGenerating(false);

      if (selectedTopic) {
          const checkCacheAndLoad = async () => {
              const cacheKey = `wiki_cache_${selectedTopic.id}`;
              try {
                  const item = await getItem(cacheKey);
                  if (item && item.imageData) {
                      setCachedImage(item.imageData);
                  } else {
                      // Not found in cache, auto generate
                      await generateAndCache(selectedTopic);
                  }
              } catch (e) {
                  // DB error, try to generate anyway
                  await generateAndCache(selectedTopic);
              }
          };
          checkCacheAndLoad();
      }
  }, [selectedTopic]);

  const handleSelect = (item: WikiItem) => {
    if (selectedTopic?.id === item.id) return;
    setSelectedTopic(item);
  };

  const handleRetry = () => {
      if (selectedTopic) {
          generateAndCache(selectedTopic);
      }
  };

  return (
    <div className="w-full h-screen bg-[#19120F] flex relative overflow-hidden text-[#F2F2F7]">
        {/* Sidebar List */}
        <div className="w-full md:w-1/3 border-r border-white/10 flex flex-col bg-black/20 backdrop-blur-sm z-10">
            <div className="p-6 border-b border-white/10 flex items-center gap-4">
                <button onClick={onBack} className="hover:text-crema-gold transition-colors"><ChevronLeft /></button>
                <h2 className="text-xl font-serif font-bold tracking-wider">咖啡图鉴</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2 no-scrollbar">
                {WIKI_DATA.map(item => (
                    <button
                        key={item.id}
                        onClick={() => handleSelect(item)}
                        className={`w-full text-left p-4 rounded-xl transition-all border ${selectedTopic?.id === item.id ? 'bg-white/10 border-crema-gold/50' : 'bg-transparent border-transparent hover:bg-white/5'}`}
                    >
                        <h3 className={`font-bold ${selectedTopic?.id === item.id ? 'text-crema-gold' : 'text-white'}`}>{item.title}</h3>
                        <div className="flex gap-2 mt-2">
                            {item.tags.map(tag => (
                                <span key={tag} className="text-[10px] uppercase tracking-wider px-2 py-1 rounded-full bg-white/5 text-white/50">{tag}</span>
                            ))}
                        </div>
                    </button>
                ))}
            </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 relative flex flex-col items-center justify-center p-8 md:p-16">
            <AnimatePresence mode="wait">
                {selectedTopic ? (
                    <motion.div 
                        key={selectedTopic.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="max-w-3xl w-full space-y-8"
                    >
                        <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black/50 border border-white/10 relative shadow-2xl group flex items-center justify-center">
                             
                             {cachedImage ? (
                                 <motion.img 
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                    src={cachedImage} 
                                    className="w-full h-full object-cover"
                                 />
                             ) : isGenerating ? (
                                 <div className="flex flex-col items-center gap-2 text-crema-gold">
                                    <Loader2 className="animate-spin" size={32} />
                                    <span className="text-xs tracking-widest animate-pulse">AI 正在绘制图鉴...</span>
                                 </div>
                             ) : genError ? (
                                 <div className="text-center text-red-400/70">
                                    <p className="text-sm mb-2">生成失败</p>
                                    <button 
                                        onClick={handleRetry}
                                        className="px-3 py-1 bg-white/10 rounded-full text-xs flex items-center gap-1 mx-auto hover:bg-white/20 text-white"
                                    >
                                        <RotateCcw size={12} /> 重试
                                    </button>
                                 </div>
                             ) : (
                                 <div className="text-white/30 text-xs">准备生成...</div>
                             )}
                             
                        </div>

                        <div className="space-y-4">
                            <h1 className="text-4xl font-serif font-bold text-crema-gold">{selectedTopic.title}</h1>
                            <p className="text-lg leading-relaxed text-white/80 font-light">{selectedTopic.description}</p>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }}
                        className="text-center text-white/30 space-y-4"
                    >
                        <BookOpen size={48} className="mx-auto opacity-50" />
                        <p className="text-sm tracking-widest uppercase">请从左侧选择一个条目开始阅读</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    </div>
  );
};
