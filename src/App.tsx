import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Header } from './components/Header';
import { PaletteView } from './components/PaletteView';
import { GalleryView } from './components/GalleryView';
import { AddSiteModal } from './components/AddSiteModal';
import { CommandPalette } from './components/CommandPalette';
import { TodayPalette } from './components/TodayPalette';
import { Footer } from './components/Footer';
import { useSiteStore } from './store/useSiteStore';
import { Site } from './types';

export default function App() {
  const {
    viewMode,
    showCommandPalette,
    showAddModal,
    editingSite,
    setShowCommandPalette,
    setShowAddModal,
    setEditingSite,
  } = useSiteStore();

  // Keyboard shortcut: Cmd/Ctrl + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(true);
      }
      if (e.key === 'Escape') {
        setShowCommandPalette(false);
        setShowAddModal(false);
        setEditingSite(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [setShowCommandPalette, setShowAddModal, setEditingSite]);

  const handleAddSite = () => {
    setEditingSite(null);
    setShowAddModal(true);
  };

  const handleEditSite = (site: Site) => {
    setEditingSite(site);
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingSite(null);
  };

  return (
    <div
      className="flex flex-col h-screen"
      style={{ backgroundColor: '#faf8f5' }}
    >
      <Header onAddSite={handleAddSite} />
      <TodayPalette />

      <div className="flex-1 overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
          {viewMode === 'palette' ? (
            <PaletteView
              key="palette"
              onAddSite={handleAddSite}
              onEditSite={handleEditSite}
            />
          ) : (
            <GalleryView
              key="gallery"
              onAddSite={handleAddSite}
              onEditSite={handleEditSite}
            />
          )}
        </AnimatePresence>
      </div>

      <Footer />

      {/* Modals */}
      <AnimatePresence>
        {showAddModal && (
          <AddSiteModal
            key="add-modal"
            editingSite={editingSite}
            onClose={handleCloseModal}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCommandPalette && (
          <CommandPalette
            key="command-palette"
            onClose={() => setShowCommandPalette(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
