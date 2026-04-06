export interface User {
	id: number
	telegram_id: number
	username: string | null
	first_name: string
	last_name: string | null
	photo_url: string | null
	stars_balance: number
	coins_balance: number
	total_earned: number
	created_at: string
}

export interface Breed {
	id: number
	name: string
	level: number
	price_stars: number
	income_multiplier: number
	special_ability: string | null
	image_url: string | null
	is_available: boolean
	unlock_requirement: string | null
}

export interface Kitten {
	id: number
	breed_id: number
	breed: Breed
	nickname: string
	income_per_hour: number
	last_fed_at: string
	fed_until: string
	is_fed: boolean
	collected_at: string | null
	accumulated_income: number
	created_at: string
}

export interface Transaction {
	id: number
	user_id: number
	type: 'buy' | 'feed' | 'collect' | 'exchange' | 'ad_reward' | 'withdraw'
	amount_stars: number
	amount_coins: number
	description: string
	created_at: string
}

export interface AdTask {
	id: number
	channel_name: string
	channel_url: string
	reward_amount: number
	status: 'pending' | 'subscribed' | 'verified' | 'claimed'
	verified_at: string | null
	claimed_at: string | null
}

export interface BalanceResponse {
	stars_balance: string | number
	coins_balance: string | number
	total_earned: string | number
	hourly_income: string | number
	kittens_count: number
}

export interface ShopResponse {
	breeds: Breed[]
}

export interface KittensResponse {
	kittens: Kitten[]
}

export interface TransactionsResponse {
	transactions: Transaction[]
	total: number
	page: number
	pages: number
}

export interface AdTasksResponse {
	tasks: AdTask[]
}

export interface ExchangeResponse {
	exchanged: string
	received: string
	rate: string
}

export interface TelegramWebAppUser {
	id: number
	first_name: string
	last_name?: string
	username?: string
	language_code?: string
	photo_url?: string
}

export interface TelegramWebApp {
	initData: string
	initDataUnsafe: {
		user?: TelegramWebAppUser
		query_id?: string
		auth_date?: number
		hash?: string
	}
	ready: () => void
	expand: () => void
	close: () => void
	showAlert: (message: string, callback?: () => void) => void
	showConfirm: (message: string, callback?: (confirmed: boolean) => void) => void
	openLink: (url: string, options?: { try_instant_view?: boolean }) => void
	openTelegramLink: (url: string) => void
	colorScheme: 'light' | 'dark'
	themeParams: Record<string, string>
	MainButton: {
		text: string
		color: string
		textColor: string
		isVisible: boolean
		show: () => void
		hide: () => void
		onClick: (callback: () => void) => void
		offClick: (callback: () => void) => void
	}
}

declare global {
	interface Window {
		Telegram?: {
			WebApp: TelegramWebApp
		}
	}
}
