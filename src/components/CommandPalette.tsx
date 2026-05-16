import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight } from 'lucide-react';
import { useSiteStore } from '../store/useSiteStore';

interface Props {
  onClose: () => void;
}

export const CommandPalette: React.FC<Props> = ({ onClose }) => {
  const { getSortedSites, clickSite } = useSiteStore();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const sites = getSortedSites();
  const filtered = query
    ? sites.filter(
        (s) =>
          s.title.toLowerCase().includes(query.toLowerCase()) ||
          s.url.toLowerCase().includes(query.toLowerCase())
      )
    : sites.slice(0, 8);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      if (filtered[selectedIndex]) {
        handleSelect(filtered[selectedIndex].id, filtered[selectedIndex].url);
      }
    }
  };

  const handleSelect = (id: string, url: string) => {
    clickSite(id);
    window.open(url, '_blank');
    onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="absolute inset-0 bg-black/25 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        className="relative w-full max-w-lg rounded-2xl overflow-hidden"
        initial={{ scale: 0.95, opacity: 0, y: -20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: -20 }}
        transition={{ type: 'spring', stiffness: 400, damping: 35 }}
        style={{
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(30px)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.2)',
        }}
        onKeyDown={handleKeyDown}
      >
        {/* Search bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100">
          <Search size={16} className="text-gray-400 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索站点..."
            className="flex-1 text-sm bg-transparent focus:outline-none text-gray-700 placeholder-gray-400"
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-400 border border-gray-200">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="py-1 max-h-80 overflow-y-auto">
          <AnimatePresence>
            {filtered.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-gray-400">
                没有找到匹配的站点
              </div>
            ) : (
              filtered.map((site, i) => (
                <motion.button
                  key={site.id}
                  layout
                  className="w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors"
                  style={{
                    backgroundColor: i === selectedIndex ? site.color + '22' : 'transparent',
                  }}
                  onClick={() => handleSelect(site.id, site.url)}
                  onMouseEnter={() => setSelectedIndex(i)}
                  whileHover={{ x: 2 }}
                >
                  {/* Color dot */}
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: site.color }}
                  >
                    {site.icon ? (
                      <img
                        src={site.icon}
                        alt=""
                        className="w-5 h-5 rounded object-contain"
                        onError={(e) => (e.currentTarget.style.display = 'none')}
                      />
                    ) : (
                      <span className="text-xs font-semibold text-white">
                        {site.title.slice(0, 1)}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">{site.title}</p>
                    <p className="text-xs text-gray-400 truncate">{site.url}</p>
                  </div>

                  {i === selectedIndex && (
                    <ArrowRight size={14} className="text-gray-400 flex-shrink-0" />
                  )}
                </motion.button>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Footer hint */}
        <div className="px-4 py-2 border-t border-gray-100 flex items-center gap-4 text-[10px] text-gray-400">
          <span><kbd className="px-1 py-0.5 rounded bg-gray-100 border border-gray-200">↑↓</kbd> 导航</span>
          <span><kbd className="px-1 py-0.5 rounded bg-gray-100 border border-gray-200">↵</kbd> 打开</span>
          <span><kbd className="px-1 py-0.5 rounded bg-gray-100 border border-gray-200">⌘K</kbd> 唤起面板</span>
        </div>
      </motion.div>
    </motion.div>
  );
};
