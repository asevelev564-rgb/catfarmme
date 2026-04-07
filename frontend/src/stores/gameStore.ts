import { create } from 'zustand'
import type {
	User,
	Kitten,
	Transaction,
	AdTask,
	BalanceResponse,
	Breed
} from '@/types'
import * as api from '@/lib/api'

interface GameState {
	user: User | null
	kittens: Kitten[]
	breeds: Breed[]
	starsBalance: number
	coinsBalance: number
	totalEarned: number
	hourlyIncome: number
	totalKittens: number
	transactions: Transaction[]
	transactionsTotal: number
	transactionsPage: number
	transactionsPages: number
	adTasks: AdTask[]
	isLoading: boolean
	isAuthenticated: boolean
	error: string | null
	set: (partial: Partial<GameState>) => void
	accumulateIncome: () => void

	login: () => Promise<void>
	fetchUserData: () => Promise<void>
	fetchKittens: () => Promise<void>
	fetchShop: () => Promise<void>
	buyKitten: (breedId: number) => Promise<void>
	feedKitten: (kittenId: number, cost?: number) => Promise<void>
	collectIncome: (kittenId?: number) => Promise<void>
	fetchBalance: () => Promise<void>
	fetchTransactions: (page?: number) => Promise<void>
	exchangeCoins: (amount: number, idempotencyKey?: string) => Promise<void>
	fetchAds: () => Promise<void>
	verifyAd: (taskId: number) => Promise<void>
	claimAd: (taskId: number) => Promise<void>
	clearError: () => void
	addStars: (amount: number) => void
}

export const useGameStore = create<GameState>((set, get) => ({
	set,
	user: null,
	kittens: [],
	breeds: [],
	starsBalance: 0,
	coinsBalance: 0,
	totalEarned: 0,
	hourlyIncome: 0,
	totalKittens: 0,
	transactions: [],
	transactionsTotal: 0,
	transactionsPage: 1,
	transactionsPages: 1,
	adTasks: [],
	isLoading: false,
	isAuthenticated: false,
	error: null,

	accumulateIncome: () => {
		const { kittens, coinsBalance } = get()
		let newCoins = coinsBalance
		let newTotal = 0
		const now = new Date()
		
		const updatedKittens = kittens.map(kitten => {
			const fedUntil = kitten.fed_until ? new Date(kitten.fed_until) : null
			const isFed = fedUntil && fedUntil > now
			
			if (isFed && kitten.income_per_hour) {
				const incomeThisSecond = kitten.income_per_hour / 3600
				newCoins += incomeThisSecond
				newTotal += incomeThisSecond
				return { 
					...kitten, 
					is_fed: true,
					accumulated_income: (kitten.accumulated_income || 0) + incomeThisSecond 
				}
			}
			return { ...kitten, is_fed: false }
		})
		
		set({ 
			coinsBalance: Math.floor(newCoins * 100) / 100,
			totalEarned: get().totalEarned + newTotal,
			kittens: updatedKittens
		})
	},

	login: async () => {
		set({ isLoading: true, error: null })
		try {
			console.log('[login] Starting login...')
			console.log('[login] Before verifyAuth')
			const response = await api.verifyAuth()
			console.log('[login] verifyAuth response:', response)
			console.log('[login] After verifyAuth success, user:', response.user)
			set({
				user: response.user as User,
				isAuthenticated: true,
				isLoading: false
			})
			console.log('[login] Calling fetchUserData...')
			await get().fetchUserData()
			console.log('[login] After fetchUserData success')
		} catch (err) {
			console.error('[login] Error in login flow:', err)
			console.log('[login] Catch block - setting demo mode state')
			if (err instanceof Error) {
				console.log('[login] Error message:', err.message)
			}
			set({
				starsBalance: 100,
				coinsBalance: 50,
				totalEarned: 0,
				hourlyIncome: 0,
				totalKittens: 0,
				kittens: [],
				isAuthenticated: false,
				isLoading: false,
				error: 'Demo mode - backend unavailable'
			})
			try {
				const shopRes = await api.getShop()
				set({ breeds: shopRes.breeds })
			} catch { }
			console.log('[login] Demo mode state set - starsBalance: 100, coinsBalance: 50')
		}
	},

		fetchUserData: async () => {
		set({ isLoading: true, error: null })
		try {
			console.log('[fetchUserData] Fetching user data...')
			const [balance, kittensRes, shopRes] = await Promise.all([
				api.getBalance(),
				api.getKittens(),
				api.getShop()
			])
			console.log('[fetchUserData] Balance response:', balance)
			console.log('[fetchUserData] Kittens response:', kittensRes)
			console.log('[fetchUserData] Shop response:', shopRes)
			const totalIncome = kittensRes.kittens.reduce(
				(sum, k) => sum + k.income_per_hour,
				0
			)
			set({
				starsBalance: Number(balance.stars_balance),
				coinsBalance: Number(balance.coins_balance),
				totalEarned: Number(balance.total_earned),
				hourlyIncome: Number(balance.hourly_income),
				totalKittens: balance.kittens_count,
				kittens: kittensRes.kittens,
				breeds: shopRes.breeds,
				isLoading: false
			})
		} catch (err) {
			console.error('[fetchUserData] Error:', err)
			if (err instanceof Error) {
				console.log('[fetchUserData] Error message:', err.message)
			}
			console.log('[fetchUserData] Will set error state, NOT demo mode')
			set({
				error: err instanceof Error ? err.message : 'Failed to fetch user data',
				isLoading: false
			})
		}
	},

	fetchKittens: async () => {
		try {
			const response = await api.getKittens()
			const totalIncome = response.kittens.reduce(
				(sum, k) => sum + (k.breed?.income_multiplier || 0),
				0
			)
			const kittensWithIncome = response.kittens.map(k => ({
				...k,
				income_per_hour: k.breed?.income_multiplier || 0
			}))
			set({
				kittens: kittensWithIncome,
				hourlyIncome: totalIncome,
				totalKittens: response.kittens.length
			})
		} catch (err) {
			const currentKittens = get().kittens
			if (currentKittens.length > 0) {
				const income = currentKittens.reduce((sum, k) => sum + (k.income_per_hour || 0), 0)
				set({ hourlyIncome: income, totalKittens: currentKittens.length })
			}
		}
	},

	fetchShop: async () => {
		try {
			const response = await api.getShop()
			set({ breeds: response.breeds })
		} catch (err) {
		const mockBreeds = [
			{ id: 1, level: 1, name: 'Дворовый Васька', price_stars: 5, income_multiplier: 10.0, special_ability: 'Бесплатный при старте', description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 2, level: 2, name: 'Рыжий Хулиган', price_stars: 25, income_multiplier: 15.0, special_ability: 'Нужен для разблокировки заданий', description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 3, level: 3, name: 'Британский Шортхейр', price_stars: 75, income_multiplier: 22.0, special_ability: null, description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 4, level: 4, name: 'Сиамский Мастер', price_stars: 150, income_multiplier: 30.0, special_ability: 'Скидка на корм 5%', description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 5, level: 5, name: 'Русская Голубая', price_stars: 300, income_multiplier: 45.0, special_ability: null, description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 6, level: 6, name: 'Мейн-кун Гигант', price_stars: 600, income_multiplier: 70.0, special_ability: 'Повышенный шанс на Золотую Какаху', description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 7, level: 7, name: 'Сфинкс-Философ', price_stars: 1200, income_multiplier: 100.0, special_ability: null, description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 8, level: 8, name: 'Бенгальский Охотник', price_stars: 2500, income_multiplier: 150.0, special_ability: 'Генерирует бонус за рефералов', description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 9, level: 9, name: 'Шотландский Вислоухий', price_stars: 5000, income_multiplier: 250.0, special_ability: null, description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 10, level: 10, name: 'Персидский Шейх', price_stars: 10000, income_multiplier: 450.0, special_ability: 'Требует премиум-корм', description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 11, level: 11, name: 'Абиссинский Бегун', price_stars: 25000, income_multiplier: 800.0, special_ability: null, description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 12, level: 12, name: 'Саванна-Элита', price_stars: 50000, income_multiplier: 1500.0, special_ability: null, description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 13, level: 13, name: 'Кот-Киборг', price_stars: 100000, income_multiplier: 2800.0, special_ability: 'Защита от кражи ресурсов', description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 14, level: 14, name: 'Галактический Леопард', price_stars: 250000, income_multiplier: 6000.0, special_ability: null, description: '', image_url: null, is_available: true, unlock_requirement: null },
			{ id: 15, level: 15, name: 'Владыка Вселенной', price_stars: 500000, income_multiplier: 15000.0, special_ability: 'Доля от общего фонда игры (0.1%)', description: '', image_url: null, is_available: true, unlock_requirement: null }
		]
			set({ breeds: mockBreeds })
		}
	},

	buyKitten: async (breedId: number) => {
		console.log('[buyKitten] Starting purchase for breedId:', breedId)
		const breed = get().breeds.find(b => b.id === breedId)
		if (!breed) {
			console.error('[buyKitten] Breed not found:', breedId)
			return
		}
		console.log('[buyKitten] Breed found:', breed.name, 'price:', breed.price_stars)

		const currentStars = get().starsBalance
		console.log('[buyKitten] Current stars:', currentStars, 'needed:', breed.price_stars)
		if (currentStars < breed.price_stars) {
			set({ error: 'Недостаточно Stars' })
			return
		}

		const newKitten = {
			id: Date.now(),
			breed_id: breedId,
			nickname: breed.name,
			is_fed: true,
			breed: breed,
			income_per_hour: breed.income_multiplier,
			last_fed_at: new Date().toISOString(),
			fed_until: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
			collected_at: null,
			accumulated_income: 0,
			created_at: new Date().toISOString()
		}
		
		const currentKittens = get().kittens
		const newKittens = [...currentKittens, newKitten]
		const newHourlyIncome = newKittens.reduce((sum, k) => sum + (k.income_per_hour || 0), 0)
		
		set({ 
			kittens: newKittens,
			totalKittens: newKittens.length,
			hourlyIncome: newHourlyIncome,
			starsBalance: currentStars - breed.price_stars,
			error: null
		})
	},

	feedKitten: async (kittenId: number, cost: number = 0) => {
		const kittenIndex = get().kittens.findIndex(k => k.id === kittenId)
		if (kittenIndex === -1) return

		const originalCoins = get().coinsBalance
		const originalKittens = [...get().kittens]
		const fedUntil = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
		
		const updatedKittens = [...get().kittens]
		updatedKittens[kittenIndex] = {
			...updatedKittens[kittenIndex],
			is_fed: true,
			fed_until: fedUntil,
			last_fed_at: new Date().toISOString()
		}
		set({ 
			kittens: updatedKittens, 
			coinsBalance: originalCoins - cost,
			error: null 
		})

		try {
			const updatedKitten = await api.feedKitten(kittenId)
			const kittens = [...get().kittens]
			kittens[kittenIndex] = updatedKitten
			set({ kittens })
			await get().fetchBalance()
		} catch (err) {
			set({
				error: err instanceof Error ? err.message : 'Failed to feed kitten',
				kittens: originalKittens
			})
		}
	},

	collectIncome: async (kittenId?: number) => {
		const originalBalance = get().coinsBalance
		const originalKittens = [...get().kittens]

		if (kittenId) {
			const kitten = get().kittens.find(k => k.id === kittenId)
			if (kitten && kitten.accumulated_income > 0) {
				set({
					coinsBalance: originalBalance + kitten.accumulated_income,
					kittens: get().kittens.map(k =>
						k.id === kittenId
							? { ...k, accumulated_income: 0, collected_at: new Date().toISOString() }
							: k
					)
				})
			}
		} else {
			const totalAccumulated = get().kittens.reduce(
				(sum, k) => sum + k.accumulated_income,
				0
			)
			if (totalAccumulated > 0) {
				set({
					coinsBalance: originalBalance + totalAccumulated,
					kittens: get().kittens.map(k => ({
						...k,
						accumulated_income: 0,
						collected_at: new Date().toISOString()
					}))
				})
			}
		}

		set({ error: null })

		try {
			await api.collectIncome(kittenId)
			await get().fetchBalance()
		} catch (err) {
			set({
				error: err instanceof Error ? err.message : 'Failed to collect income',
				coinsBalance: originalBalance,
				kittens: originalKittens
			})
		}
	},

	fetchBalance: async () => {
		try {
			console.log('[fetchBalance] Fetching balance from API...')
			const balance = await api.getBalance()
			console.log('[fetchBalance] Response:', balance)
			set({
				starsBalance: Number(balance.stars_balance),
				coinsBalance: Number(balance.coins_balance),
				totalEarned: Number(balance.total_earned),
				hourlyIncome: Number(balance.hourly_income),
				totalKittens: balance.kittens_count
			})
		} catch (err) {
			console.error('[fetchBalance] Error:', err)
			set({ error: err instanceof Error ? err.message : 'Failed to fetch balance' })
		}
	},

	fetchTransactions: async (page = 1) => {
		try {
			const response = await api.getTransactions(page)
			set({
				transactions: response.transactions,
				transactionsTotal: response.total,
				transactionsPage: response.page,
				transactionsPages: response.pages
			})
		} catch (err) {
			set({ error: err instanceof Error ? err.message : 'Failed to fetch transactions' })
		}
	},

	exchangeCoins: async (amount: number, idempotencyKey?: string) => {
		const currentCoins = get().coinsBalance
		const currentStars = get().starsBalance
		console.log('[exchangeCoins] Starting exchange:', { amount, currentCoins, currentStars })

		if (amount <= 0) {
			set({ error: 'Введите количество' })
			console.log('[exchangeCoins] Error: amount <= 0')
			return
		}

		if (amount > currentCoins) {
			set({ error: 'Недостаточно Coins' })
			console.log('[exchangeCoins] Error: insufficient coins')
			return
		}

		const starsReceived = Math.floor(amount / 100)

		if (starsReceived < 1) {
			set({ error: 'Минимум 100 Coins для обмена' })
			console.log('[exchangeCoins] Error: minimum 100 coins required')
			return
		}

		set({
			coinsBalance: currentCoins - amount,
			starsBalance: currentStars + starsReceived,
			error: null
		})
		console.log('[exchangeCoins] Optimistic update applied:', { newCoins: currentCoins - amount, newStars: currentStars + starsReceived })

		try {
			await api.exchangeCoins(amount, idempotencyKey)
			console.log('[exchangeCoins] API call succeeded')
			await get().fetchBalance()
		} catch (err) {
			const errorMessage = err instanceof Error ? err.message : 'Exchange failed'
			console.log('[exchangeCoins] API call failed:', errorMessage)
			set({ error: errorMessage })
			throw new Error(errorMessage)
		}
	},

	fetchAds: async () => {
		try {
			const response = await api.getAdTasks()
			set({ adTasks: response.tasks })
		} catch (err) {
			set({ error: err instanceof Error ? err.message : 'Failed to fetch tasks' })
		}
	},

	verifyAd: async (taskId: number) => {
		const originalTasks = [...get().adTasks]
		set({
			adTasks: get().adTasks.map(t =>
				t.id === taskId ? { ...t, status: 'subscribed' as const } : t
			),
			error: null
		})

		try {
			const updatedTask = await api.verifyAd(taskId)
			set({
				adTasks: get().adTasks.map(t =>
					t.id === taskId ? updatedTask : t
				)
			})
		} catch (err) {
			set({
				error: err instanceof Error ? err.message : 'Verification failed',
				adTasks: originalTasks
			})
		}
	},

	claimAd: async (taskId: number) => {
		const task = get().adTasks.find(t => t.id === taskId)
		if (!task || task.status !== 'verified') return

		const originalTasks = [...get().adTasks]
		const originalCoins = get().coinsBalance

		set({
			adTasks: get().adTasks.map(t =>
				t.id === taskId ? { ...t, status: 'claimed' as const } : t
			),
			coinsBalance: originalCoins + task.reward_amount,
			error: null
		})

		try {
			await api.claimAd(taskId)
			await get().fetchBalance()
		} catch (err) {
			set({
				error: err instanceof Error ? err.message : 'Claim failed',
				adTasks: originalTasks,
				coinsBalance: originalCoins
			})
		}
	},

	clearError: () => set({ error: null }),

	addStars: (amount: number) => {
		set({ starsBalance: get().starsBalance + amount })
	}
}))
