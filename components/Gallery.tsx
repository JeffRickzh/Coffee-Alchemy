import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Download, Trash2, Image as ImageIcon } from 'lucide-react';
import { GalleryItem } from '../types';
import { getItems, deleteItem, saveItem } from '../services/db';

interface GalleryProps {
  onBack: () => void;
}

export const Gallery: React.FC<GalleryProps> = ({ onBack }) => {
  const [items, setItems] = useState<GalleryItem[]>([]);

  useEffect(() => {
    const loadGallery = async () => {
      // 1. Load from DB
      let dbItems = await getItems();

      // 2. Check for legacy localStorage items and migrate
      const stored = localStorage.getItem('coffee_gallery');
      if (stored) {
        try {
          const localItems: GalleryItem[] = JSON.parse(stored);
          if (localItems.length > 0) {
            console.log("Migrating gallery items to IndexedDB...");
            for (const item of localItems) {
               // Avoid duplicates via keyPath check in DB (or simple ignore error)
               // But usually put() overwrites.
               await saveItem(item);
            }
            // Clear local storage after successful migration
            localStorage.removeItem('coffee_gallery');
            // Reload from DB
            dbItems = await getItems();
          }
        } catch (e) {
          console.error("Migration failed", e);
        }
      }
      
      setItems(dbItems.reverse()); // Newest first
    };
    
    loadGallery();
  }, []);

  const downloadImage = (item: GalleryItem) => {
    const link = document.createElement('a');
    link.href = item.imageData;
    link.download = `coffee-alchemy-${item.date}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (id: string) => {
      try {
          await deleteItem(id);
          const newItems = items.filter(i => i.id !== id);
          setItems(newItems);
      } catch (e) {
          console.error("Delete failed", e);
      }
  };

  return (
    <div className="w-full min-h-screen bg-[#19120F] flex flex-col">
        <div className="p-6 border-b border-white/10 flex items-center justify-between sticky top-0 bg-[#19120F]/90 backdrop-blur-md z-20">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="text-white/60 hover:text-white transition-colors"><ChevronLeft /></button>
                <h2 className="text-xl font-serif text-white">私家珍藏 ({items.length})</h2>
            </div>
        </div>

        <div className="p-8 flex-1 overflow-y-auto">
            {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-white/30 gap-4 mt-20">
                    <ImageIcon size={64} strokeWidth={1} />
                    <p className="tracking-widest uppercase text-sm">暂无收藏</p>
                    <p className="text-xs">在实验室生成图片后点击保存即可</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {items.map((item, idx) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="group relative aspect-square rounded-xl overflow-hidden border border-white/10 bg-black"
                        >
                            <img src={item.imageData} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={item.name} />
                            
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                                <h3 className="text-white font-bold font-serif">{item.name}</h3>
                                <p className="text-white/50 text-xs mb-3">{new Date(item.date).toLocaleDateString()}</p>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => downloadImage(item)}
                                        className="flex-1 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                                    >
                                        <Download size={14} /> 下载
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(item.id)}
                                        className="bg-red-500/20 hover:bg-red-500/40 text-red-200 p-2 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    </div>
  );
};