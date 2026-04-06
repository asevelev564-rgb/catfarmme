import type { Config } from 'tailwindcss'

const config: Config = {
	content: [
		'./src/pages/**/*.{js,ts,jsx,tsx,mdx}',
		'./src/components/**/*.{js,ts,jsx,tsx,mdx}',
		'./src/app/**/*.{js,ts,jsx,tsx,mdx}'
	],
	theme: {
		extend: {
			colors: {
				'neon-pink': '#ff00ff',
				'neon-cyan': '#00f5ff',
				'neon-purple': '#8b5cf6',
				'neon-green': '#00ff88',
				'dark-bg': '#0a0a0f',
				'dark-card': '#12121a',
				'dark-surface': '#1a1a2e',
				'cat-orange': '#FF8C42',
				'cat-ginger': '#E85D04',
				'cat-blue': '#90A4AE',
				'cat-gold': '#FFD700',
				'cat-cream': '#FFECD2',
				'cat-purple': '#9932CC',
				'cat-pink': '#FF69B4',
				'cat-teal': '#00CED1',
				'bg-sky': '#87CEEB',
				'bg-grass': '#98FB98',
				'bg-sun': '#FFD700',
				'happy-yellow': '#FFE135',
				'cute-pink': '#FFB6C1',
				'soft-blue': '#ADD8E6'
			},
			animation: {
				'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
				'float': 'float 3s ease-in-out infinite',
				'shimmer': 'shimmer 2s linear infinite'
			},
			keyframes: {
				'pulse-glow': {
					'0%, 100%': { opacity: '1' },
					'50%': { opacity: '0.5' }
				},
				'float': {
					'0%, 100%': { transform: 'translateY(0px)' },
					'50%': { transform: 'translateY(-10px)' }
				},
				'shimmer': {
					'0%': { transform: 'translateX(-100%)' },
					'100%': { transform: 'translateX(100%)' }
				}
			}
		}
	},
	plugins: []
}

export default config
