import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'
import type { Task, Priority, Status } from '@/types'

export function subscribeToTasks(
  userId: string,
  callback: (tasks: Task[]) => void
): () => void {
  const q = query(
    collection(db, 'tasks'),
    where('userId', '==', userId),
    orderBy('order', 'asc'),
    orderBy('createdAt', 'desc')
  )

  return onSnapshot(q, (snapshot) => {
    const tasks: Task[] = []
    snapshot.forEach((doc) => {
      const data = doc.data()
      tasks.push({
        id: doc.id,
        title: data.title,
        description: data.description,
        priority: data.priority,
        status: data.status,
        dueDate: data.dueDate?.toDate(),
        tags: data.tags || [],
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        order: data.order || 0,
        userId: data.userId,
        estimatedMinutes: data.estimatedMinutes,
      })
    })
    callback(tasks)
  })
}

export async function createTask(
  userId: string,
  taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'userId'>
): Promise<string> {
  const docRef = await addDoc(collection(db, 'tasks'), {
    ...taskData,
    userId,
    dueDate: taskData.dueDate ? Timestamp.fromDate(taskData.dueDate) : null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

export async function updateTask(
  taskId: string,
  updates: Partial<Omit<Task, 'id' | 'createdAt' | 'userId'>>
): Promise<void> {
  const taskRef = doc(db, 'tasks', taskId)
  const updateData: any = {
    ...updates,
    updatedAt: serverTimestamp(),
  }

  if (updates.dueDate !== undefined) {
    updateData.dueDate = updates.dueDate ? Timestamp.fromDate(updates.dueDate) : null
  }

  await updateDoc(taskRef, updateData)
}

export async function deleteTask(taskId: string): Promise<void> {
  await deleteDoc(doc(db, 'tasks', taskId))
}

export async function updateTaskStatus(
  taskId: string,
  status: Status
): Promise<void> {
  await updateTask(taskId, { status })
}

export async function reorderTasks(tasks: { id: string; order: number }[]): Promise<void> {
  const batch = writeBatch(db)
  
  tasks.forEach(({ id, order }) => {
    const taskRef = doc(db, 'tasks', id)
    batch.update(taskRef, { order, updatedAt: serverTimestamp() })
  })
  
  await batch.commit()
}

export async function snoozeTask(taskId: string, newDueDate: Date): Promise<void> {
  await updateTask(taskId, { dueDate: newDueDate })
}

export function filterTasks(
  tasks: Task[],
  filters: {
    search?: string
    priorities?: Priority[]
    statuses?: Status[]
    tags?: string[]
    dueDateFilter?: 'all' | 'today' | 'week' | 'overdue'
  }
): Task[] {
  let filtered = [...tasks]

  // Search filter
  if (filters.search) {
    const searchLower = filters.search.toLowerCase()
    filtered = filtered.filter(
      task =>
        task.title.toLowerCase().includes(searchLower) ||
        task.description?.toLowerCase().includes(searchLower) ||
        task.tags.some(tag => tag.toLowerCase().includes(searchLower))
    )
  }

  // Priority filter
  if (filters.priorities && filters.priorities.length > 0) {
    filtered = filtered.filter(task => filters.priorities!.includes(task.priority))
  }

  // Status filter
  if (filters.statuses && filters.statuses.length > 0) {
    filtered = filtered.filter(task => filters.statuses!.includes(task.status))
  }

  // Tags filter
  if (filters.tags && filters.tags.length > 0) {
    filtered = filtered.filter(task =>
      filters.tags!.some(tag => task.tags.includes(tag))
    )
  }

  // Due date filter
  if (filters.dueDateFilter && filters.dueDateFilter !== 'all') {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)

    filtered = filtered.filter(task => {
      if (!task.dueDate) return false

      switch (filters.dueDateFilter) {
        case 'today':
          return task.dueDate >= today && task.dueDate < new Date(today.getTime() + 24 * 60 * 60 * 1000)
        case 'week':
          return task.dueDate >= today && task.dueDate <= weekFromNow
        case 'overdue':
          return task.dueDate < today
        default:
          return true
      }
    })
  }

  return filtered
}
