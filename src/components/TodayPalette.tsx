import React from 'react';
import { motion } from 'framer-motion';
import { useSiteStore } from '../store/useSiteStore';

export const TodayPalette: React.FC = () => {
  const { todayColors } = useSiteStore();

  if (todayColors.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="px-6 pb-2"
    >
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-gray-400 whitespace-nowrap">今日调色</span>
        <div className="flex h-3 rounded-full overflow-hidden flex-1 shadow-sm">
          {todayColors.map((color, i) => (
            <motion.div
              key={i}
              className="flex-1 h-full"
              style={{ backgroundColor: color }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: i * 0.05 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
};
