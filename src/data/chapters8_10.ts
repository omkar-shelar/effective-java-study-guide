/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { JavaItem } from '../types';

export const chapter8To10Items: JavaItem[] = [
  {
    id: "item-50",
    itemNumber: 50,
    chapterNumber: 8,
    title: "Make defensive copies when needed",
    problemDescription: "Java is a safe language, but classes can easily be subverted. If a public class allows clients to supply mutable references to its constructor, or returns pointers to mutable fields, the internal invariants of that class can be silently corrupted by external actors without the class's knowledge.",
    recommendedPractice: "Assume that clients of your class will do their best to destroy its invariants. You must defend your state: make a defensive copy of each mutable parameter passed to a constructor, and make defensive copies of mutable internal fields before returning them from accessors.",
    badCode: `// Bad: Highly vulnerable to internal mutation!
public final class Period {
    private final java.util.Date start;
    private final java.util.Date end;

    public Period(java.util.Date start, java.util.Date end) {
        if (start.compareTo(end) > 0) throw new IllegalArgumentException();
        this.start = start; // Stores exact reference!
        this.end = end;
    }

    public java.util.Date getStart() { return start; } // Exposes reference!
}

// Exploit code:
java.util.Date start = new java.util.Date();
java.util.Date end = new java.util.Date();
Period p = new Period(start, end);
end.setYear(78); // Silently corrupts the Period invariants!`,
    goodCode: `// Good: Completely bulletproofed via defensive copying
public final class Period {
    private final java.util.Date start;
    private final java.util.Date end;

    public Period(java.util.Date start, java.util.Date end) {
        // Defensive copy parameters before validate!
        this.start = new java.util.Date(start.getTime());
        this.end = new java.util.Date(end.getTime());

        if (this.start.compareTo(this.end) > 0) {
            throw new IllegalArgumentException();
        }
    }

    // Defensive copy on accessor return
    public java.util.Date getStart() { 
        return new java.util.Date(start.getTime()); 
    }
    
    public java.util.Date getEnd() { 
        return new java.util.Date(end.getTime()); 
    }
    // Alternatively, use modern immutable java.time.Instant or LocalDate instead of obsolete Date!
}`,
    advantages: [
      "Secures internal state bounds against deliberate or accidental mutations.",
      "Ensures invariants remain strictly consistent over the entire lifetime of the instances."
    ],
    disadvantages: [
      "Copying objects has a microscopic overhead in CPU and heap space.",
      "Clone() must not be used to copy parameters whose class is subclassable by untrusted parties."
    ],
    realWorldUseCases: [
      "Any security-critical context (e.g. cryptography parameters, file permissions storage)"
    ],
    seniorInterviewFocus: "Why should you perform the defensive copy *before* the validation check? (Answer: To prevent the TOCTOU hazard—Time-of-Check to Time-of-Use. In multithreaded systems, another thread could mutate the reference parameter between compiling validations and storing inside class)."
  },
  {
    id: "item-52",
    itemNumber: 52,
    chapterNumber: 8,
    title: "Use overloading judiciously",
    problemDescription: "Overloaded methods have their invocation decided statically at compile time based strictly on the declared reference type. Overridden methods have their invocation decided dynamically at runtime based on the actual concrete runtime instance type. Utilizing overloading confusingly leads to silent bugs where the wrong method variant is executed.",
    recommendedPractice: "Avoid confusing uses of overloading. A safe rule is never to write two overloads with the same number of parameters where parameter types can be boxed/unboxed or assigned to each other.",
    badCode: `// Bad: Highly confusing overloading causes static classification
public class CollectionClassifier {
    public static String classify(java.util.Set<?> s) { return "Set"; }
    public static String classify(java.util.List<?> l) { return "List"; }
    public static String classify(java.util.Collection<?> c) { return "Unknown Collection"; }

    public static void main(String[] args) {
        java.util.Collection<?>[] collections = {
            new java.util.HashSet<>(),
            new java.util.ArrayList<>(),
            new java.util.HashMap<>().values()
        };

        // Prints "Unknown Collection" three times!
        for (java.util.Collection<?> c : collections) {
            System.out.println(classify(c)); // Resolved static-only at compile time!
        }
    }
}`,
    goodCode: `// Good: Use explicit type verification or distinct method names
public class CollectionClassifierGood {
    // Single consolidated method uses dynamic instanceof checks (or separate names)
    public static String classify(java.util.Collection<?> c) {
        if (c instanceof java.util.Set) {
            return "Set";
        }
        if (c instanceof java.util.List) {
            return "List";
        }
        return "Unknown Collection";
    }
}`,
    advantages: [
      "Eliminates subtle bugs where parameter overloading resolution skews outcomes.",
      "Improves API readability and reduces cognitive load on developers."
    ],
    disadvantages: [
      "Requires unique names for methods serving similar inputs (like writeBoolean, writeInt instead of write)."
    ],
    realWorldUseCases: [
      "java.io.ObjectOutputStream.writeBoolean(boolean), writeInt(int) (uses unique names to avoid overloading confusion)"
    ],
    seniorInterviewFocus: "Explain the difference in how the JVM resolves Overloading vs Overriding at execution level. Which one uses static dispatch (invokevirtual vs invokestatic compile options)?"
  },
  {
    id: "item-60",
    itemNumber: 60,
    chapterNumber: 9,
    title: "Avoid float and double if exact answers are required",
    problemDescription: "Floating-point primitives (float and double) do not provide exact answers because they use binary floating-point arithmetic (IEEE 754), which cannot represent fractions like 0.1, 0.01, or 0.001 exactly. Representing currency values with float or double leads to rounding errors that directly corrupt accounts.",
    recommendedPractice: "Always use BigDecimal, int, or long for monetary or highly critical calculations.",
    badCode: `// Bad: Floating point truncation error is obvious
public static void buyCandiesDouble() {
    double funds = 1.00;
    int itemsBought = 0;
    for (double price = 0.10; funds >= price; price += 0.10) {
        funds -= price;
        itemsBought++;
    }
    // Prints: Bought 3 items. Remaining funds: $0.3999999999999999! (Mathematical failure)
    System.out.println("Bought " + itemsBought + " items. Remaining: " + funds);
}`,
    goodCode: `// Good: Absolute precision using BigDecimal (must use String constructor!)
public static void buyCandiesBigDecimal() {
    java.math.BigDecimal funds = new java.math.BigDecimal("1.00"); // Standard String constructor!
    java.math.BigDecimal price = new java.math.BigDecimal("0.10");
    int itemsBought = 0;
    
    // Proper comparison loop using compareTo
    while (funds.compareTo(price) >= 0) {
        funds = funds.subtract(price);
        price = price.add(new java.math.BigDecimal("0.10"));
        itemsBought++;
    }
    // Prints: Bought 4 items. Remaining funds: $0.00! Perfect!
    System.out.println("Bought " + itemsBought + " items. Remaining: " + funds);
}`,
    advantages: [
      "Precludes mathematical calculation errors across ledger books.",
      "Full rounding mode configuration control (e.g. RoundingMode.HALF_EVEN)."
    ],
    disadvantages: [
      "BigDecimal is an object, so math operations must use method notation (.add, .subtract) rather than native operators, and it has micro-heap allocation costs."
    ],
    realWorldUseCases: [
      "Payment processing architectures (e.g., Stripe SDK bindings, Banking ledgers)"
    ],
    seniorInterviewFocus: "Why is new BigDecimal(0.1) considered a code smell? (Answer: Because it still passes the binary-represented 0.1 double, creating a value like 0.10000000000000000555. You MUST use new BigDecimal('0.1') String constructor for real precision)."
  },
  {
    id: "item-61",
    itemNumber: 61,
    chapterNumber: 9,
    title: "Prefer primitive types to boxed primitives",
    problemDescription: "Mixing primitives and boxed wrappers causes several issues: 1. Extreme overhead of garbage collections due to constant boxing caches stress. 2. A hidden risk where applying a comparison operator to two wraps queries 'identity' instead of 'value'. 3. Unboxing a null wrapper instantly results in a sudden NullPointerException.",
    recommendedPractice: "Default to primitive types wherever possible. Only use boxed wrappers inside Collections generics signatures or reflection models.",
    badCode: `// 1. Silent NullPointerException!
public class WrapperLeak {
    private static Integer i; // Defaults to null!

    public static void main(String[] args) {
        // Explodes with NullPointerException! JVM tries to auto-unbox 'i' to compare with primitive 42
        if (i == 42) {
            System.out.println("Match!");
        }
    }
}

// 2. Slow performance block:
Long sum = 0L; // Boxed wrapper!
for (long i = 0; i < Integer.MAX_VALUE; i++) {
    sum += i; // Instantiates 2 billion wrapper objects!
}`,
    goodCode: `// 1. Always check for null, or prefer primitive properties
public class WrapperFixed {
    private static int i; // Primitive defaults to 0!

    public static void main(String[] args) {
        if (i == 42) {
            System.out.println("Match!");
        }
    }
}

// 2. Faster performance block:
long sum = 0L; // Primitive long!
for (long i = 0; i < Integer.MAX_VALUE; i++) {
    sum += i; // Pure CPU math! No garbage generation.
}`,
    advantages: [
      "Dramatically reduced Heap allocation profile (OOM prevention).",
      "Protection from random NullPointerExceptions inside comparisons."
    ],
    disadvantages: [
      "Cannot use primitives directly in Standard Java generic parameters (e.g., must specify List<Integer>, not List<int>)."
    ],
    realWorldUseCases: [
      "High frequency database processing layers, stream counters."
    ],
    seniorInterviewFocus: "Detail the exact JVM execution behavior of Autoboxing. Describe how applying '==' operator directly to two separate 'new Integer(42)' references behaves compared to unboxed variables."
  },
  {
    id: "item-69",
    itemNumber: 69,
    chapterNumber: 10,
    title: "Use exceptions only for exceptional conditions",
    problemDescription: "Using exceptions for basic logic flow control rather than actual errors is a massive anti-pattern. Developers occasionally attempt to write loops terminated by catching IndexOutOfBoundsException rather than verifying boundary conditions, wrongly assuming exceptions bypass boundary checks inside JIT execution.",
    recommendedPractice: "Only ever throw and catch exceptions for actual, exceptional anomalies. Let APIs provide standard state-testing accessor methods (like Iterator.hasNext) to guide execution flows.",
    badCode: `// Catastrophic: Exceptions used to control loop termination!
// It is slower, incredibly unreadable, and hides other array index bugs in the loop!
public void processElements(String[] array) {
    try {
        int i = 0;
        while (true) {
            System.out.println(array[i++].toUpperCase());
        }
    } catch (ArrayIndexOutOfBoundsException e) {
        // Loop terminated! Extreme code smell!
    }
}`,
    goodCode: `// Good: Standard, readable boundary inspection
public void processElementsGood(String[] array) {
    for (String element : array) {
        if (element != null) {
            System.out.println(element.toUpperCase());
        }
    }
}`,
    advantages: [
      "Exceptions in Java are expensive; avoiding flow control exceptions removes heavy stack trace compilation overhead.",
      "Reduces logic bugs—using exceptions as control flow can mask unrelated crashes inside the block."
    ],
    disadvantages: [
      "Requires careful API layouts with state-testing methods (e.g. hasNext) or state-returning optional responses."
    ],
    realWorldUseCases: [
      "Spring controller validation loops, standard arrays structures."
    ],
    seniorInterviewFocus: "Why is throwing and catching exceptions so computationally expensive in the JVM? (Answer: Because creating an exception requires the JVM to traverse the execution stack and capture the entire thread stack trace—thread state, local pointers, files—via Throwable.fillInStackTrace())."
  }
];
