import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Link, Loader2, Palette, Check } from 'lucide-react';
import { useSiteStore } from '../store/useSiteStore';
import { fetchSiteMeta } from '../utils/fetchMeta';
import { WATERCOLOR_PALETTE, getRandomWatercolor } from '../constants/colors';
import { Site } from '../types';

interface Props {
  editingSite?: Site | null;
  onClose: () => void;
}

export const AddSiteModal: React.FC<Props> = ({ editingSite, onClose }) => {
  const { addSite, updateSite } = useSiteStore();
  const [url, setUrl] = useState(editingSite?.url || '');
  const [title, setTitle] = useState(editingSite?.title || '');
  const [icon, setIcon] = useState(editingSite?.icon || '');
  const [color, setColor] = useState(editingSite?.color || getRandomWatercolor());
  const [loading, setLoading] = useState(false);
  const [_fetched, setFetched] = useState(!!editingSite);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [customColor, setCustomColor] = useState(editingSite?.color || '');

  const handleFetch = async () => {
    if (!url) return;
    setLoading(true);
    try {
      const meta = await fetchSiteMeta(url);
      setTitle(meta.title);
      setIcon(meta.icon);
      setFetched(true);
    } catch {
      setTitle(url);
    } finally {
      setLoading(false);
    }
  };

  const handleUrlKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleFetch();
  };

  const handleSubmit = () => {
    if (!url || !title) return;
    let normalized = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      normalized = 'https://' + url;
    }
    if (editingSite) {
      updateSite(editingSite.id, { url: normalized, title, icon, color });
    } else {
      addSite({ url: normalized, title, icon, color });
    }
    onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />

      {/* Modal */}
      <motion.div
        className="relative w-full max-w-md rounded-2xl overflow-hidden"
        style={{
          background: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.15)',
        }}
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* Color accent top bar */}
        <div className="h-1.5 w-full" style={{ backgroundColor: color }} />

        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-700">
              {editingSite ? '编辑站点' : '添加新站点'}
            </h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-400"
            >
              <X size={16} />
            </button>
          </div>

          {/* URL Input */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">网站地址</label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Link size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={handleUrlKeyDown}
                  placeholder="https://example.com"
                  className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:border-transparent transition-all"
                  style={{ '--tw-ring-color': color } as React.CSSProperties}
                  disabled={loading}
                />
              </div>
              <button
                onClick={handleFetch}
                disabled={loading || !url}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-50"
                style={{ backgroundColor: color }}
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : '获取'}
              </button>
            </div>
          </div>

          {/* Title */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">站点名称</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="我的站点"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:border-transparent transition-all"
            />
          </div>

          {/* Preview + Color */}
          <div className="mb-5 flex items-center gap-4">
            {/* Preview block */}
            <div
              className="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm"
              style={{ backgroundColor: color }}
            >
              {icon ? (
                <img
                  src={icon}
                  alt=""
                  className="w-8 h-8 rounded object-contain"
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                />
              ) : (
                <span className="text-2xl">🌐</span>
              )}
            </div>

            {/* Color picker */}
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-500 mb-2">水彩色调</label>
              <div className="flex flex-wrap gap-1.5">
                {WATERCOLOR_PALETTE.slice(0, 10).map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setColor(c.value)}
                    className="w-6 h-6 rounded-full border-2 transition-all hover:scale-110"
                    style={{
                      backgroundColor: c.value,
                      borderColor: color === c.value ? '#666' : 'transparent',
                    }}
                    title={c.name}
                  />
                ))}
                <button
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  className="w-6 h-6 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center hover:border-gray-500 transition-colors"
                  title="更多颜色"
                >
                  <Palette size={10} className="text-gray-400" />
                </button>
              </div>
            </div>
          </div>

          {/* Extended color picker */}
          <AnimatePresence>
            {showColorPicker && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-4"
              >
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {WATERCOLOR_PALETTE.slice(10).map((c) => (
                    <button
                      key={c.value}
                      onClick={() => setColor(c.value)}
                      className="w-6 h-6 rounded-full border-2 transition-all hover:scale-110"
                      style={{
                        backgroundColor: c.value,
                        borderColor: color === c.value ? '#666' : 'transparent',
                      }}
                      title={c.name}
                    />
                  ))}
                </div>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={customColor || color}
                    onChange={(e) => {
                      setCustomColor(e.target.value);
                      setColor(e.target.value);
                    }}
                    className="w-8 h-8 rounded cursor-pointer border-0"
                  />
                  <span className="text-xs text-gray-400">自定义颜色</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSubmit}
              disabled={!url || !title}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-40 flex items-center justify-center gap-1.5"
              style={{ backgroundColor: color }}
            >
              <Check size={14} />
              {editingSite ? '保存修改' : '添加站点'}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
