/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuizQuestion } from '../types';

export const quizzesData: QuizQuestion[] = [
  {
    id: "q-1",
    chapterNumber: 11,
    itemNumber: 83,
    question: "When applying Double-Checked Locking for lazy field initialization, why is the 'volatile' modifier strictly required on the field declaration?",
    options: [
      "To ensure that only one thread can initiate the synchronized block.",
      "To prevent the JIT compiler from performing out-of-order writes (publishing a pointer to a half-initialized object before completing its constructor).",
      "To allow the class to implement Serializable automatically.",
      "To force the field to be allocated in Heap space instead of Metaspace."
    ],
    correctIndex: 1,
    explanation: "Without the 'volatile' modifier, instructions can be reordered by the JIT compiler. The compiler may assign memory for the object and bind the memory pointer to the instance variable BEFORE running the constructor code. If another thread reads the instance variable at that exact millisecond, it will find it non-null and read its values, obtaining a corrupt, partially initialized object."
  },
  {
    id: "q-2",
    chapterNumber: 3,
    itemNumber: 10,
    question: "You want to add a value component (e.g. coordinates or properties) to an extended subclass. According to Effective Java, how do we successfully preserve the Liskov Substitution Principle and the Symmetric contract of equals() simultaneously?",
    options: [
      "By overriding equals() in the subclass, using an 'instanceof' check.",
      "By replacing 'instanceof' with a 'getClass()' type check inside equals().",
      "By favoring Composition over Inheritance: avoid extending the base, contain a reference to it, and provide an accessor view.",
      "By making the subclass abstract to prevent standard heap instantiation."
    ],
    correctIndex: 2,
    explanation: "There is no mathematical way to extend an instantiable class and add a value component while preserving the equals contract. Using instanceof violates symmetry (base.equals(sub) is true but sub.equals(base) is false). Using getClass() violates the Liskov Substitution Principle because subclasses are rejected as unequal. The proper solution is Composition (Item 18) — contain a reference of the base, and use an equals() check on the contained reference."
  },
  {
    id: "q-3",
    chapterNumber: 5,
    itemNumber: 31,
    question: "According to Joshua Bloch's PECS rule, what bounded wildcard annotations should be applied to the parameters of a method: 'public <E> void merge(Collection<E> first, Collection<E> second)'?",
    options: [
      "No wildcards are needed because collections are already covariant.",
      "first should be <? super E> and second should be <? extends E>.",
      "If first and second only produce elements to be merged, use <? extends E> for both.",
      "If we write elements into first, use <? extends E>; if we read from second, use <? super E>."
    ],
    correctIndex: 2,
    explanation: "PECS stands for Producer-Extends, Consumer-Super. If a collection is producing/supplying elements (we read from it to do something), use <? extends E>. If both parameters are producing elements to be combined, <? extends E> offers the greatest polymorphism, letting a Stack<Number> merge both List<Integer> and List<Double>."
  },
  {
    id: "q-4",
    chapterNumber: 6,
    itemNumber: 36,
    question: "Why does Effective Java advise to use EnumSet instead of standard bitwise mask integers (like STYLE_BOLD = 1 << 0) for representing groups of options?",
    options: [
      "Because bitwise shifts are no longer supported in modern Java virtual machines.",
      "Because EnumSet is faster, using binary tree collections rather than primitive bits.",
      "Because EnumSet provides full typesafe options, prints readable labels, and internally compiles down to a single primitive long field anyway, giving object safety with raw bit speeds.",
      "Because EnumSet supports direct JSON serialization without any third-party parsers."
    ],
    correctIndex: 2,
    explanation: "Representing option groups with bit fields yields terrible log outputs (simply prints a number like 5 instead of readable tags) and lacks typesafety. EnumSet solves this beautifully: it acts like a clean, typesafe collection, but is implemented under-the-hood via bitwise long bitmasks (for enums with <=64 options), meaning it shares identical CPU performance with raw bit fields!"
  },
  {
    id: "q-5",
    chapterNumber: 12,
    itemNumber: 85,
    question: "What is the primary danger of using Java's default native serialization format (ObjectInputStream.readObject) to deserialize untrusted user files?",
    options: [
      "It generates heavy CPU bottlenecks due to poor character encoding parsing.",
      "It throws unexpected OutOfMemoryErrors due to the lack of array capacity caching.",
      "It allows attackers to trigger arbitrary execution paths (Remote Code Execution, or RCE) via malicious 'Gadget Chains' within the classpath.",
      "It forces the browser to prompt the user for frame permissions."
    ],
    correctIndex: 2,
    explanation: "Java serialization reads the raw stream to instantiate objects, bypassing constructors entirely. If malicious users feed custom byte flows containing chains of classes (gadgets) that exist in the JVM's classpath, the deserializer can execute system actions (e.g. writing system configurations or running bash tasks) during the byte-reading process, creating massive security hazards."
  }
];
