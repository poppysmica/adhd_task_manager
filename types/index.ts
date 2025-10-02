export type Priority = 'low' | 'med' | 'high' | 'urgent'
export type Status = 'todo' | 'doing' | 'done'

export interface Task {
  id: string
  title: string
  description?: string
  priority: Priority
  status: Status
  dueDate?: Date
  tags: string[]
  createdAt: Date
  updatedAt: Date
  order: number
  userId: string
  estimatedMinutes?: number
}

export interface User {
  id: string
  email: string
  displayName?: string
  createdAt: Date
}

export interface FocusSession {
  id: string
  userId: string
  duration: number // minutes
  completedAt: Date
  taskId?: string
}

export interface UserStats {
  tasksCompleted: number
  focusSessionsCompleted: number
  currentStreak: number
  longestStreak: number
  lastActiveDate: Date
}

export interface FilterState {
  search: string
  priorities: Priority[]
  statuses: Status[]
  tags: string[]
  dueDateFilter: 'all' | 'today' | 'week' | 'overdue'
}
