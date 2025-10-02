'use client'

import { motion } from 'framer-motion'
import { MagnifyingGlassIcon, FunnelIcon, TagIcon, CalendarIcon } from '@heroicons/react/24/outline'
import { cn } from '@/lib/utils'
import type { Priority, Status, FilterState } from '@/types'

interface FiltersPanelProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  availableTags: string[]
}

export function FiltersPanel({ filters, onFiltersChange, availableTags }: FiltersPanelProps) {
  const updateFilter = (key: keyof FilterState, value: any) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const togglePriority = (priority: Priority) => {
    const newPriorities = filters.priorities.includes(priority)
      ? filters.priorities.filter(p => p !== priority)
      : [...filters.priorities, priority]
    updateFilter('priorities', newPriorities)
  }

  const toggleStatus = (status: Status) => {
    const newStatuses = filters.statuses.includes(status)
      ? filters.statuses.filter(s => s !== status)
      : [...filters.statuses, status]
    updateFilter('statuses', newStatuses)
  }

  const toggleTag = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter(t => t !== tag)
      : [...filters.tags, tag]
    updateFilter('tags', newTags)
  }

  const clearAllFilters = () => {
    onFiltersChange({
      search: '',
      priorities: [],
      statuses: [],
      tags: [],
      dueDateFilter: 'all',
    })
  }

  const hasActiveFilters = 
    filters.search || 
    filters.priorities.length > 0 || 
    filters.statuses.length > 0 || 
    filters.tags.length > 0 || 
    filters.dueDateFilter !== 'all'

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="glass-card p-4 h-fit"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-medium flex items-center gap-2">
          <FunnelIcon className="h-5 w-5" />
          Filters
        </h3>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-xs text-white/70 hover:text-white underline"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="space-y-4">
        {/* Search */}
        <div>
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/50" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Search tasks..."
              className="w-full pl-10 pr-3 py-2 bg-white/20 text-white placeholder-white/50 border-0 rounded-lg focus:bg-white/30 focus:outline-none text-sm"
            />
          </div>
        </div>

        {/* Due Date Filter */}
        <div>
          <label className="block text-white/70 text-sm mb-2">Due Date</label>
          <div className="grid grid-cols-2 gap-1">
            {[
              { value: 'all', label: 'All' },
              { value: 'today', label: 'Today' },
              { value: 'week', label: 'This Week' },
              { value: 'overdue', label: 'Overdue' },
            ].map(({ value, label }) => (
              <button
                key={value}
                onClick={() => updateFilter('dueDateFilter', value)}
                className={cn(
                  'px-2 py-1 text-xs font-medium rounded transition-colors',
                  filters.dueDateFilter === value
                    ? 'bg-white text-gray-900'
                    : 'bg-white/20 text-white hover:bg-white/30'
                )}
              >
                <CalendarIcon className="h-3 w-3 inline mr-1" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Priority Filter */}
        <div>
          <label className="block text-white/70 text-sm mb-2">Priority</label>
          <div className="grid grid-cols-2 gap-1">
            {(['low', 'med', 'high', 'urgent'] as Priority[]).map((priority) => (
              <button
                key={priority}
                onClick={() => togglePriority(priority)}
                className={cn(
                  'px-2 py-1 text-xs font-medium rounded transition-colors',
                  filters.priorities.includes(priority)
                    ? 'bg-white text-gray-900'
                    : 'bg-white/20 text-white hover:bg-white/30'
                )}
              >
                <div className={`w-2 h-2 rounded-full inline-block mr-1 priority-${priority}`}></div>
                {priority}
              </button>
            ))}
          </div>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-white/70 text-sm mb-2">Status</label>
          <div className="grid grid-cols-1 gap-1">
            {(['todo', 'doing', 'done'] as Status[]).map((status) => (
              <button
                key={status}
                onClick={() => toggleStatus(status)}
                className={cn(
                  'px-2 py-1 text-xs font-medium rounded transition-colors text-left',
                  filters.statuses.includes(status)
                    ? 'bg-white text-gray-900'
                    : 'bg-white/20 text-white hover:bg-white/30'
                )}
              >
                <div className={`w-2 h-2 rounded-full inline-block mr-2 status-${status}`}></div>
                {status === 'todo' ? 'To Do' : status === 'doing' ? 'In Progress' : 'Done'}
              </button>
            ))}
          </div>
        </div>

        {/* Tags Filter */}
        {availableTags.length > 0 && (
          <div>
            <label className="block text-white/70 text-sm mb-2 flex items-center gap-1">
              <TagIcon className="h-4 w-4" />
              Tags
            </label>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {availableTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    'w-full px-2 py-1 text-xs font-medium rounded transition-colors text-left',
                    filters.tags.includes(tag)
                      ? 'bg-white text-gray-900'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  )}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Active Filter Summary */}
        {hasActiveFilters && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="pt-2 border-t border-white/20"
          >
            <p className="text-white/70 text-xs mb-2">Active filters:</p>
            <div className="space-y-1 text-xs">
              {filters.search && (
                <div className="text-white/80">Search: "{filters.search}"</div>
              )}
              {filters.priorities.length > 0 && (
                <div className="text-white/80">Priority: {filters.priorities.join(', ')}</div>
              )}
              {filters.statuses.length > 0 && (
                <div className="text-white/80">Status: {filters.statuses.join(', ')}</div>
              )}
              {filters.tags.length > 0 && (
                <div className="text-white/80">Tags: {filters.tags.join(', ')}</div>
              )}
              {filters.dueDateFilter !== 'all' && (
                <div className="text-white/80">Due: {filters.dueDateFilter}</div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
