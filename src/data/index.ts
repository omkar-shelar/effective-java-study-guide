/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { JavaChapter, JavaItem } from '../types';
import { chapter2And3Items } from './chapters2_3';
import { chapter4And5Items } from './chapters4_5';
import { chapter6And7Items } from './chapters6_7';
import { chapter8To10Items } from './chapters8_10';
import { chapter11And12Items } from './chapters11_12';

// Combine all items
export const allJavaItems: JavaItem[] = [
  ...chapter2And3Items,
  ...chapter4And5Items,
  ...chapter6And7Items,
  ...chapter8To10Items,
  ...chapter11And12Items
];

// Helper to construct structured chapters
export const chaptersList: JavaChapter[] = [
  {
    chapterNumber: 2,
    title: "Creating and Destroying Objects",
    items: allJavaItems.filter(item => item.chapterNumber === 2)
  },
  {
    chapterNumber: 3,
    title: "Methods Common to All Objects",
    items: allJavaItems.filter(item => item.chapterNumber === 3)
  },
  {
    chapterNumber: 4,
    title: "Classes and Interfaces",
    items: allJavaItems.filter(item => item.chapterNumber === 4)
  },
  {
    chapterNumber: 5,
    title: "Generics",
    items: allJavaItems.filter(item => item.chapterNumber === 5)
  },
  {
    chapterNumber: 6,
    title: "Enums and Annotations",
    items: allJavaItems.filter(item => item.chapterNumber === 6)
  },
  {
    chapterNumber: 7,
    title: "Lambdas and Streams",
    items: allJavaItems.filter(item => item.chapterNumber === 7)
  },
  {
    chapterNumber: 8,
    title: "Methods",
    items: allJavaItems.filter(item => item.chapterNumber === 8)
  },
  {
    chapterNumber: 9,
    title: "General Programming",
    items: allJavaItems.filter(item => item.chapterNumber === 9)
  },
  {
    chapterNumber: 10,
    title: "Exceptions",
    items: allJavaItems.filter(item => item.chapterNumber === 10)
  },
  {
    chapterNumber: 11,
    title: "Concurrency",
    items: allJavaItems.filter(item => item.chapterNumber === 11)
  },
  {
    chapterNumber: 12,
    title: "Serialization",
    items: allJavaItems.filter(item => item.chapterNumber === 12)
  }
].filter(chapter => chapter.items.length > 0); // Only return chapters with implemented notes to guide users cleanly!

export { quizzesData as quizzesList } from './quizzes';
export { flashcardsData as flashcardsList } from './flashcards';
