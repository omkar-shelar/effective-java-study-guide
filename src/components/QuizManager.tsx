/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { QuizQuestion } from '../types';
import { Check, X, Award, RefreshCw, Info, HelpCircle } from 'lucide-react';

interface QuizManagerProps {
  questions: QuizQuestion[];
}

export const QuizManager: React.FC<QuizManagerProps> = ({ questions }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});

  const activeQuestion = questions[currentIndex];

  const handleOptionSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
  };

  const handleCheckAnswer = () => {
    if (selectedOption === null || isAnswered) return;
    
    setIsAnswered(true);
    setUserAnswers(prev => ({ ...prev, [activeQuestion.id]: selectedOption }));

    if (selectedOption === activeQuestion.correctIndex) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setIsAnswered(false);
    
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setShowResults(true);
    }
  };

  const restartQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setShowResults(false);
    setUserAnswers({});
  };

  if (showResults) {
    const passed = score >= Math.ceil(questions.length * 0.7);
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-100 p-8 rounded-2xl shadow-sm text-center">
        <div className="inline-flex items-center justify-center p-4 bg-indigo-50 rounded-full mb-6">
          <Award className={`w-12 h-12 ${passed ? 'text-emerald-500' : 'text-indigo-500'}`} />
        </div>
        <h2 className="text-2xl font-sans font-medium text-slate-800">
          {passed ? 'Assessment Completed!' : 'Assessment Complete'}
        </h2>
        <p className="text-slate-500 text-sm mt-2 mb-6">
          {passed 
            ? "Excellent! You have a solid grasp of high-frequency senior Java items." 
            : "Keep brushing up! Effective Java principles require rigorous practice."}
        </p>

        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 max-w-xs mx-auto mb-8">
          <div className="text-sm text-slate-400">Your Diagnostic Score:</div>
          <div className="text-3xl font-mono font-bold text-slate-800 mt-1">
            {score} <span className="text-slate-400 text-lg font-medium">/ {questions.length}</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            ({Math.round((score / questions.length) * 100)}% accuracy rate)
          </div>
        </div>

        <button
          onClick={restartQuiz}
          className="w-full sm:w-auto py-3 px-6 bg-slate-900 border border-slate-900 hover:bg-slate-800 text-white rounded-xl font-sans font-medium text-xs inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Start Diagnostic Quiz Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto bg-white border border-slate-100 rounded-2xl p-6 shadow-xs leading-normal">
      {/* Progress */}
      <div className="flex items-center justify-between mb-6 border-b border-slate-50 pb-4">
        <div>
          <span className="text-[10px] tracking-wider font-mono uppercase bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
            Diagnostic Test
          </span>
          <span className="text-xs text-slate-400 ml-2">Chapter {activeQuestion.chapterNumber} Focus</span>
        </div>
        <span className="text-xs font-mono font-medium text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg">
          Question {currentIndex + 1} of {questions.length}
        </span>
      </div>

      {/* Question */}
      <div className="mb-6">
        <h3 className="text-slate-800 font-sans font-medium text-base md:text-lg flex items-start gap-2.5 leading-relaxed">
          <HelpCircle className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
          {activeQuestion.question}
        </h3>
      </div>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {activeQuestion.options.map((option, idx) => {
          let optionStyles = "border-slate-100 hover:bg-slate-50 text-slate-700 bg-white";
          
          if (selectedOption === idx) {
            optionStyles = "border-indigo-500 ring-2 ring-indigo-500/20 text-indigo-900 bg-indigo-50/20";
          }

          if (isAnswered) {
            if (idx === activeQuestion.correctIndex) {
              optionStyles = "border-emerald-500 bg-emerald-50/30 text-emerald-900 ring-2 ring-emerald-500/10";
            } else if (selectedOption === idx) {
              optionStyles = "border-rose-400 bg-rose-50/20 text-rose-900 ring-1 ring-rose-500/10";
            } else {
              optionStyles = "border-slate-100 opacity-60 text-slate-500";
            }
          }

          return (
            <button
              key={idx}
              onClick={() => handleOptionSelect(idx)}
              disabled={isAnswered}
              className={`w-full text-left p-4 rounded-xl border text-sm font-sans flex items-center justify-between transition-all cursor-pointer ${optionStyles}`}
            >
              <div className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="leading-relaxed font-sans">{option}</span>
              </div>
              
              {isAnswered && idx === activeQuestion.correctIndex && (
                <Check className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />
              )}
              {isAnswered && selectedOption === idx && idx !== activeQuestion.correctIndex && (
                <X className="w-4 h-4 text-rose-500 shrink-0 ml-2" />
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation block */}
      {isAnswered && (
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 mb-6 animate-fadeIn">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-mono text-slate-500 uppercase tracking-wide">Explanation:</p>
              <p className="text-xs leading-relaxed text-slate-600 mt-1 font-sans">
                {activeQuestion.explanation}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex justify-end pt-2 border-t border-slate-50">
        {!isAnswered ? (
          <button
            onClick={handleCheckAnswer}
            disabled={selectedOption === null}
            className="py-3 px-5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-slate-900 text-white rounded-xl font-sans font-medium text-xs transition-all cursor-pointer"
          >
            Submit Answer
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="py-3 px-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-sans font-medium text-xs flex items-center gap-2 transition-all cursor-pointer"
          >
            {currentIndex === questions.length - 1 ? 'Finish Assessment' : 'Next Question'}
          </button>
        )}
      </div>
    </div>
  );
};
