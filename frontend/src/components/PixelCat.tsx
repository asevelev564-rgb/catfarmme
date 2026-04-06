'use client'

import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'

type CatState = 'idle' | 'walk' | 'sit' | 'sleep' | 'happy' | 'eat'

interface PixelCatProps {
  level?: number
  breed?: number
  state?: CatState
  size?: number
  className?: string
}

const catColors: Record<number, { body: string; bodyLight: string; ears: string; eyes: string; name: string; accent?: string }> = {
  1: { body: '#FF8C42', bodyLight: '#FFB066', ears: '#FF8C42', eyes: '#2D1B0E', name: 'Дворовый' },
  2: { body: '#E85D04', bodyLight: '#F48C06', ears: '#DC2F02', eyes: '#1A0F0A', name: 'Рыжик', accent: '#stripes' },
  3: { body: '#4A5568', bodyLight: '#718096', ears: '#4A5568', eyes: '#F6E05E', name: 'Британец' },
  4: { body: '#F5E6D3', bodyLight: '#E8D5C4', ears: '#8B4513', eyes: '#4169E1', name: 'Сиамец', accent: '#points' },
  5: { body: '#90A4AE', bodyLight: '#B0BEC5', ears: '#90A4AE', eyes: '#2D1B0E', name: 'Голубая' },
  6: { body: '#8B5A2B', bodyLight: '#A0522D', ears: '#D2691E', eyes: '#FFD700', name: 'Мейн-кун', accent: '#fluffy' },
  7: { body: '#FFECD2', bodyLight: '#FCB69F', ears: '#FFECD2', eyes: '#FF8C00', name: 'Сфинкс' },
  8: { body: '#FFD700', bodyLight: '#FFA500', ears: '#FF8C00', eyes: '#2D1B0E', name: 'Бенгалец', accent: '#spots' },
  9: { body: '#9B7ED9', bodyLight: '#B794F6', ears: '#8B5CF6', eyes: '#FF1493', name: 'Шотландец', accent: '#folded' },
  10: { body: '#FFFFFF', bodyLight: '#F7F7F7', ears: '#E8E8E8', eyes: '#4169E1', name: 'Перс', accent: '#crown' },
  11: { body: '#CD853F', bodyLight: '#DAA520', ears: '#8B4513', eyes: '#2D1B0E', name: 'Абиссинец', accent: '#ticked' },
  12: { body: '#32CD32', bodyLight: '#228B22', ears: '#006400', eyes: '#00FF7F', name: 'Саванна', accent: '#spots' },
  13: { body: '#00CED1', bodyLight: '#40E0D0', ears: '#008B8B', eyes: '#FF00FF', name: 'Киборг', accent: '#robot' },
  14: { body: '#9932CC', bodyLight: '#BA55D3', ears: '#8B008B', eyes: '#00FFFF', name: 'Галактик', accent: '#wings' },
  15: { body: '#FFD700', bodyLight: '#FFF700', ears: '#FFA500', eyes: '#FF4500', name: 'Владыка', accent: '#glow' },
}

export default function PixelCat({ level = 1, breed, state = 'idle', size = 64, className = '' }: PixelCatProps) {
  const effectiveLevel = breed ?? level
  const [frame, setFrame] = useState(0)
  const colors = catColors[effectiveLevel] || catColors[1]
  
  useEffect(() => {
    const interval = setInterval(() => {
      setFrame(f => (f + 1) % 4)
    }, state === 'walk' ? 150 : state === 'eat' ? 200 : 400)
    return () => clearInterval(interval)
  }, [state])

  const bounce = state === 'idle' || state === 'happy' ? { y: [0, -3, 0] } : {}
  const bounceTransition = { repeat: Infinity, duration: state === 'happy' ? 0.4 : 1.5 }

  return (
    <motion.div
      className={className}
      animate={bounce}
      transition={bounceTransition}
    >
      <svg width={size} height={size} viewBox="0 0 48 48" style={{ imageRendering: 'pixelated' }}>
        {/* Background glow for high level cats */}
        {effectiveLevel >= 10 && (
          <circle cx="24" cy="24" r="22" fill={colors.body} opacity="0.15" />
        )}
        
        {/* Shadow */}
        <ellipse cx="24" cy="44" rx="14" ry="4" fill="rgba(0,0,0,0.15)" />
        
        {/* Tail */}
        {state !== 'sit' && (
          <motion.path
            d="M6 32 Q2 26 4 20 Q6 14 12 18"
            stroke={colors.body}
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            animate={state === 'idle' ? { d: ['M6 32 Q2 26 4 20 Q6 14 12 18', 'M6 32 Q0 24 2 18 Q4 12 12 16', 'M6 32 Q2 26 4 20 Q6 14 12 18'] } : {}}
            transition={{ repeat: Infinity, duration: 1.2 }}
          />
        )}
        
        {/* Body */}
        <ellipse cx="24" cy="32" rx="14" ry="11" fill={colors.body} />
        <ellipse cx="24" cy="32" rx="10" ry="7" fill={colors.bodyLight} opacity="0.4" />
        
        {/* Pattern/Accent */}
        {colors.accent === '#spots' && (
          <>
            <circle cx="18" cy="30" r="2.5" fill={colors.ears} opacity="0.7" />
            <circle cx="30" cy="28" r="2" fill={colors.ears} opacity="0.7" />
            <circle cx="24" cy="36" r="1.5" fill={colors.ears} opacity="0.7" />
          </>
        )}
        {colors.accent === '#stripes' && (
          <>
            <path d="M20 22 L20 28" stroke={colors.ears} strokeWidth="2" />
            <path d="M24 21 L24 28" stroke={colors.ears} strokeWidth="2" />
            <path d="M28 22 L28 28" stroke={colors.ears} strokeWidth="2" />
          </>
        )}
        
        {/* Head */}
        <circle cx="24" cy="18" r="12" fill={colors.body} />
        <circle cx="24" cy="18" r="8" fill={colors.bodyLight} opacity="0.35" />
        
        {/* Ears */}
        <path d="M14 10 L12 2 L18 6 Z" fill={colors.body} />
        <path d="M34 10 L36 2 L30 6 Z" fill={colors.body} />
        <path d="M15 8 L14 4 L17 6 Z" fill={colors.bodyLight} />
        <path d="M33 8 L34 4 L31 6 Z" fill={colors.bodyLight} />
        
        {/* Folded ears for Scottish */}
        {colors.accent === '#folded' && (
          <>
            <path d="M12 8 Q14 5 16 8" stroke={colors.body} strokeWidth="3" fill="none" />
            <path d="M32 8 Q34 5 36 8" stroke={colors.body} strokeWidth="3" fill="none" />
          </>
        )}
        
        {/* Eyes */}
        {state === 'sleep' ? (
          <>
            <path d="M17 16 Q19 18 21 16" stroke="#333" strokeWidth="2" fill="none" />
            <path d="M27 16 Q29 18 31 16" stroke="#333" strokeWidth="2" fill="none" />
          </>
        ) : state === 'eat' ? (
          <>
            <ellipse cx="19" cy="16" rx="4" ry="4" fill="white" />
            <ellipse cx="29" cy="16" rx="4" ry="4" fill="white" />
            <ellipse cx="19" cy="16" rx="2" ry="2" fill={colors.eyes} />
            <ellipse cx="29" cy="16" rx="2" ry="2" fill={colors.eyes} />
            <circle cx="18" cy="15" r="1.5" fill="white" />
            <circle cx="28" cy="15" r="1.5" fill="white" />
          </>
        ) : (
          <>
            <ellipse cx="19" cy="16" rx="4" ry="4" fill="white" />
            <ellipse cx="29" cy="16" rx="4" ry="4" fill="white" />
            <ellipse cx="19" cy="16" rx="2" ry="3" fill={colors.eyes} />
            <ellipse cx="29" cy="16" rx="2" ry="3" fill={colors.eyes} />
            <circle cx="18" cy="15" r="1.5" fill="white" />
            <circle cx="28" cy="15" r="1.5" fill="white" />
          </>
        )}
        
        {/* Robot eye for cyborg */}
        {colors.accent === '#robot' && (
          <rect x="26" y="15" width="5" height="3" fill="#FF00FF" />
        )}
        
        {/* Point colors for Siamese */}
        {colors.accent === '#points' && (
          <>
            <ellipse cx="19" cy="16" rx="2" ry="2" fill="#8B4513" />
            <ellipse cx="29" cy="16" rx="2" ry="2" fill="#8B4513" />
          </>
        )}
        
        {/* Nose */}
        <ellipse cx="24" cy="20" rx="3" ry="2" fill="#FF69B4" />
        
        {/* Mouth */}
        <path d="M21 22 Q24 25 27 22" stroke="#333" strokeWidth="1.5" fill="none" />
        
        {/* Whiskers */}
        <line x1="12" y1="20" x2="4" y2="18" stroke="#333" strokeWidth="1" />
        <line x1="12" y1="21" x2="4" y2="21" stroke="#333" strokeWidth="1" />
        <line x1="12" y1="22" x2="4" y2="24" stroke="#333" strokeWidth="1" />
        <line x1="36" y1="20" x2="44" y2="18" stroke="#333" strokeWidth="1" />
        <line x1="36" y1="21" x2="44" y2="21" stroke="#333" strokeWidth="1" />
        <line x1="36" y1="22" x2="44" y2="24" stroke="#333" strokeWidth="1" />
        
        {/* Paws */}
        {state === 'walk' ? (
          <>
            <motion.ellipse cx="18" cy="42" rx="4" ry="3" fill={colors.body} animate={{ cy: [42, 39, 42] }} transition={{ repeat: Infinity, duration: 0.25 }} />
            <motion.ellipse cx="30" cy="42" rx="4" ry="3" fill={colors.body} animate={{ cy: [42, 39, 42] }} transition={{ repeat: Infinity, duration: 0.25, delay: 0.125 }} />
          </>
        ) : state === 'sit' ? (
          <>
            <ellipse cx="18" cy="40" rx="5" ry="3" fill={colors.body} />
            <ellipse cx="30" cy="40" rx="5" ry="3" fill={colors.body} />
          </>
        ) : (
          <>
            <ellipse cx="18" cy="42" rx="4" ry="3" fill={colors.body} />
            <ellipse cx="30" cy="42" rx="4" ry="3" fill={colors.body} />
          </>
        )}
        
        {/* Crown for high levels */}
        {effectiveLevel >= 15 && (
          <polygon points="24,0 20,6 22,6 18,12 26,12 28,6 30,6" fill="#FFD700" stroke="#FFA500" strokeWidth="1" />
        )}
        {effectiveLevel >= 10 && effectiveLevel < 15 && (
          <polygon points="24,2 21,7 27,7" fill="#C0C0C0" />
        )}
        
        {/* Glow effect for lord */}
        {colors.accent === '#glow' && (
          <>
            <circle cx="24" cy="18" r="14" fill="none" stroke="#FFD700" strokeWidth="2" opacity="0.3" />
            <circle cx="24" cy="32" r="16" fill="none" stroke="#FFD700" strokeWidth="2" opacity="0.2" />
          </>
        )}
        
        {/* Wings for galactic */}
        {colors.accent === '#wings' && (
          <>
            <path d="M6 20 Q0 16 2 24 Q4 20 6 20" fill="#9932CC" opacity="0.7" />
            <path d="M42 20 Q48 16 46 24 Q44 20 42 20" fill="#9932CC" opacity="0.7" />
          </>
        )}
        
        {/* Food bowl when eating */}
        {state === 'eat' && (
          <>
            <ellipse cx="24" cy="44" rx="6" ry="2" fill="#8B4513" />
            <ellipse cx="24" cy="43" rx="5" ry="1.5" fill="#FFD700" />
          </>
        )}
      </svg>
    </motion.div>
  )
}