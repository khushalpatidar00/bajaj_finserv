import React from 'react';
import { Filter, SlidersHorizontal, Flame, AlertCircle } from 'lucide-react';

const FilterBar = ({ filters, onFilterChange, onClearFilters }) => {
  const hasActiveFilters = filters.priority || filters.breached !== '';

  return (
    <div className="p-4 rounded-2xl glass border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-4">
        {/* Title */}
        <div className="flex items-center gap-2 text-slate-300 font-semibold text-sm">
          <SlidersHorizontal size={16} className="text-indigo-400" />
          <span>Filters:</span>
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-2">
          <select
            value={filters.priority || ''}
            onChange={(e) => onFilterChange('priority', e.target.value)}
            className="px-3 py-2 text-xs font-medium text-slate-200 bg-slate-950/50 border border-white/5 rounded-xl focus:outline-none focus:border-indigo-500/50 cursor-pointer transition-all"
          >
            <option value="">Priority: All</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        {/* SLA Breached Filter */}
        <div className="flex items-center gap-2">
          <select
            value={filters.breached === undefined ? '' : String(filters.breached)}
            onChange={(e) => onFilterChange('breached', e.target.value)}
            className="px-3 py-2 text-xs font-medium text-slate-200 bg-slate-950/50 border border-white/5 rounded-xl focus:outline-none focus:border-indigo-500/50 cursor-pointer transition-all"
          >
            <option value="">SLA Status: All</option>
            <option value="true">Breached Only</option>
            <option value="false">On Track Only</option>
          </select>
        </div>
      </div>

      {/* Clear Filters & Status Indicators */}
      <div className="flex items-center gap-3">
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-all"
          >
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
};

export default FilterBar;
