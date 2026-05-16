import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Edit2, Trash2, Image, ExternalLink } from 'lucide-react';
import { Site } from '../types';
import { useSiteStore } from '../store/useSiteStore';
import { getMicrolinkScreenshot } from '../utils/fetchMeta';

interface Props {
  site: Site;
  index: number;
  onClick: (e?: React.MouseEvent) => void;
  onEdit: (site: Site) => void;
}

export const GalleryCard: React.FC<Props> = ({ site, index, onClick, onEdit }) => {
  const { deleteSite, updateSite } = useSiteStore();
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewUrl = site.previewImage || (imgError ? null : getMicrolinkScreenshot(site.url));

  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    if (contextMenu) {
      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }
  }, [contextMenu]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientY - rect.top - rect.height / 2) / 15;
    const y = -(e.clientX - rect.left - rect.width / 2) / 15;
    setRotateX(x);
    setRotateY(y);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
    setHovered(false);
  };

  const handleUploadPreview = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      updateSite(site.id, { previewImage: ev.target?.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  return (
    <>
      <motion.div
        ref={cardRef}
        layout
        layoutId={`gallery-${site.id}`}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{
          default: { delay: index * 0.05, duration: 0.4, ease: 'easeOut' },
          layout: { type: 'spring', stiffness: 300, damping: 30 },
        }}
        className="cursor-pointer"
        style={{
          perspective: 800,
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={handleMouseLeave}
        onContextMenu={handleContextMenu}
        onClick={onClick}
      >
        <motion.div
          className="relative rounded-2xl overflow-hidden"
          style={{
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
            boxShadow: hovered
              ? `0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(255,255,255,0.5), inset 0 0 0 1px rgba(255,255,255,0.3), 0 0 40px ${site.color}44`
              : `0 8px 25px rgba(0,0,0,0.1), 0 0 0 1px rgba(255,255,255,0.4), inset 0 0 0 1px rgba(255,255,255,0.2)`,
            transition: hovered ? 'box-shadow 0.3s' : 'box-shadow 0.5s, transform 0.5s',
          }}
        >
          {/* Frame border */}
          <div
            className="absolute inset-0 z-10 pointer-events-none rounded-2xl"
            style={{
              boxShadow: `inset 0 0 0 8px rgba(255,255,255,0.9), inset 0 0 0 10px ${site.color}33`,
            }}
          />

          {/* Preview image / placeholder */}
          <div
            className="w-full relative"
            style={{ paddingTop: '66.67%', backgroundColor: site.color + '33' }}
          >
            {previewUrl && !imgError ? (
              <img
                src={previewUrl}
                alt={site.title}
                className="absolute inset-0 w-full h-full object-cover"
                onError={() => setImgError(true)}
                loading="lazy"
              />
            ) : (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center gap-3"
                style={{ backgroundColor: site.color + '22' }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: site.color }}
                >
                  {site.icon ? (
                    <img src={site.icon} alt="" className="w-7 h-7 rounded object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
                  ) : (
                    <span className="text-xl">{site.title.slice(0, 1)}</span>
                  )}
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-400 mb-1">暂无预览图</p>
                  <button
                    className="text-xs px-2 py-1 rounded-lg flex items-center gap-1 mx-auto transition-colors hover:opacity-90"
                    style={{ backgroundColor: site.color + '44', color: '#555' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                  >
                    <Image size={10} />
                    上传截图
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Info bar */}
          <div
            className="px-4 py-3 flex items-center gap-3"
            style={{ backgroundColor: 'rgba(255,255,255,0.92)' }}
          >
            {site.icon && (
              <img
                src={site.icon}
                alt=""
                className="w-5 h-5 rounded object-contain flex-shrink-0"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700 truncate">{site.title}</p>
              <p className="text-xs text-gray-400 truncate">{site.url}</p>
            </div>
            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: site.color }} />
          </div>

          {/* Hover glow overlay */}
          {hovered && (
            <motion.div
              className="absolute inset-0 pointer-events-none z-5 rounded-2xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                background: `radial-gradient(ellipse at 50% 0%, ${site.color}22 0%, transparent 70%)`,
              }}
            />
          )}
        </motion.div>
      </motion.div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleUploadPreview}
      />

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-50 py-1 rounded-xl overflow-hidden shadow-xl"
          style={{
            left: contextMenu.x,
            top: contextMenu.y,
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0,0,0,0.08)',
            minWidth: 150,
          }}
        >
          <button
            className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2.5 transition-colors"
            onClick={() => { onEdit(site); setContextMenu(null); }}
          >
            <Edit2 size={13} className="text-gray-400" />
            编辑站点
          </button>
          <button
            className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2.5 transition-colors"
            onClick={() => { window.open(site.url, '_blank'); setContextMenu(null); }}
          >
            <ExternalLink size={13} className="text-gray-400" />
            新标签打开
          </button>
          <button
            className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2.5 transition-colors"
            onClick={() => { fileInputRef.current?.click(); setContextMenu(null); }}
          >
            <Image size={13} className="text-gray-400" />
            上传预览图
          </button>
          <div className="my-1 h-px bg-gray-100" />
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
