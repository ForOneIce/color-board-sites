import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Plus, Download, Upload, Palette, LayoutGrid, Search, Command } from 'lucide-react';
import { useSiteStore } from '../store/useSiteStore';
import { ViewMode } from '../types';

interface Props {
  onAddSite: () => void;
}

export const Header: React.FC<Props> = ({ onAddSite }) => {
  const { viewMode, setViewMode, exportData, importData, setShowCommandPalette } = useSiteStore();
  const importRef = useRef<HTMLInputElement>(null);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) {
        importData(ev.target.result as string);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const modes: { key: ViewMode; icon: React.ReactNode; label: string }[] = [
    { key: 'palette', icon: <Palette size={14} />, label: '色盘' },
    { key: 'gallery', icon: <LayoutGrid size={14} />, label: '画廊' },
  ];

  return (
    <header
      className="flex items-center justify-between px-6 py-4 flex-shrink-0"
      style={{
        borderBottom: '1px solid rgba(0,0,0,0.06)',
        backdropFilter: 'blur(10px)',
        backgroundColor: 'rgba(255,255,255,0.7)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center shadow-sm"
          style={{
            background: 'linear-gradient(135deg, #F4B8C1 0%, #A8D8EA 50%, #C3B1E1 100%)',
          }}
        >
          <Palette size={16} className="text-white" />
        </div>
        <div>
          <h1 className="text-base font-semibold text-gray-700 leading-none">Palette</h1>
          <p className="text-[10px] text-gray-400 leading-none mt-0.5">我的数字花园</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Command palette trigger */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCommandPalette(true)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs text-gray-500 bg-white/60 border border-gray-200 hover:border-gray-300 transition-all shadow-sm"
          title="命令面板 (⌘K)"
        >
          <Search size={12} />
          <span className="hidden sm:inline">搜索</span>
          <kbd className="hidden sm:flex items-center gap-0.5 text-[9px] text-gray-400">
            <Command size={9} />K
          </kbd>
        </motion.button>

        {/* View mode toggle */}
        <div className="flex rounded-xl overflow-hidden border border-gray-200 bg-white/60 shadow-sm">
          {modes.map(({ key, icon, label }) => (
            <motion.button
              key={key}
              onClick={() => setViewMode(key)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-all"
              style={{
                backgroundColor: viewMode === key ? '#f0f0f8' : 'transparent',
                color: viewMode === key ? '#555' : '#999',
              }}
              whileHover={{ backgroundColor: '#f5f5fa' }}
              whileTap={{ scale: 0.97 }}
            >
              {icon}
              <span className="hidden sm:inline">{label}</span>
            </motion.button>
          ))}
        </div>

        {/* Import */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => importRef.current?.click()}
          className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-500 bg-white/60 border border-gray-200 hover:border-gray-300 transition-all shadow-sm"
          title="导入数据"
        >
          <Upload size={13} />
        </motion.button>

        {/* Export */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={exportData}
          className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-500 bg-white/60 border border-gray-200 hover:border-gray-300 transition-all shadow-sm"
          title="导出数据"
        >
          <Download size={13} />
        </motion.button>

        {/* Add */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onAddSite}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-white shadow-sm transition-all"
          style={{
            background: 'linear-gradient(135deg, #F4B8C1 0%, #C3B1E1 100%)',
          }}
        >
          <Plus size={13} />
          <span className="hidden sm:inline">添加站点</span>
        </motion.button>
      </div>

      <input ref={importRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
    </header>
  );
};
