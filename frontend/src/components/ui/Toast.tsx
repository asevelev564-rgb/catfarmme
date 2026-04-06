'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useCallback } from 'react'

type ToastType = 'success' | 'error' | 'info'

interface ToastMessage {
	id: string
	type: ToastType
	message: string
}

interface ToastProps {
	type: ToastType
	message: string
	onDismiss: () => void
}

const styles = {
	success: 'bg-green-200 border-green-500 text-green-700',
	error: 'bg-red-200 border-red-500 text-red-700',
	info: 'bg-blue-200 border-blue-500 text-blue-700'
}

const icons = {
	success: '✓',
	error: '✕',
	info: 'ℹ'
}

function Toast({ type, message, onDismiss }: ToastProps) {
	useEffect(() => {
		const timer = setTimeout(onDismiss, 1500)
		return () => clearTimeout(timer)
	}, [onDismiss])

	return (
		<motion.div
			initial={{ x: '100%', opacity: 0 }}
			animate={{ x: 0, opacity: 1 }}
			exit={{ x: '100%', opacity: 0 }}
			transition={{ type: 'spring', damping: 20 }}
			className={`
				flex items-center gap-3 px-4 py-3 rounded-lg border backdrop-blur-xl
				${styles[type]}
			`}
		>
			<span className='text-lg font-bold'>{icons[type]}</span>
			<span className='text-sm font-medium'>{message}</span>
			<button onClick={onDismiss} className='ml-2 opacity-60 hover:opacity-100'>
				✕
			</button>
		</motion.div>
	)
}

let toastHandler: ((type: ToastType, message: string) => void) | null = null

export function toast(type: ToastType, message: string) {
	toastHandler?.(type, message)
}

export default function ToastContainer() {
	const [toasts, setToasts] = useState<ToastMessage[]>([])

	const addToast = useCallback((type: ToastType, message: string) => {
		setToasts((prev) => {
			const newToasts = [...prev]
			if (newToasts.length >= 3) {
				newToasts.shift()
			}
			newToasts.push({ id: Math.random().toString(36).slice(2), type, message })
			return newToasts
		})
	}, [])

	const removeToast = useCallback((id: string) => {
		setToasts((prev) => prev.filter((t) => t.id !== id))
	}, [])

	useEffect(() => {
		toastHandler = addToast
		return () => {
			toastHandler = null
		}
	}, [addToast])

	return (
		<div className='fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none'>
			<AnimatePresence>
				{toasts.map((t) => (
					<div key={t.id} className='pointer-events-auto'>
						<Toast
							type={t.type}
							message={t.message}
							onDismiss={() => removeToast(t.id)}
						/>
					</div>
				))}
			</AnimatePresence>
		</div>
	)
}
