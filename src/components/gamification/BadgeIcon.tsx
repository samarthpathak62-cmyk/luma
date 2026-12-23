import {
  type LucideIcon,
  Bookmark,
  CalendarCheck,
  Crown,
  Film,
  Flame,
  Lock,
  Star,
  Target,
  Trophy,
} from 'lucide-react';

import type { BadgeShape } from '@/lib/gamification-core';

const ICONS: Record<string, LucideIcon> = {
  Star,
  Film,
  Bookmark,
  CalendarCheck,
  Flame,
  Target,
  Crown,
  Trophy,
};

const CLIP: Record<BadgeShape, string | undefined> = {
  circle: undefined,
  hex: 'polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%)',
  shield: 'polygon(50% 0%, 100% 12%, 100% 58%, 50% 100%, 0% 58%, 0% 12%)',
  diamond: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
  star: 'polygon(50% 0%, 62% 34%, 98% 35%, 69% 56%, 80% 91%, 50% 70%, 20% 91%, 31% 56%, 2% 35%, 38% 34%)',
  octagon:
    'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)',
};

const RING = [
  'from-zinc-600 to-zinc-700',
  'from-amber-700 to-orange-900', // bronze
  'from-slate-200 to-slate-400', // silver
  'from-yellow-200 to-yellow-500', // gold
];

export default function BadgeIcon({
  icon,
  shape,
  accent,
  tier,
  size = 64,
  title,
}: {
  icon: string;
  shape: BadgeShape;
  accent: string;
  /** 0 locked, 1 bronze, 2 silver, 3 gold */
  tier: number;
  size?: number;
  title?: string;
}) {
  const Icon = ICONS[icon] || Star;
  const clip = CLIP[shape];
  const locked = tier <= 0;
  const round = shape === 'circle' ? 'rounded-full' : '';
  const inner = Math.round(size * 0.84);
  return (
    <div
      title={title}
      className={`relative inline-flex shrink-0 items-center justify-center bg-gradient-to-br ${RING[Math.max(0, Math.min(3, tier))]} ${round}`}
      style={{ width: size, height: size, clipPath: clip }}
    >
      <div
        className={`flex items-center justify-center bg-gradient-to-br ${
          locked ? 'from-zinc-800 to-zinc-900' : accent
        } ${round}`}
        style={{ width: inner, height: inner, clipPath: clip }}
      >
        {locked ? (
          <Lock
            className='text-zinc-500'
            style={{ width: size * 0.3, height: size * 0.3 }}
          />
        ) : (
          <Icon
            className='text-white drop-shadow'
            style={{ width: size * 0.4, height: size * 0.4 }}
          />
        )}
      </div>
    </div>
  );
}
