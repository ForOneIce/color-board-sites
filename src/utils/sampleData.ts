import { Site } from '../types';

export const SAMPLE_SITES: Omit<Site, 'id' | 'createdAt'>[] = [
  {
    url: 'https://github.com',
    title: 'GitHub',
    icon: 'https://www.google.com/s2/favicons?domain=github.com&sz=64',
    color: '#C3B1E1',
  },
  {
    url: 'https://figma.com',
    title: 'Figma',
    icon: 'https://www.google.com/s2/favicons?domain=figma.com&sz=64',
    color: '#F4B8C1',
  },
  {
    url: 'https://notion.so',
    title: 'Notion',
    icon: 'https://www.google.com/s2/favicons?domain=notion.so&sz=64',
    color: '#EDD9C0',
  },
  {
    url: 'https://vercel.com',
    title: 'Vercel',
    icon: 'https://www.google.com/s2/favicons?domain=vercel.com&sz=64',
    color: '#CFD8DC',
  },
  {
    url: 'https://linear.app',
    title: 'Linear',
    icon: 'https://www.google.com/s2/favicons?domain=linear.app&sz=64',
    color: '#A8D8EA',
  },
  {
    url: 'https://www.npmjs.com',
    title: 'NPM',
    icon: 'https://www.google.com/s2/favicons?domain=npmjs.com&sz=64',
    color: '#FFAD9F',
  },
];
