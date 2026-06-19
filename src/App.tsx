/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { StudyStatus } from './types';
import { 
  allJavaItems, chaptersList, quizzesList, flashcardsList 
} from './data';
import { ProgressBar } from './components/ProgressBar';
import { NotesViewer } from './components/NotesViewer';
import { MockInterviewCards } from './components/MockInterviewCards';
import { QuizManager } from './components/QuizManager';
import { 
  BookOpen, Sparkles, Award, RotateCcw, ShieldAlert, CheckCircle, Flame, GraduationCap
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'notes' | 'flashcards' | 'diagnostic'>('notes');
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [itemStatuses, setItemStatuses] = useState<Record<string, StudyStatus>>({});
  const [activeFilter, setActiveFilter] = useState<'all' | 'bookmarks' | 'mastered' | 'reviewing'>('all');

  // Load persistence state on mount
  useEffect(() => {
    try {
      const savedBookmarks = localStorage.getItem('ej_bookmarks');
      const savedStatuses = localStorage.getItem('ej_statuses');
      
      if (savedBookmarks) {
        setBookmarks(JSON.parse(savedBookmarks));
      }
      if (savedStatuses) {
        setItemStatuses(JSON.parse(savedStatuses));
      }
    } catch (e) {
      console.error("Failed to restore saved study progress state:", e);
    }
  }, []);

  // Save changes to localStorage on state alteration
  const toggleBookmark = (id: string) => {
    const updated = bookmarks.includes(id)
      ? bookmarks.filter(bId => bId !== id)
      : [...bookmarks, id];
    setBookmarks(updated);
    localStorage.setItem('ej_bookmarks', JSON.stringify(updated));
  };

  const changeStatus = (id: string, status: StudyStatus) => {
    // Toggle back to unread if clicking active status
    const current = itemStatuses[id] || 'unread';
    const nextStatus = current === status ? 'unread' : status;
    
    const updated = { ...itemStatuses, [id]: nextStatus };
    setItemStatuses(updated);
    localStorage.setItem('ej_statuses', JSON.stringify(updated));
  };

  const resetAllProgress = () => {
    if (window.confirm("Are you sure you want to reset all bookmarks and study status? This action is irreversible.")) {
      setBookmarks([]);
      setItemStatuses({});
      localStorage.removeItem('ej_bookmarks');
      localStorage.removeItem('ej_statuses');
      setActiveFilter('all');
    }
  };

  // Compute what items are visible inside standard Notes list
  const getFilteredItemIds = (): string[] | null => {
    if (activeFilter === 'all') return null;
    if (activeFilter === 'bookmarks') return bookmarks;
    
    return allJavaItems
      .filter(item => itemStatuses[item.id] === activeFilter)
      .map(item => item.id);
  };

  const filteredItemIds = getFilteredItemIds();

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16 font-sans">
      
      {/* EXQUISITE TOP DESIGN BRAND HEADER BAR */}
      <header className="border-b border-slate-200/60 bg-white sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Decorative Logo / Names */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-md shadow-indigo-600/10 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 text-[8px] font-mono font-bold tracking-widest text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-md uppercase">
                  Senior Edition
                </span>
                <span className="text-[10px] font-mono text-slate-400">Spec-3.0</span>
              </div>
              <h1 className="text-sm font-sans font-extrabold text-slate-900 tracking-tight flex items-center gap-1">
                Effective Java Study Guide
              </h1>
            </div>
          </div>

          {/* Navigation Hub Tabs */}
          <nav className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto overflow-x-auto">
            <button
              onClick={() => setActiveTab('notes')}
              className={`px-4 py-2 text-xs font-sans font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all focus:outline-hidden cursor-pointer whitespace-nowrap ${
                activeTab === 'notes'
                  ? 'bg-white text-slate-800 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Full Handbook
            </button>
            <button
              onClick={() => setActiveTab('flashcards')}
              className={`px-4 py-2 text-xs font-sans font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all focus:outline-hidden cursor-pointer whitespace-nowrap ${
                activeTab === 'flashcards'
                  ? 'bg-white text-slate-800 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Interview Flashcards
            </button>
            <button
              onClick={() => setActiveTab('diagnostic')}
              className={`px-4 py-2 text-xs font-sans font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all focus:outline-hidden cursor-pointer whitespace-nowrap ${
                activeTab === 'diagnostic'
                  ? 'bg-white text-slate-800 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              Diagnostic quiz
            </button>
          </nav>

          {/* Reset Progress Macro button */}
          <div className="shrink-0">
            <button
              onClick={resetAllProgress}
              className="py-1.5 px-3 border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50/50 hover:border-rose-100 rounded-xl text-[10px] font-sans font-medium flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset Progress
            </button>
          </div>

        </div>
      </header>

      {/* CORE WORKSPACE container (Max Width 7xl) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* Dynamic metrics widget (visible in notes segment to direct choices) */}
        {activeTab === 'notes' && (
          <ProgressBar
            totalItems={allJavaItems.length}
            itemStatuses={itemStatuses}
            bookmarkedCount={bookmarks.length}
            onFilterChange={setActiveFilter}
            activeFilter={activeFilter}
          />
        )}

        {/* Tab views dispatch switch routing */}
        <div className="animate-fadeIn">
          {activeTab === 'notes' && (
            <NotesViewer
              chapters={chaptersList}
              bookmarks={bookmarks}
              itemStatuses={itemStatuses}
              onToggleBookmark={toggleBookmark}
              onChangeStatus={changeStatus}
              filteredItemIds={filteredItemIds}
            />
          )}

          {activeTab === 'flashcards' && (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-xs">
              <MockInterviewCards cards={flashcardsList} />
            </div>
          )}

          {activeTab === 'diagnostic' && (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-xs">
              <QuizConsole />
            </div>
          )}
        </div>

      </main>
    </div>
  );
}

// Simple internal Quiz Router to isolate state transitions
function QuizConsole() {
  const [sessionActive, setSessionActive] = useState(false);

  if (!sessionActive) {
    return (
      <div className="max-w-xl mx-auto py-8 text-center leading-normal">
        <div className="inline-flex items-center justify-center p-4 bg-indigo-50 rounded-full mb-6">
          <GraduationCap className="w-12 h-12 text-indigo-600" />
        </div>
        <h2 className="text-xl sm:text-2xl font-sans font-semibold text-slate-900 tracking-tight">
          Senior-Level Java Assessment Test
        </h2>
        <p className="text-slate-500 text-xs sm:text-sm mt-2 mb-8 max-w-md mx-auto leading-relaxed">
          Test your memory and intuition with 5 of the trickiest concurrency, generics, serialization, and inheritance questions sourced directly from Bloch's recommendations.
        </p>

        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 mb-8 text-left space-y-3.5 max-w-sm mx-auto">
          <div className="flex items-start gap-3">
            <Flame className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
            <div className="text-xs text-slate-600 font-sans leading-relaxed">
              <strong>Interactive Insights:</strong> Immediate detailed code explanations disclosed upon check.
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
            <div className="text-xs text-slate-600 font-sans leading-relaxed">
              <strong>Passing Score:</strong> Score at least 70% accuracy to master standard readiness checks.
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
            <div className="text-xs text-slate-600 font-sans leading-relaxed">
              <strong>No Timer:</strong> Take your time to recall real-world JVM compiler optimizations.
            </div>
          </div>
        </div>

        <button
          onClick={() => setSessionActive(true)}
          className="py-3.5 px-6 bg-slate-900 border border-slate-900 hover:bg-slate-800 text-white rounded-xl font-sans font-medium text-xs transition-all cursor-pointer"
        >
          Initialize Diagnostic Quiz
        </button>
      </div>
    );
  }

  return <QuizManager questions={quizzesList} />;
}
