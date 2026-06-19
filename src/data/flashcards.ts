/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Flashcard } from '../types';

export const flashcardsData: Flashcard[] = [
  {
    id: "fc-1",
    category: "Security & Validation",
    question: "What is a TOCTOU Exploit and how does the Builder Pattern defend against it?",
    answer: "TOCTOU stands for Time-of-Check to Time-of-Use. In multi-threaded builders, an attacker could mutate parameters in the builder object immediately after validation checks pass but before the object creation completes.",
    deepExplanation: "To defend against TOCTOU in Builders, you must: \n1. Defensive-copy parameters from the builder to the actual immutable object first.\n2. Perform all validation bounds checks on the values inside the newly created immutable object's constructor rather than checks on the builder parameter fields directly.\nThis ensures that once values are validated, they are locked inside the final immutable instance and cannot be modified by other threads."
  },
  {
    id: "fc-2",
    category: "Design Architecture",
    question: "What is the 'SELF problem' with the Decorator/Wrapper pattern?",
    answer: "The 'SELF problem' occurs when a wrapped object passes a reference of itself ('this') to an external framework or callback registry, bypassing the wrapper decorators entirely.",
    deepExplanation: "Because the inner object does not know it has been wrapped, any self-referencing callbacks will execute directly on the inner class. Consequently, any enhancements, interceptors, or monitoring metrics added by your wrapper decorators are completely bypassed during callbacks. If you are using callback architectures (like listener pools), favor standard composition or interfaces instead of pure wrapper extensions."
  },
  {
    id: "fc-3",
    category: "Generics & Collections",
    question: "How do Arrays (Covariant & Reified) and Generics (Invariant & Erased) differ fundamentally in Java?",
    answer: "Arrays are Covariant, meaning Sub[] is a subtype of Super[]. They are also Reified, meaning they know and enforce their types at runtime. Generics are Invariant (List<Sub> has no relationship with List<Super>) and Erased (type info is scrubbed at compile-time).",
    deepExplanation: "Because of covariance, arrays allow compile-safe actions that explode at runtime with ArrayStoreException (e.g. assigning a String to an Object[] backed by Longs). Generics fail immediately at compile-time instead, which is vastly safer for production systems. For this reason, Effective Java advises replacing legay array APIs with modern List implementations."
  },
  {
    id: "fc-4",
    category: "Object Contracts",
    question: "Why does the default equals() implementation in Java fail the contract when subtyping instantiable classes?",
    answer: "There is no mathematical way to extend an instantiable class and add a value component while preserving the equals contract of symmetry and transitivity.",
    deepExplanation: "If you override equals using 'instanceof' in both parent and subclass, symmetry is violated (parent thinks they are equal, subclass rejects parent). If you try to fix this by letting 'instanceof' handle matches conditionally, transitivity is violated. If you replace instanceof with 'getClass()', you violate the Liskov Substitution Principle because a subclass object can no longer act as its supertype in collections. The only solution is favoring Composition over Inheritance: contain a reference of the base, and use an equals() check on the contained reference."
  },
  {
    id: "fc-5",
    category: "Memory & JVM",
    question: "What is 'Object Loitering' and how does it cause memory leaks in garbage-collected environments?",
    answer: "Object Loitering occurs when an application retains an active reference to an object in storage (like a static List, cache, or custom stack array) that it will never query again.",
    deepExplanation: "Even though the object is logically obsolete and will never be accessed by your program, the JVM garbage collector cannot reclaim its memory because a valid GC root reference path still exists. To prevent loitering, write code to null out array elements in stack-like managers immediately upon extraction (e.g., elements[size] = null), or employ WeakHashMaps for caches."
  }
];
