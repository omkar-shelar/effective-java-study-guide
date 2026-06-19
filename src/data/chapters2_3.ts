/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { JavaItem } from '../types';

export const chapter2And3Items: JavaItem[] = [
  {
    id: "item-1",
    itemNumber: 1,
    chapterNumber: 2,
    title: "Consider static factory methods instead of constructors",
    problemDescription: "Java constructors have severe limitations: they must match the class name (lacking semantic clarity for overloaded options), they cannot return subtypes, and they are forced to return a brand-new instance upon every single invocation.",
    recommendedPractice: "Provide public static methods that return instances of the class. Use naming conventions such as: valueOf, of, getInstance, newInstance, getType, and newType.",
    badCode: `// Traditional constructor instantiation lacks semantic clarity.
// Hard to distinguish what parameters represent without reading javadocs.
public class BooleanWrapper {
    private final boolean value;
    
    @Deprecated
    public BooleanWrapper(boolean value) {
        this.value = value;
    }
}
// Client code: ALWAYS creates a new heap object!
BooleanWrapper flag = new BooleanWrapper(true);`,
    goodCode: `public class BooleanWrapper {
    private final boolean value;

    // Cache pre-constructed immutable values to save memory (Flyweight)
    public static final BooleanWrapper TRUE = new BooleanWrapper(true);
    public static final BooleanWrapper FALSE = new BooleanWrapper(false);

    private BooleanWrapper(boolean value) {
        this.value = value;
    }

    // Static Factory Method - instance control
    public static BooleanWrapper valueOf(boolean value) {
        return value ? TRUE : FALSE;
    }
}
// Client code: Reuses cached references instantly
BooleanWrapper flag = BooleanWrapper.valueOf(true);`,
    advantages: [
      "Unlike constructors, they have descriptive, custom names (e.g., BigInteger.probablePrime).",
      "They are not required to create a new object each time they're called (Flyweight pattern / instance matching).",
      "They can return an object of any subtype of their return type, giving complete architectural decoupling.",
      "The class of the returned object can vary from call to call as a function of the input parameters (e.g., EnumSet returns RegularEnumSet or JumboEnumSet)."
    ],
    disadvantages: [
      "Classes without public or protected constructors cannot be subclassed (breaks inheritance, although this enforces composition under Item 18).",
      "They are not readily distinguishable from other static methods in API documentation."
    ],
    realWorldUseCases: [
      "java.lang.Boolean.valueOf(boolean)",
      "java.util.Collections.unmodifiableList(List)",
      "java.util.EnumSet.of(...)"
    ],
    seniorInterviewFocus: "Understand 'Instance Control'. How do Flyweight caching mechanisms like JVM's IntegerCache (-XX:AutoBoxCacheMax) utilize static factory methods to prevent performance regression in autoboxing?"
  },
  {
    id: "item-2",
    itemNumber: 2,
    chapterNumber: 2,
    title: "Consider a builder when faced with many constructor parameters",
    problemDescription: "Telescoping constructors (many overloaded constructors with escalating parameters) are incredibly hard to write, read, and maintain. The alternative—using the JavaBeans pattern (parameterless constructor + setters)—allows an object to be in a highly unstable, inconsistent state partway through its construction and prevents the class from being made immutable.",
    recommendedPractice: "Use a customized Builder nested class. Collect all parameters using fluent setter-like methods, then call build() to return the immutable, validated outer instance.",
    badCode: `// Telescope Constructor: Fragile, prone to parameters transposition bugs.
public class NutritionFacts {
    private final int servingSize;  // Required
    private final int servings;     // Required
    private final int calories;     // Optional
    private final int fat;          // Optional
    private final int sodium;       // Optional

    public NutritionFacts(int servingSize, int servings) {
        this(servingSize, servings, 0);
    }
    public NutritionFacts(int servingSize, int servings, int calories) {
        this(servingSize, servings, calories, 0);
    }
    public NutritionFacts(int servingSize, int servings, int calories, int fat) {
        this(servingSize, servings, calories, fat, 0);
    }
    public NutritionFacts(int servingSize, int servings, int calories, int fat, int sodium) {
        this.servingSize = servingSize;
        this.servings = servings;
        this.calories = calories;
        this.fat = fat;
        this.sodium = sodium;
    }
}`,
    goodCode: `// Builder Pattern with defensive parameters validation
public class NutritionFacts {
    private final int servingSize;
    private final int servings;
    private final int calories;
    private final int fat;
    private final int sodium;

    public static class Builder {
        // Required parameters
        private final int servingSize;
        private final int servings;
        // Optional parameters - initialized to default values
        private int calories = 0;
        private int fat = 0;
        private int sodium = 0;

        public Builder(int servingSize, int servings) {
            this.servingSize = servingSize;
            this.servings = servings;
        }

        public Builder calories(int val) { calories = val; return this; }
        public Builder fat(int val) { fat = val; return this; }
        public Builder sodium(int val) { sodium = val; return this; }

        public NutritionFacts build() {
            return new NutritionFacts(this);
        }
    }

    private NutritionFacts(Builder builder) {
        // Validate invariants on building to avoid TOCTOU (Time-of-Check to Time-of-Use) security exploits
        if (builder.servingSize <= 0) throw new IllegalArgumentException("Serving size must be positive");
        this.servingSize = builder.servingSize;
        this.servings = builder.servings;
        this.calories = builder.calories;
        this.fat = builder.fat;
        this.sodium = builder.sodium;
    }
}`,
    advantages: [
      "Provides readable, fluent API styling.",
      "Safeguards class immutability because setters are removed and variables are final.",
      "Enables complex parameters validations and ensures clean multi-arg check invariants (e.g. check standard bounds).",
      "Adaptable across hierarchies (using bounded recursive generic parameters—known as the Simulated Self-Type or Curried idiom)."
    ],
    disadvantages: [
      "Creation of the builder object adds a microscopic overhead in memory and performance, potentially noticeable in ultra-low latency scenarios.",
      "Requires boilerplates, though mitigated by IDE generators or Lombok's @Builder annotation."
    ],
    realWorldUseCases: [
      "java.lang.StringBuilder",
      "com.google.common.cache.CacheBuilder",
      "java.net.http.HttpClient.Builder"
    ],
    seniorInterviewFocus: "How to apply Builders in subclass hierarchies (Hierarchical Builders with covariant return types)? Explain the usage of the abstract build() method returning 'this' with generic self-types to allow seamless method training across subclass methods."
  },
  {
    id: "item-3",
    itemNumber: 3,
    chapterNumber: 2,
    title: "Enforce the singleton property with a private constructor or an enum type",
    problemDescription: "A singleton is a class that is instantiated exactly once. Standard final instance designs are highly vulnerable to reflection attacks (making a private constructor public) and serialization/de-serialization loops which automatically forge new instances on state restoration.",
    recommendedPractice: "Declare a single-element enum type to enforce perfect Singleton resilience.",
    badCode: `// Problematic Class-based Singleton
public class UserRegistry implements Serializable {
    public static final UserRegistry INSTANCE = new UserRegistry();
    private UserRegistry() {
         // Reflection can still bypass this with setAccessible(true)
    }
    
    // Missing readResolve() means deserialization creates new objects!
    protected Object readResolve() {
        return INSTANCE; // Essential, but often forgotten by amateur developers
    }
}`,
    goodCode: `// Preferred Way: Ironclad Enum Singleton
public enum UserRegistry {
    INSTANCE;

    private final Map<String, String> cache = new ConcurrentHashMap<>();

    public void register(String key, String value) {
        cache.put(key, value);
    }
    
    public String get(String key) {
        return cache.get(key);
    }
}
// Robustness: Automatically serialized, strictly guarded against reflection!`,
    advantages: [
      "Absolute protection against serialization and deserialization duplicate creation without any custom readResolve boilerplate.",
      "Absolute, compiler-level guarantee against reflection constructor attacks.",
      "Simpler to write and highly idiomatic in modern Java."
    ],
    disadvantages: [
      "An enum cannot extend an arbitrary superclass (though it can implement any interface, which remains fully mockable for test injection)."
    ],
    realWorldUseCases: [
      "Runtime.getRuntime() (classic singleton style)",
      "Caching/registry services in lightweight microservice configurations"
    ],
    seniorInterviewFocus: "How does Java ensure Enum Singletons are safe from reflection? Answer: The Reflection API (specifically Constructor.newInstance) checks if the class's modifiers include the ENUM flag and throws an IllegalArgumentException if you try to instantiate it."
  },
  {
    id: "item-4",
    itemNumber: 4,
    chapterNumber: 2,
    title: "Enforce noninstantiability with a private constructor",
    problemDescription: "Utility classes—classes containing only static fields and static methods (like java.lang.Math or java.util.Arrays)—are occasionally instantiated by users accidentally. Users may mistake them for standard classes, or are led astray because the compiler implicitly generates a public parameterless default constructor in the absence of written constructors.",
    recommendedPractice: "Provide a private constructor that is explicitly documented and structurally throws an AssertionError if executing.",
    badCode: `// Abstract classes do NOT prevent instantiability!
// Subclassed utilities can still be created, confusing API readers.
public abstract class StringUtils {
    public static boolean isEmpty(String str) {
        return str == null || str.isEmpty();
    }
}`,
    goodCode: `public final class StringUtils {
    // Suppress default constructor for noninstantiability
    private StringUtils() {
        // Enforce guard against internal/reflection calls
        throw new AssertionError("Cannot instantiate utility class!");
    }

    public static boolean isEmpty(String str) {
        return str == null || str.isEmpty();
    }
}`,
    advantages: [
      "Provides foolproof prevention of redundant object allocation.",
      "Documentative clarity: Signals explicitly to API users that the class is meant solely for utility static invocation."
    ],
    disadvantages: [
      "The class cannot be subclassed (which is usually a benefit for utility libraries)."
    ],
    realWorldUseCases: [
      "java.lang.Math",
      "java.util.Collections",
      "java.util.Arrays"
    ],
    seniorInterviewFocus: "Explain why making a class abstract does NOT prevent instantiation. Detail how declaring a private constructor with an AssertionError handles internal reflection bypasses or subclass attempts."
  },
  {
    id: "item-5",
    itemNumber: 5,
    chapterNumber: 2,
    title: "Prefer dependency injection to hardwiring resources",
    problemDescription: "Hardcoding a dynamic resource dependency inside a class restricts its usage to a single configuration. It completely inhibits testing because mock objects cannot be loaded or swapped in.",
    recommendedPractice: "Pass the underlying resource into the constructor when instantiating the class, or use custom Dependency Injection frameworks.",
    badCode: `// Static utility or singleton locking the Dictionary dependency
public class SpellChecker {
    private static final Lexicon dictionary = new EnglishDictionary(); // Hardcoded!

    private SpellChecker() {} // Noninstantiable

    public static boolean isValid(String word) {
        return dictionary.contains(word);
    }
}`,
    goodCode: `// Flexible, testable design via constructor injection
public class SpellChecker {
    private final Lexicon dictionary;

    // Pass the dependent object explicitly (Injection)
    public SpellChecker(Lexicon dictionary) {
        this.dictionary = java.util.Objects.requireNonNull(dictionary);
    }

    public boolean isValid(String word) {
        return dictionary.contains(word);
    }
}`,
    advantages: [
      "Increases testability by enabling standard mocks (e.g., Mockito mocks) for rapid unit isolation.",
      "Promotes clean separation of concerns and high reusability of the central checker block.",
      "Enhances flexibility: Works effortlessly with any implementation of the dependency interface."
    ],
    disadvantages: [
      "In massive projects, manually wiring hundreds of classes can lead to 'wiring boilerplate' (this trade-off is resolved by Spring, Dagger, or Guice IoC Containers)."
    ],
    realWorldUseCases: [
      "Spring Framework Core Spring Beans DI (@Autowired)",
      "Guice/Dagger dependency injection frameworks"
    ],
    seniorInterviewFocus: "How does Dependency Injection relate to SOLID principles? (Strictly maps to the Dependency Inversion Principle — high-level modules should not depend on low-level modules, both should depend on abstractions)."
  },
  {
    id: "item-6",
    itemNumber: 6,
    chapterNumber: 2,
    title: "Avoid creating unnecessary objects",
    problemDescription: "Allocating redundant objects causes constant garbage collection cycles and memory churn. Autoboxing is a hidden culprit, creating millions of Wrapper objects under the hood inside simple counters.",
    recommendedPractice: "Reuse immutable objects. Refactor out expensive objects (like regex Pattern matchers) to a static field instead of instantiating inside hot code paths. Avoid heavy auto-boxing wrapper operations.",
    badCode: `// Extreme performance drag due to boxing and regex object instantiations
public class MathUtils {
    // 1. Unnecessary object creation inside hot loop:
    public static long sumAll() {
        Long sum = 0l; // Wrap wrapper!
        for (long i = 0; i < Integer.MAX_VALUE; i++) {
            sum += i; // Implicitly creates Integer.MAX_VALUE instances of Long!
        }
        return sum;
    }

    // 2. String.matches compiles regex Pattern again and again:
    public static boolean isRomanNumeralBad(String s) {
        return s.matches("^(?=.)M*(C[MD]|D?C{0,3})(X[CL]|L?X{0,3})(I[XV]|V?I{0,3})$");
    }
}`,
    goodCode: `public class MathUtils {
    // 1. Primitive variables avoid boxing cost entirely
    public static long sumAll() {
        long sum = 0L; // Primitive long is fast!
        for (long i = 0; i < Integer.MAX_VALUE; i++) {
            sum += i;
        }
        return sum;
    }

    // 2. Prefit and pre-compile the Pattern representing the regex
    private static final java.util.regex.Pattern ROMAN = java.util.regex.Pattern.compile(
        "^(?=.)M*(C[MD]|D?C{0,3})(X[CL]|L?X{0,3})(I[XV]|V?I{0,3})$"
    );

    public static boolean isRomanNumeralGood(String s) {
        return ROMAN.matcher(s).matches();
    }
}`,
    advantages: [
      "Significant reduction in GC pauses and memory footprint.",
      "Massive throughput benefits on high-performance execution loops."
    ],
    disadvantages: [
      "Careful design must watch for 'lazy initialization' over-optimizations. Do not use object pooling to avoid GC unless the objects are extremely heavyweight (e.g. database connections); the modern JVM garbage collector is incredibly fast at collecting short-lived, transient objects."
    ],
    realWorldUseCases: [
      "Boolean.valueOf() returning cached values",
      "java.util.regex.Pattern static instances in libraries"
    ],
    seniorInterviewFocus: "Describe Autoboxing performance impacts. How can standard numerical collection operations trigger silent boxing? (e.g., adding primitive elements into regular Object-based Java Collections like ArrayList)."
  },
  {
    id: "item-7",
    itemNumber: 7,
    chapterNumber: 2,
    title: "Eliminate obsolete object references",
    problemDescription: "Obsolete object references—stored in memory but never to be accessed again—lead to memory leaks (sometimes called 'loitering' references). Unintentional retention happens when a class manages its own memory, in caches, or during callback/listener registrations.",
    recommendedPractice: "Null out references as soon as they become obsolete, use WeakHashMap for caches, and write unregister methods for API listeners.",
    badCode: `// Memory Leak: Elements in matching array are never garbage collected!
public class Stack {
    private Object[] elements;
    private int size = 0;
    private static final int DEFAULT_INITIAL_CAPACITY = 16;

    public Stack() {
        elements = new Object[DEFAULT_INITIAL_CAPACITY];
    }

    public void push(Object e) {
        ensureCapacity();
        elements[size++] = e;
    }

    public Object pop() {
        if (size == 0) throw new EmptyStackException();
        return elements[--size]; // Obsolete reference loiters in array storage!
    }
    
    private void ensureCapacity() {
        if (elements.length == size)
            elements = Arrays.copyOf(elements, 2 * size + 1);
    }
}`,
    goodCode: `public class Stack {
    private Object[] elements;
    private int size = 0;
    private static final int DEFAULT_INITIAL_CAPACITY = 16;

    public Stack() {
        elements = new Object[DEFAULT_INITIAL_CAPACITY];
    }

    public void push(Object e) {
        ensureCapacity();
        elements[size++] = e;
    }

    public Object pop() {
        if (size == 0) throw new EmptyStackException();
        Object result = elements[--size];
        elements[size] = null; // ELIMINATE obsolete reference for GC!
        return result;
    }
    
    private void ensureCapacity() {
        if (elements.length == size)
            elements = Arrays.copyOf(elements, 2 * size + 1);
    }
}`,
    advantages: [
      "Complete evasion of OutOfMemoryError (OOM) leaks in production systems.",
      "Ensures memory profiles remain predictable over long-running executions."
    ],
    disadvantages: [
      "Over-nullifying variables adds code visual clutter. This should only be done when a class acts as its own memory manager (like a custom array container)."
    ],
    realWorldUseCases: [
      "Custom caches that utilize WeakHashMap",
      "System callback pools using WeakReference"
    ],
    seniorInterviewFocus: "How do WeakReference, SoftReference, and PhantomReference differ, and how can they be used to design cash clearing strategies to prevent Heap exhaustion?"
  },
  {
    id: "item-9",
    itemNumber: 9,
    chapterNumber: 2,
    title: "Prefer try-with-resources to try-finally",
    problemDescription: "Before Java 7, resource cleanup relied on try-finally blocks. When nested or handling multiple resources, they are deeply unreadable, highly verbose, and have a major flaw: if an exception hits inside both the work block and the close() block, the close() exception suppresses the main work exception, making root-cause bug isolation impossible.",
    recommendedPractice: "Implement AutoCloseable in custom resources and always use try-with-resources when working with streams or sockets.",
    badCode: `// Bad: Highly verbose, suppresses important primary exceptions
public static String firstLineOfFileBad(String path) throws IOException {
    BufferedReader br = new BufferedReader(new FileReader(path));
    try {
        return br.readLine();
    } finally {
        // If this close fails, it completely masks the readLine exception!
        br.close();
    }
}`,
    goodCode: `// Good: Auto-compiled close call, suppresses inner exceptions visually (suppressed exceptions are stored in Throwable stack)
public static String firstLineOfFileGood(String path) throws IOException {
    try (BufferedReader br = new BufferedReader(new FileReader(path))) {
        return br.readLine();
    }
    // Automatically invokes br.close() correctly no matter what!
}`,
    advantages: [
      "Maximum readability and elimination of nested finally code verbosity.",
      "Handles multiple resources effortlessly (comma-separated inside try parentheses).",
      "Suppressed exceptions are preserved in the stack trace, showing the secondary issues clearly."
    ],
    disadvantages: [
      "The resource must conform to and implement the AutoCloseable interface to participate in the mechanism."
    ],
    realWorldUseCases: [
      "JDBC Connection and Statement handling",
      "File/Network socket I/O loops"
    ],
    seniorInterviewFocus: "Explain the concept of 'Suppressed Exceptions' introduced in Java 7 for try-with-resources. How do you retrieve suppressed exceptions from a caught Throwable? (via throwable.getSuppressed())."
  },
  {
    id: "item-10",
    itemNumber: 10,
    chapterNumber: 3,
    title: "Obey the general contract when overriding equals",
    problemDescription: "Bypassing or incorrectly implementing the rules of Object.equals(Object) results in unstable, chaotic program failures when the object interacts with hash-based or collection-related standard templates (HashMap, Collections).",
    recommendedPractice: "Obey the contract precisely (Reflexive, Symmetric, Transitive, Consistent, Non-null). Optimize with reference checks using ==, instanceof, casts, and complete significant field comparisons.",
    badCode: `// Symmetric Violation: Point doesn't know about ColorPoint
public class Point {
    private final int x;
    private final int y;
    public Point(int x, int y) { this.x = x; this.y = y; }
    
    @Override public boolean equals(Object o) {
        if (!(o instanceof Point)) return false;
        Point p = (Point) o;
        return p.x == x && p.y == y;
    }
}

public class ColorPoint extends Point {
    private final Color color;
    public ColorPoint(int x, int y, Color color) {
        super(x, y);
        this.color = color;
    }
    
    // Broken symmetry or broken transitivity if we try to fix symmetry inline!
    @Override public boolean equals(Object o) {
         if (!(o instanceof ColorPoint)) return false;
         return super.equals(o) && ((ColorPoint) o).color == color;
    }
}`,
    goodCode: `// Fix via Composition instead of Inheritance (Item 18)
public class ColorPoint {
    private final Point point;
    private final Color color;

    public ColorPoint(int x, int y, Color color) {
        this.point = new Point(x, y);
        this.color = java.util.Objects.requireNonNull(color);
    }

    // View method to access Point coordinates safely
    public Point asPoint() { return point; }

    @Override public boolean equals(Object o) {
        if (!(o instanceof ColorPoint)) return false;
        ColorPoint cp = (ColorPoint) o;
        return cp.point.equals(point) && cp.color.equals(color);
    }
    
    @Override public int hashCode() {
        return 31 * point.hashCode() + color.hashCode();
    }
}`,
    advantages: [
      "Ensures the absolute stability of collections like ArrayList, HashSet, structures.",
      "Reduces unpredictable bugs related to search operations in custom sets."
    ],
    disadvantages: [
      "Writing a bulletproof equals requires strict care and attention to float/double fields wrapping, subtyping boundaries, and corresponding hashCode parity."
    ],
    realWorldUseCases: [
      "Any domain value object or entity class used in custom collections"
    ],
    seniorInterviewFocus: "Explain the 'Subclass Problem' of equals: 'There is no way to extend an instantiable class and add a value component while preserving the equals contract.' Give example of how getClass() instead of instanceof breaks Liskov Substitution Principle."
  },
  {
    id: "item-11",
    itemNumber: 11,
    chapterNumber: 3,
    title: "Always override hashCode when you override equals",
    problemDescription: "If you override equals but omit overriding hashCode, equal objects will return completely different hash numbers. As a direct result, map operations fail and objects stored inside a HashMap or HashSet vanish entirely during lookup, even though they are mathematically 'equal'.",
    recommendedPractice: "Write a matching hashCode implementation using a prime multiplication constant (typically 31) derived from the exact same 'significant' fields used inside equals.",
    badCode: `// Equal phonenumbers will have totally separate memory-address based hashcodes!
public class PhoneNumber {
    private final short areaCode, prefix, lineNum;

    public PhoneNumber(int areaCode, int prefix, int lineNum) {
        this.areaCode = (short) areaCode;
        this.prefix = (short) prefix;
        this.lineNum = (short) lineNum;
    }

    @Override public boolean equals(Object o) {
        if (o == this) return true;
        if (!(o instanceof PhoneNumber)) return false;
        PhoneNumber pn = (PhoneNumber) o;
        return pn.lineNum == lineNum && pn.prefix == prefix && pn.areaCode == areaCode;
    }
    // OMITTED: hashCode()!
}`,
    goodCode: `public class PhoneNumber {
    private final short areaCode, prefix, lineNum;
    private int hashCode; // Lazy initialized hash cache for performance optimization

    public PhoneNumber(int areaCode, int prefix, int lineNum) {
        this.areaCode = (short) areaCode;
        this.prefix = (short) prefix;
        this.lineNum = (short) lineNum;
    }

    @Override public boolean equals(Object o) {
        if (o == this) return true;
        if (!(o instanceof PhoneNumber)) return false;
        PhoneNumber pn = (PhoneNumber) o;
        return pn.lineNum == lineNum && pn.prefix == prefix && pn.areaCode == areaCode;
    }

    // Classic prime 31 multiplier compute
    @Override public int hashCode() {
        int result = hashCode;
        if (result == 0) {
            result = Short.hashCode(areaCode);
            result = 31 * result + Short.hashCode(prefix);
            result = 31 * result + Short.hashCode(lineNum);
            hashCode = result; // Cache it
        }
        return result;
    }
}`,
    advantages: [
      "Flawless integration with standard java collections Map/Set structures.",
      "High performance lookup rates approaching O(1) in collision-minimized environments."
    ],
    disadvantages: [
      "Poor choice of hashCode multipliers or key fields can induce heavy collision rates, degrading O(1) searches back down to O(n) or O(log n)."
    ],
    realWorldUseCases: [
      "java.lang.String (which caches its computed hashcode internally)",
      "Standard JDK classes like java.awt.Point"
    ],
    seniorInterviewFocus: "Why is 31 used in the hashCode calculation? Answer: 31 is an odd prime. Being odd prevents overflow information loss. Also, 31 enables the VM to optimize multiplication into a bitwise shift and subtract: 31 * i == (i << 5) - i."
  }
];
