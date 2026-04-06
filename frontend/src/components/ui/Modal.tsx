'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { ReactNode, useEffect } from 'react'

interface ModalProps {
	isOpen: boolean
	onClose: () => void
	children: ReactNode
	title?: string
}

export default function Modal({ isOpen, onClose, children, title }: ModalProps) {
	useEffect(() => {
		if (isOpen) {
			document.body.style.overflow = 'hidden'
		} else {
			document.body.style.overflow = ''
		}
		return () => {
			document.body.style.overflow = ''
		}
	}, [isOpen])

	return (
		<AnimatePresence>
			{isOpen && (
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					className='fixed inset-0 z-50 flex items-center justify-center p-4'
					onClick={onClose}
				>
					<div className='absolute inset-0 bg-black/60 backdrop-blur-sm' />
					<motion.div
						initial={{ scale: 0.9, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						exit={{ scale: 0.9, opacity: 0 }}
						transition={{ type: 'spring', damping: 20 }}
						onClick={(e) => e.stopPropagation()}
						className='relative w-full max-w-md bg-dark-card/95 backdrop-blur-xl rounded-2xl border border-white/10 p-6 shadow-2xl'
					>
						<button
							onClick={onClose}
							className='absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 text-gray-400 hover:text-white hover:bg-white/20 transition-colors'
						>
							✕
						</button>
						{title && (
							<h2 className='text-xl font-bold text-white mb-4 pr-8'>{title}</h2>
						)}
						{children}
					</motion.div>
				</motion.div>
			)}
		</AnimatePresence>
	)
}
