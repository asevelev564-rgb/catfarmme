'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { href: '/', icon: '🏠', label: 'Главная' },
  { href: '/kennel', icon: '🐱', label: 'Питомник' },
  { href: '/shop', icon: '🛒', label: 'Магазин' },
  { href: '/tasks', icon: '📊', label: 'Задания' },
  { href: '/balance', icon: '💰', label: 'Баланс' }
]

export default function BottomNav() {
  const pathname = usePathname()
  
  return (
    <motion.nav 
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 right-0 bg-dark-card/95 backdrop-blur-lg border-t border-neon-purple/30 px-2 py-2 z-50"
    >
      <div className="flex justify-around items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
                isActive 
                  ? 'text-neon-cyan bg-neon-cyan/10' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
<motion.span 
                				whileTap={{ scale: 0.9 }}
               	>
                	{item.icon}
               	</motion.span>
              <span className="text-[10px] font-medium">{item.label}</span>
              {isActive && (
                <motion.div 
                  layoutId="nav-indicator"
                  className="absolute -top-px w-8 h-0.5 bg-neon-cyan rounded-full"
                />
              )}
            </Link>
          )
        })}
      </div>
    </motion.nav>
  )
}
