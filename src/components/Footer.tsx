import React from 'react';
import { useSiteStore } from '../store/useSiteStore';

export const Footer: React.FC = () => {
  const { sites, clickCounts } = useSiteStore();
  const totalClicks = Object.values(clickCounts).reduce((a, b) => a + b, 0);
  const topSite = sites.reduce<{ title: string; count: number } | null>((top, s) => {
    const count = clickCounts[s.id] || 0;
    if (!top || count > top.count) return { title: s.title, count };
    return top;
  }, null);

  return (
    <footer
      className="flex items-center justify-between px-6 py-2.5 flex-shrink-0 border-t"
      style={{
        borderColor: 'rgba(0,0,0,0.05)',
        backgroundColor: 'rgba(255,255,255,0.5)',
      }}
    >
      <div className="flex items-center gap-4 text-[11px] text-gray-400">
        <span>{sites.length} 个站点</span>
        <span>共点击 {totalClicks} 次</span>
        {topSite && topSite.count > 0 && (
          <span>最常用：<span className="text-gray-500 font-medium">{topSite.title}</span></span>
        )}
      </div>
      <div className="text-[10px] text-gray-300">
        数据存储于本地 · 完全隐私
      </div>
    </footer>
  );
};
