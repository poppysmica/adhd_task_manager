'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PlayIcon, PauseIcon, StopIcon, CheckIcon } from '@heroicons/react/24/solid'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { formatTime } from '@/lib/utils'

interface FocusTimerProps {
  isOpen: boolean
  onClose: () => void
  onComplete: (duration: number) => void
}

export function FocusTimer({ isOpen, onClose, onComplete }: FocusTimerProps) {
  const [timeLeft, setTimeLeft] = useState(25 * 60) // 25 minutes in seconds
  const [isRunning, setIsRunning] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [selectedDuration, setSelectedDuration] = useState(25)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const durations = [
    { label: '15 min', value: 15 },
    { label: '25 min', value: 25 },
    { label: '45 min', value: 45 },
    { label: '60 min', value: 60 },
  ]

  useEffect(() => {
    if (isOpen) {
      setTimeLeft(selectedDuration * 60)
      setIsRunning(false)
      setIsCompleted(false)
    }
  }, [isOpen, selectedDuration])

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false)
            setIsCompleted(true)
            playCompletionSound()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning, timeLeft])

  const playCompletionSound = () => {
    // Create a simple audio context for completion sound
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.5)
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
      
      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
    } catch (error) {
      console.log('Audio not supported')
    }
  }

  const handleStart = () => {
    setIsRunning(true)
  }

  const handlePause = () => {
    setIsRunning(false)
  }

  const handleStop = () => {
    setIsRunning(false)
    setTimeLeft(selectedDuration * 60)
  }

  const handleComplete = () => {
    const completedMinutes = selectedDuration - Math.floor(timeLeft / 60)
    onComplete(completedMinutes)
    onClose()
  }

  const handleClose = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    setIsRunning(false)
    onClose()
  }

  const progress = ((selectedDuration * 60 - timeLeft) / (selectedDuration * 60)) * 100
  const radius = 100
  const circumference = radius * 2 * Math.PI
  const strokeDashoffset = circumference - (progress / 100) * circumference

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Focus Session" size="md">
      <div className="text-center">
        {!isCompleted ? (
          <>
            {/* Duration Selection */}
            {!isRunning && timeLeft === selectedDuration * 60 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
              >
                <p className="text-white/70 mb-4">Choose your focus duration:</p>
                <div className="flex justify-center gap-2">
                  {durations.map(({ label, value }) => (
                    <button
                      key={value}
                      onClick={() => setSelectedDuration(value)}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        selectedDuration === value
                          ? 'bg-white text-gray-900'
                          : 'bg-white/20 text-white hover:bg-white/30'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Timer Circle */}
            <div className="relative mb-8">
              <svg width="240" height="240" className="transform -rotate-90">
                <circle
                  cx="120"
                  cy="120"
                  r={radius}
                  stroke="rgba(255, 255, 255, 0.2)"
                  strokeWidth="8"
                  fill="transparent"
                />
                <motion.circle
                  cx="120"
                  cy="120"
                  r={radius}
                  stroke="rgba(255, 255, 255, 0.9)"
                  strokeWidth="8"
                  fill="transparent"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                />
              </svg>
              
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <motion.div
                    key={timeLeft}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-4xl font-bold text-white mb-2"
                  >
                    {formatTime(timeLeft)}
                  </motion.div>
                  <p className="text-white/70 text-sm">
                    {isRunning ? 'Stay focused!' : 'Ready to start?'}
                  </p>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center gap-4">
              {!isRunning ? (
                <Button
                  onClick={handleStart}
                  variant="primary"
                  size="lg"
                  className="bg-green-600 hover:bg-green-700"
                >
                  <PlayIcon className="h-5 w-5 mr-2" />
                  Start
                </Button>
              ) : (
                <>
                  <Button
                    onClick={handlePause}
                    variant="secondary"
                    size="lg"
                  >
                    <PauseIcon className="h-5 w-5 mr-2" />
                    Pause
                  </Button>
                  <Button
                    onClick={handleStop}
                    variant="danger"
                    size="lg"
                  >
                    <StopIcon className="h-5 w-5 mr-2" />
                    Stop
                  </Button>
                </>
              )}
            </div>

            {/* Motivational Message */}
            <AnimatePresence>
              {isRunning && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="mt-6 p-4 bg-white/10 rounded-lg"
                >
                  <p className="text-white/80 text-sm">
                    {timeLeft > selectedDuration * 60 * 0.75 
                      ? "🧠 Your brain is warming up. Great start!"
                      : timeLeft > selectedDuration * 60 * 0.5
                        ? "🔥 You're in the zone! Keep going."
                        : timeLeft > selectedDuration * 60 * 0.25
                          ? "💪 Almost there! Stay strong."
                          : "🏆 Final stretch! You've got this!"
                    }
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : (
          /* Completion Screen */
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <CheckIcon className="h-12 w-12 text-white" />
            </motion.div>

            <h3 className="text-2xl font-bold text-white mb-2">Session Complete!</h3>
            <p className="text-white/70 mb-6">
              Great job! You focused for {selectedDuration} minutes.
            </p>

            <div className="flex justify-center gap-4">
              <Button
                onClick={handleComplete}
                variant="primary"
                size="lg"
                className="bg-green-600 hover:bg-green-700"
              >
                Mark as Complete
              </Button>
              <Button
                onClick={() => {
                  setIsCompleted(false)
                  setTimeLeft(selectedDuration * 60)
                }}
                variant="secondary"
                size="lg"
              >
                Start Another
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </Modal>
  )
}
