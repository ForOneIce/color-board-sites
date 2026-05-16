import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Edit2, Trash2, ExternalLink } from 'lucide-react';
import { Site } from '../types';
import { useSiteStore } from '../store/useSiteStore';
import { getTextColor } from '../constants/colors';
import { StatusDot } from './StatusDot';

interface Props {
  site: Site;
  index: number;
  isNew?: boolean;
  onClick: (e?: React.MouseEvent) => void;
  onEdit: (site: Site) => void;
}

export const SiteTile: React.FC<Props> = ({ site, index, isNew, onClick, onEdit }) => {
  const { deleteSite } = useSiteStore();
  const [hovered, setHovered] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const textColor = getTextColor(site.color);

  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    if (contextMenu) {
      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }
  }, [contextMenu]);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onClick(e);
  };

  const initials = site.title.slice(0, 2).toUpperCase();

  // Paint squeeze animation variants
  const squeezeVariants = {
    hidden: { scale: 0, opacity: 0, rotate: -8 },
    visible: {
      scale: 1,
      opacity: 1,
      rotate: 0,
      transition: {
        type: 'spring' as const,
        stiffness: 400,
        damping: 18,
        delay: isNew ? 0 : index * 0.04,
      },
    },
    exit: { scale: 0, opacity: 0, transition: { duration: 0.2 } },
  };

  return (
    <>
      <motion.div
        layout
        layoutId={site.id}
        variants={squeezeVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        whileHover={{ scale: 1.1, zIndex: 10 }}
        whileTap={{ scale: 0.93 }}
        className="relative cursor-pointer"
        style={{ aspectRatio: '1' }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onContextMenu={handleContextMenu}
        onClick={handleClick}
      >
        {/* Main tile */}
        <div
          className="w-full h-full rounded-2xl flex flex-col items-center justify-center gap-1.5 relative overflow-hidden"
          style={{
            backgroundColor: site.color,
            boxShadow: hovered
              ? `0 16px 40px ${site.color}88, 0 4px 16px rgba(0,0,0,0.14)`
              : `0 4px 14px ${site.color}55, 0 2px 6px rgba(0,0,0,0.08)`,
            transition: 'box-shadow 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          {/* Watercolor highlight */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `
                radial-gradient(ellipse at 25% 20%, rgba(255,255,255,0.55) 0%, transparent 55%),
                radial-gradient(ellipse at 75% 80%, rgba(255,255,255,0.25) 0%, transparent 45%)
              `,
            }}
          />

          {/* Paint blob decoration */}
          <div
            className="absolute -top-2 -right-2 w-8 h-8 rounded-full opacity-30 pointer-events-none"
            style={{ backgroundColor: 'rgba(255,255,255,0.5)' }}
          />

          {/* Icon */}
          <div className="relative z-10 flex items-center justify-center">
            {site.icon ? (
              <img
                src={site.icon}
                alt={site.title}
                className="w-8 h-8 rounded-lg object-contain drop-shadow-sm"
                onError={(e) => {
                  const el = e.currentTarget;
                  el.style.display = 'none';
                  const fallback = el.nextElementSibling as HTMLElement | null;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
            ) : null}
            <div
              className="w-8 h-8 rounded-lg items-center justify-center text-sm font-semibold"
              style={{
                display: site.icon ? 'none' : 'flex',
                color: textColor,
                backgroundColor: 'rgba(255,255,255,0.25)',
              }}
            >
              {initials}
            </div>
          </div>

          {/* Title */}
          <p
            className="relative z-10 text-[10px] font-medium leading-tight text-center px-1.5 w-full truncate"
            style={{ color: textColor, opacity: 0.88 }}
          >
            {site.title}
          </p>

          {/* Hover shimmer */}
          <AnimatePresence>
            {hovered && (
              <motion.div
                className="absolute inset-0 rounded-2xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 60%)',
                }}
              />
            )}
          </AnimatePresence>

          {/* Status dot */}
          <StatusDot url={site.url} />
        </div>

        {/* Tooltip */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              className="absolute -top-12 left-1/2 -translate-x-1/2 z-20 pointer-events-none whitespace-nowrap"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.15 }}
            >
              <div
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-white shadow-lg"
                style={{
                  background: 'rgba(28,28,38,0.88)',
                  backdropFilter: 'blur(12px)',
                }}
              >
                {site.title}
                <div
                  className="absolute top-full left-1/2 -translate-x-1/2"
                  style={{
                    width: 0,
                    height: 0,
                    borderLeft: '5px solid transparent',
                    borderRight: '5px solid transparent',
                    borderTop: '5px solid rgba(28,28,38,0.88)',
                  }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Context Menu */}
      {contextMenu && (
        <div
          ref={menuRef}
          className="fixed z-50 py-1 rounded-xl overflow-hidden shadow-2xl"
          style={{
            left: Math.min(contextMenu.x, window.innerWidth - 160),
            top: Math.min(contextMenu.y, window.innerHeight - 160),
            background: 'rgba(255,255,255,0.97)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0,0,0,0.08)',
            minWidth: 148,
          }}
        >
          <button
            className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
            onClick={() => { onEdit(site); setContextMenu(null); }}
          >
            <Edit2 size={13} className="text-gray-400" />
            编辑站点
          </button>
          <button
            className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
            onClick={() => { window.open(site.url, '_blank'); setContextMenu(null); }}
          >
            <ExternalLink size={13} className="text-gray-400" />
            新标签打开
          </button>
          <div className="my-0.5 h-px bg-gray-100" />
          <button
            className="w-full px-4 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2.5 transition-colors"
            onClick={() => { deleteSite(site.id); setContextMenu(null); }}
          >
            <Trash2 size={13} />
            删除站点
          </button>
        </div>
      )}
    </>
  );
};
