import { Picture, Project, SitePageMeta, Video } from './types';

import monsoonStreetImg from './src/assets/images/photo_monsoon_street_1797352857457.jpg';
import mountainMistImg from './src/assets/images/photo_mountain_mist_1797352857359.jpg';
import brutalistShadowsImg from './src/assets/images/photo_brutalist_shadows_1797352857665.jpg';
import chaiEveningImg from './src/assets/images/photo_chai_evening_1797352858514.jpg';
import deskNocturneImg from './src/assets/images/photo_desk_nocturne_1797352858673.jpg';
import coastalHorizonImg from './src/assets/images/photo_coastal_horizon_1797352859834.jpg';

export const SITE_PAGES: SitePageMeta[] = [
  {
    id: 'projects',
    label: 'Code Projects',
    navLabel: 'projects',
    path: '/projects',
    subtitle: 'Tokenizers, tensor engines, GPU libraries, and web tools built from scratch.',
    indexNumber: '01',
  },
  {
    id: 'blogs',
    label: 'Essays & Blogs',
    navLabel: 'blogs',
    path: '/blog',
    subtitle: 'Notes on systems programming, cinema, reading, and building things.',
    indexNumber: '02',
  },
  {
    id: 'pictures',
    label: 'Clicked Pictures',
    navLabel: 'pictures',
    path: '/pictures',
    subtitle: 'Quiet streets, mountain light, and passing frames captured on camera.',
    indexNumber: '03',
  },
];

export const sampleVideos: Video[] = [
  {
    title: 'I BUILT A GPT',
    thumbnail: 'https://raw.githubusercontent.com/shivendrra/shivendrra/main/website/media/Thumbnail2.png',
    description: 'A video by Shivendra',
    url: 'https://www.youtube.com/watch?v=PVpyN_2z5II'
  },
  {
    title: 'THE ARTIST',
    thumbnail: 'https://raw.githubusercontent.com/shivendrra/shivendrra/main/website/media/Thumbnail1.png',
    description: 'A Shortfilm by Shivendra',
    url: 'https://www.youtube.com/watch?v=OfyEUGiRzYw'
  },
  {
    title: 'ORIGIN OF ISRO',
    thumbnail: 'https://raw.githubusercontent.com/shivendrra/shivendrra/main/website/media/Thumbnail4.png',
    description: 'A video by Vakya',
    url: 'https://www.youtube.com/watch?v=L-hUYR9KsIk&t=33s'
  },
  {
    title: 'THIS PICTURE TELLS A STORY',
    thumbnail: 'https://raw.githubusercontent.com/shivendrra/shivendrra/main/website/media/Thumbnail3.png',
    description: 'A video by Vakya',
    url: 'https://www.youtube.com/watch?v=t5M_D5hAyoc&t=81s'
  },
  {
    title: 'OPERATION GANGOTRI',
    thumbnail: 'https://raw.githubusercontent.com/shivendrra/shivendrra/main/website/media/Thumbnail5.png',
    description: 'A video by Vakya',
    url: 'https://www.youtube.com/watch?v=86kPclU1X8E&t=58s'
  }
];

export const fallbackProjects: Project[] = [
  {
    name: "Shredword",
    description: "Fast & efficient BPE tokenizer written in C & python for LLM tranining",
    html_url: "https://github.com/delveopers/Shredword",
    homepage: "https://pypi.org/project/shredword",
    languages: [{ name: "C++", percentage: 54.3 }, { name: "Python", percentage: 31.1 }, { name: "C", percentage: 12.1 }],
  },
  {
    name: "Synapse",
    description: "a music app that lets you stream music or any video available on youtube for free without ads",
    html_url: "https://github.com/shivendrra/synapse",
    homepage: "https://synapse-music.vercel.app/",
    languages: [{ name: "Javascript", percentage: 70.5 }, { name: "CSS", percentage: 27.4 }, { name: "HTML", percentage: 2.1 }],
  },
  {
    name: "AxGrad",
    description: "lightweight tensor library that contains it's own auto-diff engine like pytorch",
    html_url: "https://github.com/shivendrra/ax-grad",
    homepage: "https://pypi.org/project/axgrad/",
    languages: [{ name: "C++", percentage: 54.1 }, { name: "Python", percentage: 25.8 }, { name: "Cuda", percentage: 13.4 }, { name: "C", percentage: 6.4 }],
  },
  {
    name: "Axon",
    description: "lightweight multi-dimensional array manipulation library powered by GPU",
    html_url: "https://github.com/delveopers/Axon",
    homepage: "https://pypi.org/project/axon-pypi/",
    languages: [{ name: "C++", percentage: 51.1 }, { name: "Python", percentage: 23.7 }, { name: "Cuda", percentage: 17 }, { name: "C", percentage: 8 }],
  }
];

export const samplePictures: Picture[] = [
  {
    id: 'monsoon-dusk',
    title: 'After the Downpour',
    imageUrl: monsoonStreetImg,
    caption: 'Sodium lamps reflecting across wet asphalt ten minutes after the evening rain cleared.',
    location: 'Kolkata',
    date: '2026-08-14',
    camera: '35mm · f/2.0 · 1/125s · ISO 800',
    category: 'Street',
  },
  {
    id: 'pine-ridge-dawn',
    title: 'First Light Over the Valley',
    imageUrl: mountainMistImg,
    caption: 'Low cloud banks drifting through the pine ridges before the town woke up.',
    location: 'Uttarakhand',
    date: '2026-05-03',
    camera: '50mm · f/5.6 · 1/500s · ISO 200',
    category: 'Landscape',
  },
  {
    id: 'afternoon-geometry',
    title: 'Afternoon Geometry',
    imageUrl: brutalistShadowsImg,
    caption: 'Window mullions casting long quiet lines across raw concrete steps.',
    location: 'Chandigarh',
    date: '2026-03-21',
    camera: '40mm · f/4.0 · 1/640s · ISO 100',
    category: 'Architecture',
  },
  {
    id: 'platform-four-chai',
    title: 'Platform No. 4',
    imageUrl: chaiEveningImg,
    caption: 'Waiting for the late evening passenger train with a warm glass of cutting chai.',
    location: 'Varanasi Junction',
    date: '2026-01-18',
    camera: '50mm · f/1.8 · 1/100s · ISO 1250',
    category: 'Still Life',
  },
  {
    id: 'midnight-desk',
    title: 'Two A.M. Notes',
    imageUrl: deskNocturneImg,
    caption: 'Drafting tokenizer notes and camera rolls under a brass desk lamp.',
    location: 'Studio Desk',
    date: '2026-09-09',
    camera: '28mm · f/2.8 · 1/60s · ISO 1600',
    category: 'Still Life',
  },
  {
    id: 'blue-hour-tide',
    title: 'Receding Tide',
    imageUrl: coastalHorizonImg,
    caption: 'Salt flat reflections at blue hour when the coastline goes completely still.',
    location: 'Gokarna',
    date: '2026-02-11',
    camera: '50mm · f/4.0 · 1/250s · ISO 400',
    category: 'Landscape',
  },
];