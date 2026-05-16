import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { SiteTile } from './SiteTile';
import { useSiteStore } from '../store/useSiteStore';
import { Site } from '../types';
import { useClickRipple, RippleContainer } from './ClickRipple';

interface Props {
  onAddSite: () => void;
  onEditSite: (site: Site) => void;
}

export const PaletteView: React.FC<Props> = ({ onAddSite, onEditSite }) => {
  const { getSortedSites, clickSite } = useSiteStore();
  const sites = getSortedSites();
  const { ripples, addRipple } = useClickRipple();

  const handleSiteClick = (site: Site, e: React.MouseEvent) => {
    clickSite(site.id);
    addRipple(e.clientX, e.clientY, site.color);
    window.open(site.url, '_blank');
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 relative">
      <RippleContainer ripples={ripples} />

      <motion.div
        layout
        className="grid gap-4"
        style={{
          gridTemplateColumns: 'repeat(auto-fill, minmax(82px, 1fr))',
        }}
      >
        <AnimatePresence mode="popLayout">
          {sites.map((site, index) => (
            <SiteTile
              key={site.id}
              site={site}
              index={index}
              onClick={(e?: React.MouseEvent) => handleSiteClick(site, e as React.MouseEvent)}
              onEdit={onEditSite}
            />
          ))}
        </AnimatePresence>

        {/* Add button */}
        <motion.button
          layout
          onClick={onAddSite}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
          className="rounded-2xl border-2 border-dashed border-gray-300 hover:border-gray-400 flex flex-col items-center justify-center gap-1.5 text-gray-400 hover:text-gray-500 transition-colors cursor-pointer group"
          style={{ aspectRatio: '1' }}
        >
          <div className="w-7 h-7 rounded-full bg-gray-200 group-hover:bg-gray-300 flex items-center justify-center transition-colors">
            <Plus size={16} />
          </div>
          <span className="text-[10px]">添加</span>
        </motion.button>
      </motion.div>

      {sites.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center h-64 text-gray-400"
        >
          <motion.div
            className="text-5xl mb-4"
            animate={{ rotate: [0, -5, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
          >
            🎨
          </motion.div>
          <p className="text-base font-medium mb-2 text-gray-500">你的调色盘还是空的</p>
          <p className="text-sm opacity-70 mb-6">点击「+」添加你的第一个站点</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onAddSite}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white shadow-sm"
            style={{
              background: 'linear-gradient(135deg, #F4B8C1 0%, #C3B1E1 100%)',
            }}
          >
            <Plus size={16} />
            添加第一个站点
          </motion.button>
        </motion.div>
      )}
    </div>
  );
};
