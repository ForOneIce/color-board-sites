export interface Site {
  id: string;
  url: string;
  title: string;
  icon: string;
  color: string;
  previewImage?: string;
  createdAt: number;
  lastClickedAt?: number;
}

export interface AppData {
  sites: Site[];
  clickCounts: Record<string, number>;
}

export type ViewMode = 'palette' | 'gallery';

export interface CommandItem {
  id: string;
  title: string;
  url: string;
  color: string;
  icon: string;
}
