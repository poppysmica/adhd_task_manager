'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import { useAuth } from '@/hooks/useAuth'
import { useTasks } from '@/hooks/useTasks'
import { filterTasks } from '@/lib/tasks'
import { logOut } from '@/lib/auth'

// Components
import { QuickAdd } from '@/components/QuickAdd'
import { FocusStrip } from '@/components/FocusStrip'
import { TaskCard } from '@/components/TaskCard'
import { FiltersPanel } from '@/components/FiltersPanel'
import { FocusTimer } from '@/components/FocusTimer'
import { Button } from '@/components/ui/Button'

// Icons
import { 
  UserCircleIcon, 
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline'

import type { Task, Status, FilterState } from '@/types'

export default function AppPage() {
  const { user, loading: authLoading } = useAuth()
  const { tasks, loading: tasksLoading, addTask, editTask, removeTask, changeTaskStatus, reorderTaskList } = useTasks()
  const router = useRouter()

  // UI State
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    priorities: [],
    statuses: [],
    tags: [],
    dueDateFilter: 'all',
  })
  const [showFocusTimer, setShowFocusTimer] = useState(false)
  const [currentStreak, setCurrentStreak] = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth')
    }
  }, [user, authLoading, router])

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
          <p className="text-white mt-4 text-center">Loading...</p>
        </div>
      </div>
    )
  }

  // Filter tasks
  const filteredTasks = filterTasks(tasks, filters)
  
  // Group tasks by status
  const tasksByStatus = {
    todo: filteredTasks.filter(task => task.status === 'todo'),
    doing: filteredTasks.filter(task => task.status === 'doing'),
    done: filteredTasks.filter(task => task.status === 'done'),
  }

  // Get available tags
  const availableTags = Array.from(
    new Set(tasks.flatMap(task => task.tags))
  ).sort()

  const handleSignOut = async () => {
    try {
      await logOut()
      router.push('/auth')
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  const handleDragEnd = (result: any) => {
    if (!result.destination) return

    const { source, destination } = result
    const sourceStatus = source.droppableId as Status
    const destStatus = destination.droppableId as Status

    // If dropped in the same position, do nothing
    if (sourceStatus === destStatus && source.index === destination.index) {
      return
    }

    const sourceTasks = [...tasksByStatus[sourceStatus]]
    const [movedTask] = sourceTasks.splice(source.index, 1)

    // Update task status if moved to different column
    if (sourceStatus !== destStatus) {
      changeTaskStatus(movedTask.id, destStatus)
    }

    // Reorder tasks within the same status
    const destTasks = sourceStatus === destStatus ? sourceTasks : [...tasksByStatus[destStatus]]
    destTasks.splice(destination.index, 0, { ...movedTask, status: destStatus })

    // Update task orders
    const updatedTasks = destTasks.map((task, index) => ({
      ...task,
      order: index,
    }))

    reorderTaskList(updatedTasks)
  }

  const handleFocusComplete = (duration: number) => {
    // Update streak logic would go here
    setCurrentStreak(prev => prev + 1)
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card mx-4 mt-4 p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-white">ADHD Task Manager</h1>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden glass-button p-2 rounded-lg"
            >
              {showFilters ? (
                <XMarkIcon className="h-5 w-5 text-white" />
              ) : (
                <Bars3Icon className="h-5 w-5 text-white" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-white/80 text-sm hidden sm:inline">
              Welcome back, {user.displayName || user.email}
            </span>
            <button className="glass-button p-2 rounded-lg">
              <Cog6ToothIcon className="h-5 w-5 text-white" />
            </button>
            <button 
              onClick={handleSignOut}
              className="glass-button p-2 rounded-lg"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5 text-white" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex gap-6 px-4 pb-8">
        {/* Sidebar - Filters */}
        <div className={`w-80 flex-shrink-0 ${showFilters ? 'block' : 'hidden md:block'}`}>
          <FiltersPanel
            filters={filters}
            onFiltersChange={setFilters}
            availableTags={availableTags}
          />
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Focus Strip */}
          <FocusStrip
            tasks={tasks}
            onStartFocus={() => setShowFocusTimer(true)}
            currentStreak={currentStreak}
          />

          {/* Quick Add */}
          <QuickAdd onAdd={addTask} />

          {/* Task Board */}
          <DragDropContext onDragEnd={handleDragEnd}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {(['todo', 'doing', 'done'] as Status[]).map((status) => (
                <div key={status} className="glass-card p-4">
                  <h3 className="text-white font-medium mb-4 flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full status-${status}`}></div>
                      {status === 'todo' ? 'To Do' : status === 'doing' ? 'In Progress' : 'Done'}
                    </span>
                    <span className="text-white/70 text-sm">
                      {tasksByStatus[status].length}
                    </span>
                  </h3>

                  <Droppable droppableId={status}>
                    {(provided, snapshot) => (
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className={`space-y-3 min-h-[200px] p-2 rounded-lg transition-colors ${
                          snapshot.isDraggingOver ? 'bg-white/10' : ''
                        }`}
                      >
                        <AnimatePresence>
                          {tasksByStatus[status].map((task, index) => (
                            <Draggable key={task.id} draggableId={task.id} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                >
                                  <TaskCard
                                    task={task}
                                    onStatusChange={changeTaskStatus}
                                    onEdit={setSelectedTask}
                                    isDragging={snapshot.isDragging}
                                  />
                                </div>
                              )}
                            </Draggable>
                          ))}
                        </AnimatePresence>
                        {provided.placeholder}

                        {/* Empty State */}
                        {tasksByStatus[status].length === 0 && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-8 text-white/50"
                          >
                            <p className="text-sm">
                              {status === 'todo' && 'No tasks to do'}
                              {status === 'doing' && 'Nothing in progress'}
                              {status === 'done' && 'No completed tasks'}
                            </p>
                          </motion.div>
                        )}
                      </div>
                    )}
                  </Droppable>
                </div>
              ))}
            </div>
          </DragDropContext>

          {/* Loading State */}
          {tasksLoading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
              <p className="text-white/70 mt-2">Loading tasks...</p>
            </div>
          )}
        </div>
      </div>

      {/* Focus Timer Modal */}
      <FocusTimer
        isOpen={showFocusTimer}
        onClose={() => setShowFocusTimer(false)}
        onComplete={handleFocusComplete}
      />

      {/* Task Details Modal - Placeholder for future implementation */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="glass-card p-6 max-w-md w-full">
            <h3 className="text-white font-bold mb-4">Task Details</h3>
            <p className="text-white mb-4">{selectedTask.title}</p>
            <Button onClick={() => setSelectedTask(null)} variant="secondary">
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
