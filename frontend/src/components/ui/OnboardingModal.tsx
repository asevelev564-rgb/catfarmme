'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'

interface OnboardingModalProps {
  isOpen: boolean
  onClose: () => void
}

const steps = [
  {
    title: 'Добро пожаловать в Kitten Empire! 🐱',
    content: 'Ты становишься владельцем крипто-фермы, где милые котики зарабатывают для тебя монеты!',
    icon: '🐱'
  },
  {
    title: 'Покупай котиков 🛒',
    content: 'В магазине доступно 15 пород котиков. Чем дороже порода - тем выше её уровень!',
    icon: '🛒'
  },
  {
    title: 'Корми котиков 🍖',
    content: 'Котики должны быть накормлены, чтобы зарабатывать. Голодный котик не приносит доход! Корм действует 24 часа.',
    icon: '🍖'
  },
  {
    title: 'Собирай доход 💰',
    content: 'В питомнике нажми "Собрать" на каждом котике чтобы получить заработанные Coins.',
    icon: '💰'
  },
  {
    title: 'Кристаллы 💎',
    content: 'Кристаллы - премиум валюта игры! Получай их за выполнение заданий. На них можно покупать редких котиков и премиум корм!',
    icon: '💎'
  }
]

export default function OnboardingModal({ isOpen, onClose }: OnboardingModalProps) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (isOpen) {
      setStep(0)
    }
  }, [isOpen])

  const nextStep = () => {
    if (step < steps.length - 1) {
      setStep(step + 1)
    } else {
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 50 }}
          className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          <div className="text-6xl text-center mb-4">{steps[step].icon}</div>
          <h2 className="text-xl font-bold text-purple-800 text-center mb-3">
            {steps[step].title}
          </h2>
          <p className="text-purple-600 text-center mb-6">
            {steps[step].content}
          </p>
          <div className="flex justify-between items-center">
            <span className="text-purple-400 text-sm">
              {step + 1} / {steps.length}
            </span>
            <button
              onClick={nextStep}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-bold"
            >
              {step === steps.length - 1 ? 'Начать играть!' : 'Далее →'}
            </button>
          </div>
          <div className="flex gap-2 mt-4 justify-center">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full ${i === step ? 'bg-purple-500' : 'bg-purple-200'}`}
              />
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}