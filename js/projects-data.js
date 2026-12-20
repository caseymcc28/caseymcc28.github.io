/**
 * Portfolio Projects Data
 * -------------------------------------------------------------------------
 * Edit this file to update project titles, descriptions, thumbnails, or media.
 *
 * Supported media item types:
 * 1. YouTube Video:
 *    { type: 'youtube', id: 'YOUTUBE_VIDEO_ID', title: 'Video caption' }
 * 2. Vimeo Video:
 *    { type: 'vimeo', id: 'VIMEO_VIDEO_ID', title: 'Video caption' }
 * 3. PDF Document:
 *    { type: 'pdf', src: 'assets/pdfs/case-study.pdf', title: 'Strategy Deck (PDF)' }
 * 4. JPG / PNG / SVG Image:
 *    { type: 'image', src: 'assets/images/frame-01.jpg', alt: 'Alt text', caption: 'Optional caption' }
 */

window.PORTFOLIO_PROJECTS = [
  {
    number: '001',
    title: 'Showreel',
    formatLabel: 'Vimeo · Reel',
    category: 'Video Production & Editing',
    year: '2025',
    role: 'Creative Producer, Editor',
    client: 'Selected Works',
    thumbnail: 'assets/thumbs/showreel_thumbnail.jpg',
    summary: [
      'A curated compilation of recent video production, editing, design, and storytelling work.',
      'Highlights a range of documentary, commercial, and digital creator projects.'
    ],
    media: [
      {
        type: 'vimeo',
        id: '1129389827',
        title: 'Casey McCollum — Showreel'
      }
    ]
  },
  {
    number: '002',
    title: 'KingPins',
    formatLabel: 'YouTube · Doc',
    category: 'Short Documentary',
    year: '2024',
    role: 'Director, Producer, Editor',
    client: 'Independent',
    thumbnail: 'assets/thumbs/kingpins_thumbnail.jpg',
    summary: [
      'A short documentary diving into the high-stakes world of competitive pinball.',
      'Features an interview with Escher Lefkoff, the #1 ranked pinball player in the world at the time of filming.'
    ],
    media: [
      {
        type: 'youtube',
        id: '4FnlO7Ek3jU',
        title: 'KingPins — Short Documentary'
      }
    ]
  },
  {
    number: '003',
    title: 'How Mario Saved Gaming',
    formatLabel: 'YouTube · Essay',
    category: 'Video Essay & Story',
    year: '2025',
    role: 'Writer, Producer, Editor',
    client: 'Independent',
    thumbnail: 'assets/thumbs/mario_thumbnail.jpg',
    summary: [
      'A short video exploring the history of how Mario helped revive and reshape the video game industry.',
      'Blends archival context, pacing, and visual storytelling to break down a pivotal chapter in gaming history.'
    ],
    media: [
      {
        type: 'youtube',
        id: 'azXUAjEQ_NM',
        title: 'How Mario Saved the Gaming Industry'
      }
    ]
  },
  {
    number: '004',
    title: 'William Walker',
    formatLabel: 'YouTube · Story',
    category: 'Documentary & Video Essay',
    year: '2025',
    role: 'Writer, Producer, Editor',
    client: 'Independent',
    thumbnail: 'assets/thumbs/walker_thumbnail.jpg',
    summary: [
      'A historical video profile examining the story of William Walker.',
      'Crafted with narrative structure, visual storytelling, and tight editorial rhythm.'
    ],
    media: [
      {
        type: 'youtube',
        id: 'vDjiAqryjdE',
        title: 'The Lawyer Who Conquered Nicaragua'
      }
    ]
  },
  {
    number: '005',
    title: 'Japanese vs. Mandarin vs. Korean',
    formatLabel: 'YouTube · Creator',
    category: 'Video Production & Editing',
    year: '2023',
    role: 'Editor, Producer',
    client: 'Izzy Sealey',
    thumbnail: 'assets/thumbs/izzysealey_thumbnail1.jpg',
    summary: [
      'Produced and edited for creator Izzy Sealey, breaking down the differences and challenges of learning Japanese, Mandarin, and Korean.',
      'Designed for viewer engagement with clear visual comparisons, motion accents, and crisp pacing.'
    ],
    media: [
      {
        type: 'youtube',
        id: 'b78z2Z4RB9w',
        title: 'Japanese vs. Mandarin vs. Korean — Izzy Sealey'
      }
    ]
  },
  {
    number: '006',
    title: 'How to Study Smarter, Not Harder',
    formatLabel: 'YouTube · Creator',
    category: 'Video Production & Editing',
    year: '2023',
    role: 'Editor, Producer',
    client: 'Izzy Sealey',
    thumbnail: 'assets/thumbs/izzysealey_thumbnail2.jpg',
    summary: [
      'Produced and edited for creator Izzy Sealey, walking through her Cambridge study system and practical learning habits.',
      'Pairs structured visual storytelling with clean typography and engaging editorial flow.'
    ],
    media: [
      {
        type: 'youtube',
        id: 'aA6WXzHTH4M',
        title: 'How to Study Smarter, Not Harder — Izzy Sealey'
      }
    ]
  }
];
