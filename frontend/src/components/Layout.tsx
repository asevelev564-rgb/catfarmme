'use client'

import { useEffect, useState } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { ready, expand } from '@/lib/telegram'
import Navigation from '@/components/ui/BottomNav'
import ToastContainer from '@/components/ui/Toast'
import OnboardingModal from '@/components/ui/OnboardingModal'

export default function Layout({ children }: { children: React.ReactNode }) {
	const { login, isLoading, starsBalance, coinsBalance, error } = useGameStore()
	const [showOnboarding, setShowOnboarding] = useState(true)

	useEffect(() => {
		ready()
		expand()
		
		login().catch(() => {
			console.log('Running in demo mode')
		})
	}, [login])

	useEffect(() => {
		console.log('[Layout] State updated:', { starsBalance, coinsBalance, isLoading, error })
	}, [starsBalance, coinsBalance, isLoading, error])

	const closeOnboarding = () => {
		setShowOnboarding(false)
		localStorage.setItem('onboarding_seen_v1', 'true')
	}

	useEffect(() => {
		const seen = localStorage.getItem('onboarding_seen_v1')
		if (seen === 'true') {
			setShowOnboarding(false)
		}
	}, [])

	if (isLoading) {
		return (
			<div className="min-h-screen bg-gradient-to-b from-sky-200 to-green-200 flex items-center justify-center">
				<div className="flex flex-col items-center gap-4">
					<div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
					<p className="text-purple-700 font-bold">Загрузка...</p>
				</div>
			</div>
		)
	}

	return (
		<div className="min-h-screen bg-gradient-to-b from-sky-200 to-green-200 text-gray-800">
			<main className="pb-20">
				{children}
			</main>
			<Navigation />
			<ToastContainer />
			<OnboardingModal isOpen={showOnboarding} onClose={closeOnboarding} />
		</div>
	)
}