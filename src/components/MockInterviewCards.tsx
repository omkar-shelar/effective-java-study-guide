/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Flashcard } from '../types';
import { ArrowLeft, ArrowRight, RotateCw, CheckCircle, HelpCircle, Star, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface MockInterviewCardsProps {
  cards: Flashcard[];
}

export const MockInterviewCards: React.FC<MockInterviewCardsProps> = ({ cards }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [results, setResults] = useState<Record<string, 'known' | 'review'>>({});

  if (cards.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        No interview cards currently loaded.
      </div>
    );
  }

  const activeCard = cards[currentIndex];
  const isLast = currentIndex === cards.length - 1;
  const isFirst = currentIndex === 0;

  const handleNext = () => {
    setIsFlipped(false);
    if (!isLast) setCurrentIndex(prev => prev + 1);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (!isFirst) setCurrentIndex(prev => prev - 1);
  };

  const markKnown = (id: string) => {
    setResults(prev => ({ ...prev, [id]: 'known' }));
    handleNext();
  };

  const markReview = (id: string) => {
    setResults(prev => ({ ...prev, [id]: 'review' }));
    handleNext();
  };

  const scoreKnown = Object.values(results).filter(v => v === 'known').length;
  const scoreReview = Object.values(results).filter(v => v === 'review').length;

  return (
    <div className="max-w-2xl mx-auto py-4">
      {/* Deck Stats */}
      <div className="flex items-center justify-between mb-6 px-1">
        <div>
          <span className="text-xs uppercase tracking-wider font-mono text-slate-400">Senior Deck Focus</span>
          <h2 className="text-lg font-sans font-medium text-slate-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Architectural Flashcards
          </h2>
        </div>
        <div className="flex gap-3 text-xs font-mono">
          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-100">
            Got it: {scoreKnown}
          </span>
          <span className="px-2.5 py-1 bg-amber-50 text-amber-700 rounded-md border border-amber-100">
            Retry: {scoreReview}
          </span>
        </div>
      </div>

      {/* Main Flashcard View */}
      <div className="relative min-h-[420px] w-full perspective-1000 mb-6">
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          style={{ transformStyle: 'preserve-3d' }}
          className="w-full h-full absolute inset-0 cursor-pointer"
          onClick={() => setIsFlipped(!isFlipped)}
        >
          {/* FRONT OF THE CARD */}
          <div 
            style={{ backfaceVisibility: 'hidden' }}
            className={`w-full min-h-[400px] h-full rounded-2xl border bg-white p-8 shadow-md flex flex-col justify-between absolute inset-0 transition-colors ${
              results[activeCard.id] === 'known' 
                ? 'border-emerald-200 shadow-emerald-50/50' 
                : results[activeCard.id] === 'review'
                ? 'border-amber-200 shadow-amber-50/50'
                : 'border-slate-100'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="px-2.5 py-1 text-[10px] font-mono tracking-wider font-medium text-indigo-600 bg-indigo-50/70 border border-indigo-100 rounded-full uppercase">
                  {activeCard.category}
                </span>
                <span className="text-[11px] font-mono font-medium text-slate-400">
                  Card {currentIndex + 1} of {cards.length}
                </span>
              </div>
              <p className="text-slate-500 text-xs font-mono mb-2">Interview Prompt:</p>
              <h3 className="text-slate-800 text-xl font-sans font-medium leading-relaxed tracking-tight">
                {activeCard.question}
              </h3>
            </div>

            <div className="mt-8 flex items-center justify-between text-slate-400 border-t border-slate-50 pt-4">
              <span className="text-xs flex items-center gap-1.5 font-sans">
                <HelpCircle className="w-4 h-4 text-slate-300" />
                Formulate an answer in your mind, then tap card
              </span>
              <span className="text-xs flex items-center gap-1 text-indigo-500 font-medium">
                Flip Note <RotateCw className="w-3.5 h-3.5 animate-spin-slow" />
              </span>
            </div>
          </div>

          {/* BACK OF THE CARD */}
          <div 
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            className="w-full min-h-[400px] h-full rounded-2xl border border-slate-100 bg-slate-900 text-slate-100 p-8 shadow-lg flex flex-col justify-between absolute inset-0"
          >
            <div className="overflow-y-auto max-h-[310px] pr-2 custom-scrollbar">
              <div className="flex items-center justify-between mb-4">
                <span className="px-2.5 py-0.5 text-[9px] font-mono font-bold text-indigo-300 bg-white/10 rounded-full uppercase">
                  Answer Breakdown
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  Card {currentIndex + 1}
                </span>
              </div>
              <h4 className="font-sans font-medium text-emerald-400 text-base mb-3 border-l-2 border-emerald-400 pl-3 leading-snug">
                {activeCard.answer}
              </h4>
              <p className="text-slate-500 text-xs font-mono mt-4 mb-2 uppercase tracking-wide">Deep Senior / JVM Insight</p>
              <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line font-sans">
                {activeCard.deepExplanation}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 bg-slate-900">
              <span className="text-[11px] text-slate-500 font-sans">Click card to view question again</span>
              <span className="text-xs flex items-center gap-1 text-slate-400">
                <RotateCw className="w-3.5 h-3.5" /> Tap to view front
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Manual Swiping Controls & Scoring */}
      <div className="flex flex-col gap-4 mt-16">
        {/* Swipers */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={handlePrev}
            disabled={isFirst}
            className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 text-sm transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Prev
          </button>

          <span className="font-mono text-slate-500 text-xs">
            {currentIndex + 1} / {cards.length}
          </span>

          <button
            onClick={handleNext}
            disabled={isLast}
            className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 text-sm transition-all cursor-pointer"
          >
            Next <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Self Assessment Flags */}
        <div className="grid grid-cols-2 gap-4 mt-2">
          <button
            onClick={() => markReview(activeCard.id)}
            className="py-3 px-4 border border-amber-200 text-amber-700 bg-amber-50/40 hover:bg-amber-50 rounded-xl font-sans font-medium text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Star className="w-4 h-4 text-amber-500" /> Needs Review / Save for Later
          </button>
          <button
            onClick={() => markKnown(activeCard.id)}
            className="py-3 px-4 border border-emerald-200 text-emerald-800 bg-emerald-50/40 hover:bg-emerald-50 rounded-xl font-sans font-medium text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <CheckCircle className="w-4 h-4 text-emerald-600" /> Mastered this Concept
          </button>
        </div>
      </div>
    </div>
  );
};
