'use client'

import { useState, useEffect } from 'react'
import { subscribeToTasks, createTask, updateTask, deleteTask, updateTaskStatus, reorderTasks } from '@/lib/tasks'
import { useAuth } from './useAuth'
import type { Task, Priority, Status } from '@/types'

export function useTasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) {
      setTasks([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const unsubscribe = subscribeToTasks(user.id, (newTasks) => {
      setTasks(newTasks)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [user])

  const addTask = async (taskData: {
    title: string
    description?: string
    priority: Priority
    dueDate?: Date
    tags?: string[]
    estimatedMinutes?: number
  }) => {
    if (!user) throw new Error('User not authenticated')

    const newTask = {
      ...taskData,
      status: 'todo' as Status,
      tags: taskData.tags || [],
      order: tasks.length,
    }

    // Optimistic update
    const tempId = `temp-${Date.now()}`
    const optimisticTask: Task = {
      ...newTask,
      id: tempId,
      userId: user.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    setTasks(prev => [...prev, optimisticTask])

    try {
      await createTask(user.id, newTask)
    } catch (err) {
      // Remove optimistic update on error
      setTasks(prev => prev.filter(task => task.id !== tempId))
      throw err
    }
  }

  const editTask = async (taskId: string, updates: Partial<Task>) => {
    // Optimistic update
    setTasks(prev => prev.map(task => 
      task.id === taskId 
        ? { ...task, ...updates, updatedAt: new Date() }
        : task
    ))

    try {
      await updateTask(taskId, updates)
    } catch (err) {
      // Revert optimistic update on error
      setTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { ...task, ...updates, updatedAt: new Date() }
          : task
      ))
      throw err
    }
  }

  const removeTask = async (taskId: string) => {
    // Optimistic update
    const taskToRemove = tasks.find(task => task.id === taskId)
    setTasks(prev => prev.filter(task => task.id !== taskId))

    try {
      await deleteTask(taskId)
    } catch (err) {
      // Revert optimistic update on error
      if (taskToRemove) {
        setTasks(prev => [...prev, taskToRemove].sort((a, b) => a.order - b.order))
      }
      throw err
    }
  }

  const changeTaskStatus = async (taskId: string, status: Status) => {
    await editTask(taskId, { status })
  }

  const reorderTaskList = async (reorderedTasks: Task[]) => {
    // Optimistic update
    setTasks(reorderedTasks)

    try {
      const updates = reorderedTasks.map((task, index) => ({
        id: task.id,
        order: index,
      }))
      await reorderTasks(updates)
    } catch (err) {
      // Revert on error - this will be handled by the realtime listener
      throw err
    }
  }

  return {
    tasks,
    loading,
    error,
    addTask,
    editTask,
    removeTask,
    changeTaskStatus,
    reorderTaskList,
  }
}
