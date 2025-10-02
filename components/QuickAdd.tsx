'use client'

import { useState, KeyboardEvent } from 'react'
import { motion } from 'framer-motion'
import { PlusIcon, CalendarIcon, TagIcon } from '@heroicons/react/24/outline'
import { format, addDays } from 'date-fns'
import { Button } from './ui/Button'
import type { Priority } from '@/types'

interface QuickAddProps {
  onAdd: (task: {
    title: string
    priority: Priority
    dueDate?: Date
    tags: string[]
    estimatedMinutes?: number
  }) => Promise<void>
}

export function QuickAdd({ onAdd }: QuickAddProps) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Priority>('med')
  const [dueDate, setDueDate] = useState<Date | undefined>()
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [estimatedMinutes, setEstimatedMinutes] = useState<number | undefined>()
  const [isExpanded, setIsExpanded] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!title.trim()) return

    setLoading(true)
    try {
      await onAdd({
        title: title.trim(),
        priority,
        dueDate,
        tags,
        estimatedMinutes,
      })

      // Reset form
      setTitle('')
      setPriority('med')
      setDueDate(undefined)
      setTags([])
      setTagInput('')
      setEstimatedMinutes(undefined)
      setIsExpanded(false)
    } catch (error) {
      console.error('Failed to add task:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleTagKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      const newTag = tagInput.trim().toLowerCase()
      if (!tags.includes(newTag)) {
        setTags([...tags, newTag])
      }
      setTagInput('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove))
  }

  const quickDueDates = [
    { label: 'Today', date: new Date() },
    { label: 'Tomorrow', date: addDays(new Date(), 1) },
    { label: 'This Week', date: addDays(new Date(), 7) },
  ]

  const estimateOptions = [5, 15, 30, 60]

  return (
    <motion.div 
      className="glass-card p-4 mb-6"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center gap-3 mb-3">
        <PlusIcon className="h-5 w-5 text-white/70 flex-shrink-0" />
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyPress={handleKeyPress}
          onFocus={() => setIsExpanded(true)}
          placeholder="Add a new task..."
          className="flex-1 bg-transparent text-white placeholder-white/60 border-0 focus:outline-none text-lg"
        />
        <Button
          onClick={handleSubmit}
          disabled={!title.trim() || loading}
          loading={loading}
          size="sm"
          variant="secondary"
        >
          Add
        </Button>
      </div>

      {isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="space-y-3"
        >
          {/* Priority Selection */}
          <div className="flex items-center gap-2">
            <span className="text-white/70 text-sm w-16">Priority:</span>
            <div className="flex gap-1">
              {(['low', 'med', 'high', 'urgent'] as Priority[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setPriority(p)}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                    priority === p
                      ? 'bg-white text-gray-900'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Due Dates */}
          <div className="flex items-center gap-2">
            <span className="text-white/70 text-sm w-16">Due:</span>
            <div className="flex gap-1 flex-wrap">
              {quickDueDates.map(({ label, date }) => (
                <button
                  key={label}
                  onClick={() => setDueDate(date)}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                    dueDate && format(dueDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                      ? 'bg-white text-gray-900'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  <CalendarIcon className="h-3 w-3 inline mr-1" />
                  {label}
                </button>
              ))}
              <input
                type="date"
                value={dueDate ? format(dueDate, 'yyyy-MM-dd') : ''}
                onChange={(e) => setDueDate(e.target.value ? new Date(e.target.value) : undefined)}
                className="px-3 py-1 text-xs bg-white/20 text-white rounded-full border-0 focus:bg-white/30 focus:outline-none"
              />
              {dueDate && (
                <button
                  onClick={() => setDueDate(undefined)}
                  className="px-2 py-1 text-xs text-white/70 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Time Estimates */}
          <div className="flex items-center gap-2">
            <span className="text-white/70 text-sm w-16">Time:</span>
            <div className="flex gap-1">
              {estimateOptions.map((minutes) => (
                <button
                  key={minutes}
                  onClick={() => setEstimatedMinutes(minutes)}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                    estimatedMinutes === minutes
                      ? 'bg-white text-gray-900'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  {minutes}m
                </button>
              ))}
              <input
                type="number"
                value={estimatedMinutes || ''}
                onChange={(e) => setEstimatedMinutes(e.target.value ? parseInt(e.target.value) : undefined)}
                placeholder="Custom"
                className="w-20 px-2 py-1 text-xs bg-white/20 text-white rounded-full border-0 focus:bg-white/30 focus:outline-none placeholder-white/50"
                min="1"
                max="480"
              />
            </div>
          </div>

          {/* Tags */}
          <div className="flex items-start gap-2">
            <span className="text-white/70 text-sm w-16 pt-1">Tags:</span>
            <div className="flex-1">
              <div className="flex flex-wrap gap-1 mb-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-white/20 text-white rounded-full"
                  >
                    <TagIcon className="h-3 w-3" />
                    {tag}
                    <button
                      onClick={() => removeTag(tag)}
                      className="ml-1 text-white/70 hover:text-white"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={handleTagKeyPress}
                placeholder="Add tags (press Enter)"
                className="w-full bg-white/20 text-white placeholder-white/50 border-0 rounded px-3 py-1 text-xs focus:bg-white/30 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              onClick={() => setIsExpanded(false)}
              variant="ghost"
              size="sm"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!title.trim() || loading}
              loading={loading}
              size="sm"
            >
              Add Task
            </Button>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
