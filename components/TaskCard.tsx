'use client'

import { motion } from 'framer-motion'
import { CheckIcon, ClockIcon, TagIcon } from '@heroicons/react/24/outline'
import { format } from 'date-fns'
import { cn, getPriorityColor, formatDueDate, isOverdue, isDueSoon } from '@/lib/utils'
import type { Task, Status } from '@/types'

interface TaskCardProps {
  task: Task
  onStatusChange: (taskId: string, status: Status) => void
  onEdit: (task: Task) => void
  isDragging?: boolean
}

export function TaskCard({ task, onStatusChange, onEdit, isDragging }: TaskCardProps) {
  const handleStatusToggle = () => {
    const nextStatus: Status = task.status === 'done' ? 'todo' : 'done'
    onStatusChange(task.id, nextStatus)
  }

  const priorityClasses = getPriorityColor(task.priority)
  const isTaskOverdue = task.dueDate && isOverdue(task.dueDate)
  const isTaskDueSoon = task.dueDate && isDueSoon(task.dueDate)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ scale: isDragging ? 1 : 1.02, y: isDragging ? 0 : -2 }}
      className={cn(
        'glass-card p-4 cursor-pointer transition-all duration-200',
        isDragging && 'rotate-3 shadow-2xl',
        task.status === 'done' && 'opacity-75'
      )}
      onClick={() => onEdit(task)}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            handleStatusToggle()
          }}
          className={cn(
            'flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200',
            task.status === 'done'
              ? 'bg-green-500 border-green-500 text-white'
              : 'border-white/50 hover:border-white hover:bg-white/10'
          )}
        >
          {task.status === 'done' && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
              <CheckIcon className="h-4 w-4" />
            </motion.div>
          )}
        </button>

        <div className="flex-1 min-w-0">
          {/* Title */}
          <h3 className={cn(
            'text-white font-medium mb-1 break-words',
            task.status === 'done' && 'line-through opacity-75'
          )}>
            {task.title}
          </h3>

          {/* Description */}
          {task.description && (
            <p className="text-white/70 text-sm mb-2 break-words line-clamp-2">
              {task.description}
            </p>
          )}

          {/* Meta information */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Priority badge */}
            <span className={cn(
              'px-2 py-1 text-xs font-medium rounded-full',
              priorityClasses
            )}>
              {task.priority}
            </span>

            {/* Due date */}
            {task.dueDate && (
              <div className={cn(
                'flex items-center gap-1 px-2 py-1 text-xs rounded-full',
                isTaskOverdue 
                  ? 'bg-red-100 text-red-600'
                  : isTaskDueSoon 
                    ? 'bg-amber-100 text-amber-600'
                    : 'bg-gray-100 text-gray-600'
              )}>
                <ClockIcon className="h-3 w-3" />
                {formatDueDate(task.dueDate)}
              </div>
            )}

            {/* Estimated time */}
            {task.estimatedMinutes && (
              <div className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded-full">
                <ClockIcon className="h-3 w-3" />
                {task.estimatedMinutes}m
              </div>
            )}

            {/* Tags */}
            {task.tags.length > 0 && (
              <div className="flex items-center gap-1">
                <TagIcon className="h-3 w-3 text-white/50" />
                <div className="flex gap-1">
                  {task.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 text-xs bg-white/20 text-white rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                  {task.tags.length > 2 && (
                    <span className="px-2 py-1 text-xs bg-white/20 text-white rounded-full">
                      +{task.tags.length - 2}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
