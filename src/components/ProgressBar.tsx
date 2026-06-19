/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { StudyStatus } from '../types';
import { BookOpen, CheckCircle, Flame, Star } from 'lucide-react';

interface ProgressBarProps {
  totalItems: number;
  itemStatuses: Record<string, StudyStatus>;
  bookmarkedCount: number;
  onFilterChange: (filter: 'all' | 'bookmarks' | 'mastered' | 'reviewing') => void;
  activeFilter: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  totalItems,
  itemStatuses,
  bookmarkedCount,
  onFilterChange,
  activeFilter
}) => {
  const masteredCount = Object.values(itemStatuses).filter(s => s === 'mastered').length;
  const reviewingCount = Object.values(itemStatuses).filter(s => s === 'reviewing').length;
  const unreadCount = totalItems - masteredCount - reviewingCount;

  const masteredPercent = Math.round((masteredCount / totalItems) * 100) || 0;
  const reviewingPercent = Math.round((reviewingCount / totalItems) * 100) || 0;

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="font-sans font-medium text-slate-800 text-sm flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
            Interview Preparation Progress
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Master the core 11 chapters ({totalItems} high-priority senior topics)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xl font-mono font-medium text-emerald-600">{masteredPercent}%</span>
            <span className="text-xs text-slate-400 block">Mastery Level</span>
          </div>
          <div className="h-8 w-px bg-slate-100"></div>
          <div className="text-right">
            <span className="text-xl font-mono font-medium text-indigo-600">{masteredCount + reviewingCount}</span>
            <span className="text-xs text-slate-400 block">Investigated</span>
          </div>
        </div>
      </div>

      {/* Progress Bars */}
      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden flex mb-5">
        <div 
          className="bg-emerald-600 h-full transition-all duration-500 ease-out"
          style={{ width: `${masteredPercent}%` }}
          title={`Mastered: ${masteredCount} items`}
        />
        <div 
          className="bg-indigo-500 h-full transition-all duration-500 ease-out"
          style={{ width: `${reviewingPercent}%` }}
          title={`Reviewing: ${reviewingCount} items`}
        />
      </div>

      {/* Quick Filters */}
      <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-50">
        <button
          onClick={() => onFilterChange('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
            activeFilter === 'all'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          All Notes ({totalItems})
        </button>
        <button
          onClick={() => onFilterChange('bookmarks')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
            activeFilter === 'bookmarks'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
          }`}
        >
          <Star className="w-3.5 h-3.5 fill-current" />
          Bookmarks ({bookmarkedCount})
        </button>
        <button
          onClick={() => onFilterChange('mastered')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
            activeFilter === 'mastered'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
          }`}
        >
          <CheckCircle className="w-3.5 h-3.5" />
          Mastered ({masteredCount})
        </button>
        <button
          onClick={() => onFilterChange('reviewing')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
            activeFilter === 'reviewing'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-current block animate-pulse"></span>
          Reviewing ({reviewingCount})
        </button>
      </div>
    </div>
  );
};
