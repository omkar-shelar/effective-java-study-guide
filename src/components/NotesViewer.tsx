/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { JavaChapter, JavaItem, StudyStatus } from '../types';
import { 
  BookOpen, Star, CheckCircle2, Circle, AlertTriangle, Check, Code, 
  ArrowLeftRight, HelpCircle, GraduationCap, Compass, Search, ExternalLink, ChevronLeft
} from 'lucide-react';

interface NotesViewerProps {
  chapters: JavaChapter[];
  bookmarks: string[];
  itemStatuses: Record<string, StudyStatus>;
  onToggleBookmark: (id: string) => void;
  onChangeStatus: (id: string, status: StudyStatus) => void;
  filteredItemIds: string[] | null; // null means no active status filter, display all matching search
}

export const NotesViewer: React.FC<NotesViewerProps> = ({
  chapters,
  bookmarks,
  itemStatuses,
  onToggleBookmark,
  onChangeStatus,
  filteredItemIds
}) => {
  const [selectedItemId, setSelectedItemId] = useState<string>(chapters[0]?.items[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileDetailView, setMobileDetailView] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'both' | 'bad' | 'good'>('both');

  // Filter chapters and items based on search query AND filtered status list
  const getFilteredChapters = () => {
    return chapters.map(chapter => {
      const matchingItems = chapter.items.filter(item => {
        // Match status filter
        if (filteredItemIds && !filteredItemIds.includes(item.id)) return false;
        
        // Match search query
        if (searchQuery.trim() === '') return true;
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.problemDescription.toLowerCase().includes(q) ||
          item.recommendedPractice.toLowerCase().includes(q) ||
          item.seniorInterviewFocus.toLowerCase().includes(q) ||
          `item ${item.itemNumber}`.includes(q)
        );
      });

      return {
        ...chapter,
        items: matchingItems
      };
    }).filter(chapter => chapter.items.length > 0);
  };

  const filteredChapters = getFilteredChapters();

  // Find currently active item
  const findActiveItem = (): JavaItem | undefined => {
    for (const ch of chapters) {
      const found = ch.items.find(it => it.id === selectedItemId);
      if (found) return found;
    }
    return chapters[0]?.items[0];
  };

  const activeItem = findActiveItem();

  const handleItemSelect = (id: string) => {
    setSelectedItemId(id);
    setMobileDetailView(true);
  };

  const getStatusBadge = (status?: StudyStatus) => {
    switch (status) {
      case 'mastered':
        return <span className="inline-flex items-center gap-1 text-[10px] py-0.5 px-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md font-mono"><Check className="w-3 h-3" /> Mastered</span>;
      case 'reviewing':
        return <span className="inline-flex items-center gap-1 text-[10px] py-0.5 px-2 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md font-mono animate-pulse">Reviewing</span>;
      default:
        return <span className="inline-flex items-center gap-1 text-[10px] py-0.5 px-2 bg-slate-50 text-slate-500 border border-slate-200 rounded-md font-mono">Unread</span>;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px] leading-normal font-sans">
      
      {/* LEFT COLUMN: CHAPTERS & ITEMS TREE LISTING (4 columns) */}
      <div className={`lg:col-span-4 flex flex-col bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden ${
        mobileDetailView ? 'hidden lg:flex' : 'flex'
      }`}>
        {/* Search */}
        <div className="p-4 border-b border-slate-50 bg-slate-50/50">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search Items, PECS, memory leaks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs font-sans pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 placeholder:text-slate-400 transition-all font-medium"
            />
          </div>
        </div>

        {/* Tree listings */}
        <div className="flex-1 overflow-y-auto max-h-[680px] divide-y divide-slate-50">
          {filteredChapters.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No matching notes found. Try refining search keywords or filters.
            </div>
          ) : (
            filteredChapters.map(chapter => (
              <div key={chapter.chapterNumber} className="p-3">
                <div className="flex items-center gap-2 mb-2 px-2 text-[10px] font-mono tracking-wider font-bold text-slate-400 uppercase">
                  <Compass className="w-3.5 h-3.5 shrink-0 text-slate-300" />
                  Chapter {chapter.chapterNumber}: {chapter.title}
                </div>
                <div className="space-y-1">
                  {chapter.items.map(item => {
                    const isSelected = item.id === selectedItemId;
                    const isBookmarked = bookmarks.includes(item.id);
                    const status = itemStatuses[item.id] || 'unread';

                    return (
                      <button
                        key={item.id}
                        onClick={() => handleItemSelect(item.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-50/30 border-indigo-200'
                            : 'bg-white border-transparent hover:bg-slate-50/60'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-mono font-medium mb-0.5">
                            <span>Item {item.itemNumber}</span>
                            {isBookmarked && <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />}
                          </div>
                          <h4 className={`text-xs font-sans font-medium truncate ${
                            isSelected ? 'text-indigo-900 font-semibold' : 'text-slate-700'
                          }`}>
                            {item.title}
                          </h4>
                        </div>
                        <div className="shrink-0 mt-2">
                          {status === 'mastered' && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 block" title="Mastered" />
                          )}
                          {status === 'reviewing' && (
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 block" title="Reviewing" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: CORE JAVA NOTE DETAIL (8 columns) */}
      <div className={`lg:col-span-8 bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden flex flex-col min-h-[600px] ${
        mobileDetailView ? 'flex' : 'hidden lg:flex'
      }`}>
        
        {activeItem ? (
          <div className="flex-1 flex flex-col">
            {/* Header / Actions toolbar */}
            <div className="p-4 border-b border-slate-50 flex items-center justify-between gap-4 bg-slate-50/20">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMobileDetailView(false)}
                  className="lg:hidden p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer flex items-center"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-mono font-medium text-slate-400">
                    <span>Chapter {activeItem.chapterNumber}</span>
                    <span>•</span>
                    <span>Item {activeItem.itemNumber}</span>
                  </div>
                  <h3 className="text-sm font-sans font-semibold text-slate-800 leading-tight">
                    {activeItem.title}
                  </h3>
                </div>
              </div>

              {/* Toolbar button controls */}
              <div className="flex items-center gap-1.5 shrink-0">
                {/* Bookmark Toggle */}
                <button
                  onClick={() => onToggleBookmark(activeItem.id)}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-all cursor-pointer"
                  title="Bookmark this note"
                >
                  <Star 
                    className={`w-4 h-4 ${
                      bookmarks.includes(activeItem.id) ? 'text-amber-500 fill-amber-500' : 'text-slate-400'
                    }`} 
                  />
                </button>

                {/* Status Picker Selector */}
                <div className="flex bg-slate-100 p-0.5 rounded-lg">
                  <button
                    onClick={() => onChangeStatus(activeItem.id, 'reviewing')}
                    className={`px-2.5 py-1 text-[10px] font-sans font-medium rounded-md cursor-pointer transition-all ${
                      itemStatuses[activeItem.id] === 'reviewing'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Reviewing
                  </button>
                  <button
                    onClick={() => onChangeStatus(activeItem.id, 'mastered')}
                    className={`px-2.5 py-1 text-[10px] font-sans font-medium rounded-md cursor-pointer transition-all ${
                      itemStatuses[activeItem.id] === 'mastered'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Mastered
                  </button>
                </div>
              </div>
            </div>

            {/* Content view container */}
            <div className="p-6 overflow-y-auto max-h-[750px] space-y-6">
              
              {/* STATUS INDICATOR OVERVIEW */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 flex-wrap gap-2 text-xs">
                <span className="text-slate-400 font-mono">Current Status: {getStatusBadge(itemStatuses[activeItem.id])}</span>
              </div>

              {/* TWO PANEL: THE PROBLEM IT SOLVES & RECOMMENDED PRACTICE */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* PROBLEM PANEL */}
                <div className="p-5 rounded-2xl bg-rose-50/50 border border-rose-100/60 text-xs">
                  <h4 className="text-rose-900 font-sans font-bold flex items-center gap-2 mb-2 text-sm">
                    <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                    The Problem It Solves
                  </h4>
                  <p className="text-rose-700 leading-relaxed font-sans">{activeItem.problemDescription}</p>
                </div>

                {/* RECOMMENDATION PANEL */}
                <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100/60 text-xs">
                  <h4 className="text-emerald-900 font-sans font-bold flex items-center gap-2 mb-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    Recommended Practice
                  </h4>
                  <p className="text-emerald-700 leading-relaxed font-sans">{activeItem.recommendedPractice}</p>
                </div>
              </div>

              {/* DUAL INTERACTIVE CODE VIEW */}
              {(activeItem.badCode || activeItem.goodCode) && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h4 className="font-sans font-semibold text-slate-800 text-xs flex items-center gap-2">
                      <Code className="w-4 h-4 text-slate-500" /> Code Contrast Reference
                    </h4>
                    
                    {/* Responsive Code Tabs */}
                    <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs md:hidden">
                      <button 
                        onClick={() => setActiveCodeTab('bad')}
                        className={`px-2 py-1 rounded-md text-[10px] font-sans ${activeCodeTab === 'bad' ? 'bg-white font-semibold' : 'text-slate-500'}`}
                      >
                        Bad
                      </button>
                      <button 
                        onClick={() => setActiveCodeTab('good')}
                        className={`px-2 py-1 rounded-md text-[10px] font-sans ${activeCodeTab === 'good' ? 'bg-white font-semibold' : 'text-slate-500'}`}
                      >
                        Good
                      </button>
                    </div>

                    <div className="hidden md:flex bg-slate-100 p-0.5 rounded-lg text-xs">
                      <button 
                        onClick={() => setActiveCodeTab('both')}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-sans cursor-pointer ${activeCodeTab === 'both' ? 'bg-white font-semibold' : 'text-slate-500'}`}
                      >
                        Side-by-Side
                      </button>
                      <button 
                        onClick={() => setActiveCodeTab('bad')}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-sans cursor-pointer ${activeCodeTab === 'bad' ? 'bg-white font-semibold' : 'text-slate-500'}`}
                      >
                        Bad Pattern Only
                      </button>
                      <button 
                        onClick={() => setActiveCodeTab('good')}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-sans cursor-pointer ${activeCodeTab === 'good' ? 'bg-white font-semibold' : 'text-slate-500'}`}
                      >
                        Optimized Practices
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* BAD CODE */}
                    {activeItem.badCode && (activeCodeTab === 'both' || activeCodeTab === 'bad') && (
                      <div className="rounded-xl overflow-hidden border border-rose-100 shadow-xs flex flex-col">
                        <div className="bg-rose-950 px-4 py-2 flex items-center justify-between text-xs font-mono text-rose-200">
                          <span>BadPattern.java</span>
                          <span className="text-[10px] font-bold text-rose-400 tracking-wider">REJECTED</span>
                        </div>
                        <pre className="bg-slate-900 p-4 text-pink-300 font-mono text-xs overflow-x-auto select-all leading-normal flex-1 max-h-[350px]">
                          <code>{activeItem.badCode}</code>
                        </pre>
                      </div>
                    )}

                    {/* GOOD CODE */}
                    {activeItem.goodCode && (activeCodeTab === 'both' || activeCodeTab === 'good') && (
                      <div className="rounded-xl overflow-hidden border border-emerald-100 shadow-xs flex flex-col">
                        <div className="bg-emerald-950 px-4 py-2 flex items-center justify-between text-xs font-mono text-emerald-200">
                          <span>EffectivePattern.java</span>
                          <span className="text-[10px] font-bold text-emerald-400 tracking-wider">RECOMMENDED</span>
                        </div>
                        <pre className="bg-slate-900 p-4 text-emerald-300 font-mono text-xs overflow-x-auto select-all leading-normal flex-1 max-h-[350px]">
                          <code>{activeItem.goodCode}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ADVANTAGES & DISADVANTAGES LIST */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-50">
                {/* Advantages */}
                <div>
                  <h4 className="font-sans font-bold text-slate-800 text-xs uppercase tracking-wider text-slate-500 mb-2">
                    Key Advantages
                  </h4>
                  <ul className="space-y-1.5">
                    {activeItem.advantages.map((adv, idx) => (
                      <li key={idx} className="text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 block shrink-0 mt-1.5"></span>
                        <span className="font-sans">{adv}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Disadvantages */}
                <div>
                  <h4 className="font-sans font-bold text-slate-800 text-xs uppercase tracking-wider text-slate-500 mb-2">
                    Trade-offs & Bounds
                  </h4>
                  <ul className="space-y-1.5">
                    {activeItem.disadvantages.map((dis, idx) => (
                      <li key={idx} className="text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 block shrink-0 mt-1.5"></span>
                        <span className="font-sans">{dis}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* REAL-WORLD USE CASES */}
              {activeItem.realWorldUseCases.length > 0 && (
                <div className="pt-4 border-t border-slate-50">
                  <h4 className="font-sans font-bold text-slate-500 text-xs uppercase tracking-wider mb-2">
                    Standard Library & Ecosystem Usage
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {activeItem.realWorldUseCases.map((useCase, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-50 border border-slate-200/60 rounded-lg text-xs font-mono font-medium text-slate-600"
                      >
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                        {useCase}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* SENIOR INTERVIEW FOCUS ACCORDION PANEL */}
              <div className="mt-8 p-5 bg-amber-50/20 border border-amber-100/50 rounded-2xl">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-50 rounded-xl">
                    <GraduationCap className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h4 className="font-sans font-bold text-amber-900 text-sm">
                      Senior Interview Focus & JVM Internals
                    </h4>
                    <p className="text-xs text-amber-800 leading-relaxed mt-2 whitespace-pre-line font-sans">
                      {activeItem.seniorInterviewFocus}
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 py-20 px-4">
            <BookOpen className="w-12 h-12 text-slate-200 mb-4 animate-bounce" />
            <p className="text-sm">Select an Item from the sidebar to browse detailed notes.</p>
          </div>
        )}

      </div>
    </div>
  );
};
