import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, isToday, isTomorrow, isThisWeek, isPast, startOfDay } from 'date-fns'
import type { Priority, Task } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDueDate(date: Date): string {
  if (isToday(date)) return 'Today'
  if (isTomorrow(date)) return 'Tomorrow'
  if (isThisWeek(date)) return format(date, 'EEEE')
  return format(date, 'MMM d')
}

export function isDueSoon(date: Date): boolean {
  const now = new Date()
  const diffHours = (date.getTime() - now.getTime()) / (1000 * 60 * 60)
  return diffHours <= 24 && diffHours >= 0
}

export function isOverdue(date: Date): boolean {
  return isPast(startOfDay(date)) && !isToday(date)
}

export function getPriorityColor(priority: Priority): string {
  switch (priority) {
    case 'low':
      return 'text-gray-500 bg-gray-100'
    case 'med':
      return 'text-blue-600 bg-blue-100'
    case 'high':
      return 'text-amber-600 bg-amber-100'
    case 'urgent':
      return 'text-red-600 bg-red-100'
    default:
      return 'text-gray-500 bg-gray-100'
  }
}

export function getPriorityWeight(priority: Priority): number {
  switch (priority) {
    case 'urgent':
      return 4
    case 'high':
      return 3
    case 'med':
      return 2
    case 'low':
      return 1
    default:
      return 0
  }
}

export function getNextBestTask(tasks: Task[]): Task | null {
  const todoTasks = tasks.filter(task => task.status === 'todo')
  
  if (todoTasks.length === 0) return null
  
  // Sort by priority (urgent first), then by due date (soonest first)
  const sortedTasks = todoTasks.sort((a, b) => {
    const priorityDiff = getPriorityWeight(b.priority) - getPriorityWeight(a.priority)
    if (priorityDiff !== 0) return priorityDiff
    
    if (a.dueDate && b.dueDate) {
      return a.dueDate.getTime() - b.dueDate.getTime()
    }
    if (a.dueDate) return -1
    if (b.dueDate) return 1
    
    return 0
  })
  
  return sortedTasks[0]
}

export function calculateTodayProgress(tasks: Task[]): { completed: number; total: number } {
  const todayTasks = tasks.filter(task => {
    if (!task.dueDate) return false
    return isToday(task.dueDate)
  })
  
  const completed = todayTasks.filter(task => task.status === 'done').length
  
  return { completed, total: todayTasks.length }
}

export function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}
