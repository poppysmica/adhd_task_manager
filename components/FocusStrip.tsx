'use client'

import { motion } from 'framer-motion'
import { PlayIcon, FireIcon } from '@heroicons/react/24/solid'
import { ClockIcon } from '@heroicons/react/24/outline'
import { ProgressRing } from './ui/ProgressRing'
import { Button } from './ui/Button'
import { calculateTodayProgress, getNextBestTask } from '@/lib/utils'
import type { Task } from '@/types'

interface FocusStripProps {
  tasks: Task[]
  onStartFocus: () => void
  currentStreak: number
}

export function FocusStrip({ tasks, onStartFocus, currentStreak }: FocusStripProps) {
  const { completed, total } = calculateTodayProgress(tasks)
  const nextTask = getNextBestTask(tasks)
  const progress = total > 0 ? (completed / total) * 100 : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 mb-8"
    >
      <div className="flex items-center justify-between">
        {/* Progress Section */}
        <div className="flex items-center gap-6">
          <div className="text-center">
            <ProgressRing progress={progress} size={80} strokeWidth={6} />
            <p className="text-white/70 text-sm mt-2">Today's Progress</p>
            <p className="text-white font-medium">
              {completed} of {total} tasks
            </p>
          </div>

          {/* Next Task Suggestion */}
          <div className="flex-1 max-w-md">
            <h3 className="text-white font-medium mb-2 flex items-center gap-2">
              <ClockIcon className="h-5 w-5 text-white/70" />
              Next Best Task
            </h3>
            {nextTask ? (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass bg-white/10 rounded-lg p-3"
              >
                <h4 className="text-white font-medium mb-1">{nextTask.title}</h4>
                <div className="flex items-center gap-2 text-sm text-white/70">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full priority-${nextTask.priority}`}>
                    {nextTask.priority}
                  </span>
                  {nextTask.estimatedMinutes && (
                    <span className="flex items-center gap-1">
                      <ClockIcon className="h-3 w-3" />
                      {nextTask.estimatedMinutes}m
                    </span>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="text-white/70 text-center py-4">
                {total === 0 ? (
                  <p>No tasks for today. Add some tasks to get started!</p>
                ) : (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center"
                  >
                    <div className="text-4xl mb-2">🎉</div>
                    <p className="font-medium text-white">All done for today!</p>
                    <p className="text-sm">Great job completing all your tasks.</p>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Focus Session & Streak */}
        <div className="text-right">
          <div className="mb-4">
            <div className="flex items-center justify-end gap-2 mb-1">
              <FireIcon className="h-5 w-5 text-orange-400" />
              <span className="text-white font-bold text-xl">{currentStreak}</span>
            </div>
            <p className="text-white/70 text-sm">Day Streak</p>
          </div>

          <Button
            onClick={onStartFocus}
            variant="primary"
            size="lg"
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium shadow-lg"
          >
            <PlayIcon className="h-5 w-5 mr-2" />
            Start Focus Session
          </Button>
        </div>
      </div>

      {/* Motivational Message */}
      <div className="mt-6 pt-4 border-t border-white/20">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-white/80 text-sm"
        >
          {progress === 100 
            ? "🌟 Amazing work! You've completed all your tasks for today."
            : progress > 75
              ? "🔥 You're on fire! Just a few more tasks to go."
              : progress > 50
                ? "💪 Great progress! You're more than halfway there."
                : progress > 25
                  ? "🚀 Nice start! Keep the momentum going."
                  : "✨ Every journey begins with a single step. You've got this!"
          }
        </motion.p>
      </div>
    </motion.div>
  )
}
