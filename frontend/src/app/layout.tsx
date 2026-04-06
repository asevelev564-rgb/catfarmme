import type { Metadata } from 'next'
import './globals.css'
import Layout from '@/components/Layout'

export const metadata: Metadata = {
	title: 'Kitten Empire: Crypto-Farm',
	description: 'Idle-tycoon game with crypto kittens. Build your empire!'
}

export default function RootLayout({
	children
}: {
	children: React.ReactNode
}) {
	return (
		<html lang='en' className='dark'>
			<head>
				<script src='https://telegram.org/js/telegram-web-app.js' async />
				<meta name='viewport' content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no' />
				<meta name='theme-color' content='#0a0a0f' />
				<meta name='color-scheme' content='dark' />
			</head>
			<body className='bg-dark-bg text-white min-h-screen overscroll-none'>
				<Layout>{children}</Layout>
			</body>
		</html>
	)
}
