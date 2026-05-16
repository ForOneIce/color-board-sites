import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shuffle, Plus } from 'lucide-react';
import { GalleryCard } from './GalleryCard';
import { useSiteStore } from '../store/useSiteStore';
import { Site } from '../types';

interface Props {
  onAddSite: () => void;
  onEditSite: (site: Site) => void;
}

export const GalleryView: React.FC<Props> = ({ onAddSite, onEditSite }) => {
  const { getSortedSites, clickSite } = useSiteStore();
  const [shuffled, setShuffled] = useState(false);
  const [displayOrder, setDisplayOrder] = useState<string[]>([]);

  const sites = getSortedSites();

  const getDisplaySites = () => {
    if (shuffled && displayOrder.length > 0) {
      return displayOrder
        .map((id) => sites.find((s) => s.id === id))
        .filter(Boolean) as Site[];
    }
    return sites;
  };

  const handleShuffle = () => {
    const ids = [...sites.map((s) => s.id)].sort(() => Math.random() - 0.5);
    setDisplayOrder(ids);
    setShuffled(true);
  };

  const handleClick = (site: Site, _e?: React.MouseEvent) => {
    clickSite(site.id);
    window.open(site.url, '_blank');
  };

  const displaySites = getDisplaySites();

  return (
    <div className="flex-1 overflow-y-auto p-6">
      {/* Controls */}
      {sites.length > 0 && (
        <div className="flex justify-end mb-6 gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleShuffle}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-gray-500 bg-white/60 border border-gray-200 hover:border-gray-300 transition-all shadow-sm"
          >
            <Shuffle size={13} />
            随机漫步
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onAddSite}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-gray-500 bg-white/60 border border-gray-200 hover:border-gray-300 transition-all shadow-sm"
          >
            <Plus size={13} />
            添加站点
          </motion.button>
        </div>
      )}

      {/* Gallery grid */}
      <motion.div
        layout
        className="grid gap-5"
        style={{
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        }}
      >
        <AnimatePresence mode="popLayout">
          {displaySites.map((site, index) => (
            <GalleryCard
              key={site.id}
              site={site}
              index={index}
              onClick={(e) => handleClick(site, e)}
              onEdit={onEditSite}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {sites.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center h-64 text-gray-400"
        >
          <div className="text-5xl mb-4">🖼️</div>
          <p className="text-base font-medium mb-2">你的画廊还是空的</p>
          <p className="text-sm opacity-70 mb-4">添加站点后，在这里欣赏你的数字收藏</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onAddSite}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-pink-300 to-purple-300 shadow-sm"
          >
            <Plus size={16} />
            添加第一个站点
          </motion.button>
        </motion.div>
      )}
    </div>
  );
};
