import { FrameColor, PhotoFilter, VirtualBackground } from '../types';

export const FRAME_COLORS: FrameColor[] = [
  // --- Solid Colors ---
  {
    id: 'white',
    name: '깔끔한 화이트',
    category: 'solid',
    bgClass: 'bg-white',
    textColor: 'text-zinc-800',
    hex: '#ffffff',
    borderHex: '#e4e4e7',
  },
  {
    id: 'black',
    name: '시크한 블랙',
    category: 'solid',
    bgClass: 'bg-zinc-900',
    textColor: 'text-zinc-100',
    hex: '#18181b',
    borderHex: '#27272a',
  },
  {
    id: 'pink',
    name: '베이비 핑크',
    category: 'solid',
    bgClass: 'bg-rose-100',
    textColor: 'text-rose-700',
    hex: '#ffe4e6',
    borderHex: '#fecdd3',
  },
  {
    id: 'blue',
    name: '라벤더 블루',
    category: 'solid',
    bgClass: 'bg-indigo-100',
    textColor: 'text-indigo-700',
    hex: '#e0e7ff',
    borderHex: '#c7d2fe',
  },
  {
    id: 'beige',
    name: '감성 베이지',
    category: 'solid',
    bgClass: 'bg-orange-50',
    textColor: 'text-amber-800',
    hex: '#fffaf3',
    borderHex: '#fef3c7',
  },

  // --- Gradients ---
  {
    id: 'aurora',
    name: '은은한 오로라',
    category: 'gradient',
    bgClass: 'bg-gradient-to-br from-indigo-300 via-purple-300 to-pink-300',
    textColor: 'text-indigo-950',
    hex: '#c084fc', // fallback
    borderHex: '#e9d5ff',
    bgStyle: {
      backgroundImage: 'linear-gradient(135deg, #a5b4fc 0%, #c084fc 50%, #f472b6 100%)'
    }
  },
  {
    id: 'sunset',
    name: '노을빛 에어',
    category: 'gradient',
    bgClass: 'bg-gradient-to-br from-orange-300 to-rose-400',
    textColor: 'text-rose-950',
    hex: '#f43f5e',
    borderHex: '#fecdd3',
    bgStyle: {
      backgroundImage: 'linear-gradient(135deg, #fdba74 0%, #f472b6 100%)'
    }
  },
  {
    id: 'sweet',
    name: '달콤한 솜사탕',
    category: 'gradient',
    bgClass: 'bg-gradient-to-br from-cyan-200 to-pink-200',
    textColor: 'text-cyan-950',
    hex: '#bae6fd',
    borderHex: '#e0f2fe',
    bgStyle: {
      backgroundImage: 'linear-gradient(135deg, #a5f3fc 0%, #fbcfe8 100%)'
    }
  },
  {
    id: 'hologram',
    name: '디스코 홀로그램',
    category: 'gradient',
    bgClass: 'bg-gradient-to-br from-violet-100 via-indigo-100 to-emerald-100',
    textColor: 'text-slate-800',
    hex: '#f5f3ff',
    borderHex: '#ddd6fe',
    bgStyle: {
      backgroundImage: 'linear-gradient(45deg, #f5f3ff 0%, #e0e7ff 35%, #fae8ff 70%, #ecfdf5 100%)'
    }
  },

  // --- Patterns ---
  {
    id: 'checkerboard',
    name: '레트로 체크',
    category: 'pattern',
    bgClass: 'bg-zinc-100',
    textColor: 'text-zinc-800',
    hex: '#e4e4e7',
    borderHex: '#d4d4d8',
    bgStyle: {
      backgroundColor: '#f4f4f5',
      backgroundImage: 'repeating-conic-gradient(#f4f4f5 0% 25%, #e4e4e7 0% 50%)',
      backgroundSize: '24px 24px'
    }
  },
  {
    id: 'hearts',
    name: '러블리 핑크하트',
    category: 'pattern',
    bgClass: 'bg-rose-50',
    textColor: 'text-rose-700',
    hex: '#ffe4e6',
    borderHex: '#fda4af',
    bgStyle: {
      backgroundColor: '#fff1f2',
      backgroundImage: 'radial-gradient(#f43f5e 15%, transparent 16%), radial-gradient(#f43f5e 15%, transparent 16%)',
      backgroundSize: '16px 16px',
      backgroundPosition: '0 0, 8px 8px'
    }
  },
  {
    id: 'daisy',
    name: '빈티지 레몬',
    category: 'pattern',
    bgClass: 'bg-amber-50',
    textColor: 'text-amber-800',
    hex: '#fef3c7',
    borderHex: '#fde68a',
    bgStyle: {
      backgroundColor: '#fffbeb',
      backgroundImage: 'radial-gradient(#fbbf24 16%, transparent 17%), radial-gradient(#fbbf24 16%, transparent 17%)',
      backgroundSize: '20px 20px',
      backgroundPosition: '0 0, 10px 10px'
    }
  },
  {
    id: 'stars',
    name: '네이비 별나라',
    category: 'pattern',
    bgClass: 'bg-slate-900',
    textColor: 'text-indigo-200',
    hex: '#1e293b',
    borderHex: '#334155',
    bgStyle: {
      backgroundColor: '#0f172a',
      backgroundImage: 'radial-gradient(#ffffff 6%, transparent 8%), radial-gradient(#ffffff 4%, transparent 6%)',
      backgroundSize: '24px 24px',
      backgroundPosition: '0 0, 12px 12px'
    }
  }
];

export const VIRTUAL_BACKGROUNDS: VirtualBackground[] = [
  { id: 'none', name: '실제 배경', description: '원래 웹캠 화면' },
  { id: 'space', name: '프로 사진관 스튜디오', description: '인물이 돋보이는 차분하고 고급스러운 미니멀 스튜디오' },
  { id: 'park', name: '낭만 벚꽃 정원', description: '흐드러지게 핀 분홍빛 벚꽃이 흩날리는 야외 공원' },
  { id: 'city', name: '시티 야경과 보케', description: '은은하고 분위기 넘치는 도심 불빛과 로맨틱 보케 야경' },
  { id: 'beach', name: '황금빛 노을 해변', description: '바다 수평선 뒤로 노을이 붉게 물드는 낭만적인 해안가' },
  { id: 'room', name: '코지 감성 카페', description: '은은한 조명과 따뜻한 우드 감성이 느껴지는 아늑한 카페' },
];

export const PHOTO_FILTERS: PhotoFilter[] = [
  {
    id: 'none',
    name: '오리지널',
    filterClass: '',
    canvasFilter: 'none',
  },
  {
    id: 'bright',
    name: '화사하게',
    filterClass: 'brightness-110 contrast-105 saturate-110',
    canvasFilter: 'brightness(1.1) contrast(1.05) saturate(1.1)',
  },
  {
    id: 'vintage',
    name: '따뜻한 온기',
    filterClass: 'sepia-20 brightness-105 contrast-95 sepia-[0.15] hue-rotate-[-5deg]',
    canvasFilter: 'sepia(0.15) brightness(1.05) contrast(0.95)',
  },
  {
    id: 'cool',
    name: '차가운 대비',
    filterClass: 'contrast-110 saturate-90 brightness-95 hue-rotate-[5deg]',
    canvasFilter: 'contrast(1.1) saturate(0.9) brightness(0.95)',
  },
  {
    id: 'grayscale',
    name: '클래식 흑백',
    filterClass: 'grayscale contrast-115 brightness-105',
    canvasFilter: 'grayscale(1) contrast(1.15) brightness(1.05)',
  },
  {
    id: 'sepia',
    name: '레트로 세피아',
    filterClass: 'sepia contrast-90 brightness-95',
    canvasFilter: 'sepia(1) contrast(0.9) brightness(0.95)',
  }
];

export const PRESET_MEMOS = [
  '인생네컷',
  '우리의 청춘기록',
  '소중한 오늘 하루',
  '너와 함께한 시간',
  '기억하고 싶은 순간',
  'Romantic Day',
  'Happy Memories',
];
