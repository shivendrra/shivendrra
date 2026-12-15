import { Timestamp } from 'firebase/firestore';

export interface Video {
  title: string;
  thumbnail: string;
  description: string;
  url: string;
}

export interface Project {
  name: string;
  description: string;
  html_url: string;
  homepage?: string;
  languages: { name: string; percentage: number }[];
}

export interface Blog {
  id: string;
  title: string;
  date: string | Timestamp;
  imageUrl?: string;
  content: string;
  category?: string;
}

export interface Picture {
  id: string;
  title: string;
  imageUrl: string;
  caption?: string;
  location?: string;
  date?: string | Timestamp;
  camera?: string;
  category?: string;
}

export interface SitePageMeta {
  id: string;
  label: string;
  navLabel: string;
  path: string;
  subtitle: string;
  indexNumber: string;
}
