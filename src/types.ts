/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface JavaItem {
  id: string; // e.g., "item-1"
  itemNumber: number; // e.g., 1
  chapterNumber: number; // e.g., 2
  title: string;
  problemDescription: string;
  recommendedPractice: string;
  badCode?: string;
  goodCode?: string;
  advantages: string[];
  disadvantages: string[];
  realWorldUseCases: string[];
  seniorInterviewFocus: string;
}

export interface JavaChapter {
  chapterNumber: number;
  title: string;
  items: JavaItem[];
}

export type StudyStatus = 'unread' | 'reviewing' | 'mastered';

export interface UserProgress {
  bookmarks: string[]; // List of JavaItem ids
  status: Record<string, StudyStatus>; // Key: JavaItem id -> StudyStatus
}

export interface Flashcard {
  id: string;
  category: string;
  question: string;
  answer: string;
  deepExplanation: string;
}

export interface QuizQuestion {
  id: string;
  chapterNumber: number;
  itemNumber?: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
