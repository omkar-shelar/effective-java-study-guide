/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { JavaItem } from '../types';

export const chapter6And7Items: JavaItem[] = [
  {
    id: "item-34",
    itemNumber: 34,
    chapterNumber: 6,
    title: "Use enums instead of int constants",
    problemDescription: "Using public static final int constants (the 'int enum pattern') or String constants is highly brittle. It offers zero type safety (you can pass arbitrary integers into a method expecting a specific constant), does not support printing readable labels, requires rebuilding the whole system if constant values shift, and lacks the ability to tie behaviors or custom metadata directly to constants.",
    recommendedPractice: "Employ Java Enums. Use constant-specific method implementations, and utilize the 'Strategy Enum' pattern when multiple constants share common branches of behavioral logic.",
    badCode: `// Bad: "int enum pattern" is fragile, has no namespace safety, and prints uninformative numbers.
public static final int APPLE_FUJI = 0;
public static final int APPLE_PIPPIN = 1;

public static final int ORANGE_NAVEL = 0; // Collides with APPLE_FUJI!
public static final int ORANGE_TEMPLE = 1;

// Compiler allows this catastrophically bad math!
public void setFruitType(int id) { /* ... */ }
// Client code:
setFruitType(APPLE_FUJI - ORANGE_NAVEL); // Legal compile, total logic leak!`,
    goodCode: `// Good: Full type safety, custom data fields, and constant-specific math methods.
public enum PayrollDay {
    MONDAY(PayType.WEEKDAY), 
    TUESDAY(PayType.WEEKDAY), 
    WEDNESDAY(PayType.WEEKDAY), 
    THURSDAY(PayType.WEEKDAY), 
    FRIDAY(PayType.WEEKDAY),
    SATURDAY(PayType.WEEKEND), 
    SUNDAY(PayType.WEEKEND);

    private final PayType payType;
    PayrollDay(PayType payType) { this.payType = payType; }

    int pay(int minutesWorked, int payRate) {
        return payType.pay(minutesWorked, payRate);
    }

    // "Strategy Enum" pattern isolates behavioral branches
    private enum PayType {
        WEEKDAY {
            int overtimePay(int mins, int rate) {
                return mins <= MINS_PER_SHIFT ? 0 : (mins - MINS_PER_SHIFT) * rate / 2;
            }
        },
        WEEKEND {
            int overtimePay(int mins, int rate) {
                return mins * rate / 2; // Time and a half all weekend
            }
        };

        private static final int MINS_PER_SHIFT = 8 * 60;
        abstract int overtimePay(int mins, int rate);

        int pay(int minsWorked, int payRate) {
            int basePay = minsWorked * payRate;
            return basePay + overtimePay(minsWorked, payRate);
        }
    }
}`,
    advantages: [
      "Rigid compile-time type safety—passing invalid enum constants is syntactically impossible.",
      "Custom properties, constructors, and behavior branches encapsulated directly within the enum type.",
      "Beautiful name() and toString() values printed in debug logs rather than raw integers.",
      "Decoupled constant updates without downstream system compiles."
    ],
    disadvantages: [
      "微 (Microscopic) memory and performance overhead of enum load over standard raw compiler primitives (virtually irrelevant in almost all realistic applications)."
    ],
    realWorldUseCases: [
      "java.time.Month, java.time.DayOfWeek",
      "Spring Security Roles, HTTP Status Classes (org.springframework.http.HttpStatus)"
    ],
    seniorInterviewFocus: "What is the 'Strategy Enum' pattern? When should constant-specific behavioral methods be factored into a private inner strategy enum instead of directly implementing abstract methods in the outer enum? (Answer: When multiple enum constants share identical logic, avoiding duplicates)."
  },
  {
    id: "item-36",
    itemNumber: 36,
    chapterNumber: 6,
    title: "Use EnumSet instead of bit fields",
    problemDescription: "Legacy code represents collections of options using bit masks or bitwise logic (e.g. style = BOLD | ITALIC;). This is incredibly hard to read, impossible to debug easily, lacks type-safety, and does not support iteration.",
    recommendedPractice: "Use java.util.EnumSet to represent groups of options.",
    badCode: `// Legacy "Bit Field" pattern
public class TextBad {
    public static final int STYLE_BOLD          = 1 << 0; // 1
    public static final int STYLE_ITALIC        = 1 << 1; // 2
    public static final int STYLE_UNDERLINE     = 1 << 2; // 4
    public static final int STYLE_STRIKETHROUGH = 1 << 3; // 8

    // Client passes "STYLE_BOLD | STYLE_ITALIC"
    public void applyStyles(int styles) {
        if ((styles & STYLE_BOLD) != 0) { /* ... */ }
    }
}`,
    goodCode: `// Modern typesafe configuration
public class TextGood {
    public enum Style { BOLD, ITALIC, UNDERLINE, STRIKETHROUGH }

    // Client passes Set: EnumSet.of(Style.BOLD, Style.ITALIC)
    public void applyStyles(java.util.Set<Style> styles) {
        if (styles.contains(Style.BOLD)) {
            System.out.println("Applying bold styling...");
        }
    }
}`,
    advantages: [
      "Complete type safety and clarity of option listings.",
      "Under-the-hood, EnumSet compiles down to a single bitwise long field anyway, so you get modern objects with the performance speed of raw bits!",
      "Simple, object-based set operations: add, contains, remove."
    ],
    disadvantages: [
      "Cannot easily expand the collection of constants if the enum itself is un-editable."
    ],
    realWorldUseCases: [
      "java.nio.file.LinkOption, java.nio.file.StandardOpenOption (used in Files.newInputStream)"
    ],
    seniorInterviewFocus: "What is the internal implementation of EnumSet? How does it optimize performance depending on the enum size? (Answer: If the enum has <= 64 items, it uses RegularEnumSet backed by a single primitive long field. If > 64, it uses JumboEnumSet backed by a long[] array, remaining highly efficient)."
  },
  {
    id: "item-44",
    itemNumber: 44,
    chapterNumber: 7,
    title: "Favor the use of standard functional interfaces",
    problemDescription: "Custom functional interfaces add clutter, duplication, cognitive load, and reduce interoperability because other developers must study your unique signature patterns instead of standard setups.",
    recommendedPractice: "Reuse the 43 standard functional interfaces in java.util.function. Standardize on the core 6: Operator (Unary/Binary), Predicate, Function, Supplier, and Consumer.",
    badCode: `// Bad: Redundant custom interface complicates developers' learning curve
@FunctionalInterface
public interface StringFilter {
    boolean test(String text); // Redundant with Predicate<String>!
}

public class BadCatalog {
    public void filterAndExecute(StringFilter customFilter) { /* ... */ }
}`,
    goodCode: `// Good: Reuses JDK standard signatures for maximum composability and interoperability
public class GoodCatalog {
    // Reuses standard java.util.function.Predicate
    public void filterAndExecute(java.util.function.Predicate<String> filter) {
        String data = "Sample";
        if (filter.test(data)) {
            System.out.println("Passed validation!");
        }
    }
}`,
    advantages: [
      "Improves API readability and integration across utility frameworks.",
      "Allows the compiler to leverage built-in optimizations.",
      "Supports handy default composition methods (e.g., predicate.and().negate())."
    ],
    disadvantages: [
      "Do NOT use Object wrappers with basic primitives inside functional loops; always prefer primitive specializations (e.g. IntPredicate, LongConsumer) to bypass boxing costs!"
    ],
    realWorldUseCases: [
      "java.util.Collection.removeIf(Predicate)",
      "java.util.concurrent.CompletableFuture.supplyAsync(Supplier)"
    ],
    seniorInterviewFocus: "Explain why standard primitive specializations like DoublePredicate or IntFunction are preferred over Predicate<Double> or Function<Integer, T>. What performance cost is removed? (Autoboxing)."
  },
  {
    id: "item-48",
    itemNumber: 48,
    chapterNumber: 7,
    title: "Use caution when making streams parallel",
    problemDescription: "Simply adding '.parallel()' to a stream can severely degrade performance, result in synchronization blocks, generate race condition bugs, or lock up the entire application container by hijacking the common ForkJoinPool thread pool.",
    recommendedPractice: "Do not parallelize streams unless you have measured the impact and have proven performance benefits. Parallelism yields massive speedups ONLY on large datasets with easily splittable sources (ArrayList, HashMap, arrays) and side-effect-free, lightweight terminal operations.",
    badCode: `// Catastrophic Parallel Stream: Infinite limit generation
// Why? parallel() fails on Stream.iterate because it's not easily splittable
// and calling limit() in parallel requires heavy inter-thread synchronization!
public static void computePrimesParallel() {
    java.util.stream.LongStream.iterate(2, i -> i + 1)
        .parallel() // Throttles completely, infinite loop or lock!
        .filter(MathUtils::isPrime)
        .limit(20)
        .forEach(System.out::println);
}`,
    goodCode: `// Proper Parallel Stream: Easy arithmetic splittable source and pure operation
public static long sumPrimesUpTo(long upperLimit) {
    return java.util.stream.LongStream.rangeClosed(2, upperLimit)
        .parallel() // Safe! Splitting contiguous range of numbers is extremely fast.
        .filter(MathUtils::isPrime)
        .sum(); // Sum is fully associative, making reduction trivial
}`,
    advantages: [
      "Massive multi-core hardware scaling with near-zero programming boilerplate when applied correctly.",
      "Drastic throughput reduction on mathematical computations of simple arrays."
    ],
    disadvantages: [
      "Parallel streams run inside the JVM's default common ForkJoinPool. A locked or slow thread inside a parallel stream call will throttle and hijack all other parallel streams in the system, degrading overall container throughput!"
    ],
    realWorldUseCases: [
      "Heavy analytics engines, local mathematical calculations on vast un-indexed memory blocks"
    ],
    seniorInterviewFocus: "Explain why ArrayList and arrays are excellent parallel streams backings, whereas LinkedList and Stream.iterate are terrible. (Answer: ArrayList has O(1) random access, allowing the Spliterator to split the collection into exact halves. LinkedList requires O(N) traversals to find splits, degrading to linear execution with heavy thread overhead)."
  }
];

class MathUtils {
    static isPrime(n: number): boolean {
        if (n < 2) return false;
        for (let i = 2; i * i <= n; i++) {
            if (n % i === 0) return false;
        }
        return true;
    }
}
