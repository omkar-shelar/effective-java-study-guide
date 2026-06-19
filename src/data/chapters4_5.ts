/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { JavaItem } from '../types';

export const chapter4And5Items: JavaItem[] = [
  {
    id: "item-17",
    itemNumber: 17,
    chapterNumber: 4,
    title: "Minimize mutability",
    problemDescription: "Mutable objects introduce unpredictable state transitions, are highly prone to bug leakage during concurrent shared access over multiple threads, and cannot be shared freely without heavy defensive copying or complex external locking.",
    recommendedPractice: "Make the class completely Immutable. Follow the 5 Core Rules: 1. Do not provide mutator methods (setters). 2. Ensure the class cannot be extended (make it final). 3. Make all fields final. 4. Make all fields private. 5. Prohibit client direct access to any internal mutable component (perform defensive copying on inputs/outputs).",
    badCode: `// Bad: Mutable state exposes internal arrays directly!
// Client can manipulate contents under-the-hood, breaking class control.
public class UserGroup {
    private final String groupName;
    private final List<String> memberNames; // Mutable list reference!

    public UserGroup(String groupName, List<String> memberNames) {
        this.groupName = groupName;
        this.memberNames = memberNames; // Keeps original client list reference!
    }

    public List<String> getMemberNames() {
        return memberNames; // Exposes state directly! Client can add/remove elements.
    }
}`,
    goodCode: `// Custom Immutable Class utilizing defensive copying
public final class UserGroup {
    private final String groupName;
    private final java.util.List<String> memberNames; // Private, final

    public UserGroup(String groupName, java.util.List<String> memberNames) {
        this.groupName = groupName;
        // Perform defensive copy to avoid external reference manipulation
        this.memberNames = new java.util.ArrayList<>(memberNames); 
    }

    public String getGroupName() {
        return groupName;
    }

    // Return unmodifiable view, or perform defensive copy on retrieval
    public java.util.List<String> getMemberNames() {
        return java.util.Collections.unmodifiableList(memberNames);
    }
}`,
    advantages: [
      "Inherently thread-safe: They require absolutely no external synchronization or locking.",
      "Can be shared freely and cached indefinitely (e.g., String pool optimizations).",
      "Make excellent map keys and Set elements because their hashes never skew.",
      "Provide 'failure atomicity': If an operation fails, the object state remains completely uncorrupted."
    ],
    disadvantages: [
      "They require a separate object creation for each distinct state. Re-instantiating massive configurations can cause performance overhead."
    ],
    realWorldUseCases: [
      "java.lang.String",
      "java.lang.Integer, java.lang.Long",
      "java.math.BigInteger, java.math.BigDecimal",
      "java.time.LocalDate"
    ],
    seniorInterviewFocus: "What is the 'companion class' optimization for immutability? Explain how String uses StringBuilder as its mutable companion, and why custom libraries should provide one if heavy intermediate operations are required."
  },
  {
    id: "item-18",
    itemNumber: 18,
    chapterNumber: 4,
    title: "Favor composition over inheritance",
    problemDescription: "Inheritance violates encapsulation because subclasses depend on the internal implementation details of the superclass (the Fragile Base Class problem). If a superclass's methods or implementation details change, or if it adds static validations in subsequent patches, the subclass can silently leak invariants or outright crash.",
    recommendedPractice: "Use composition and forwarding. Give the new class a private field that references an instance of the existing class, and delegate actions.",
    badCode: `// Broken Inheritance: Will produce incorrect counts!
// Because HashSet's addAll internally delegates to add(), we double-count elements.
public class InstrumentedHashSet<E> extends java.util.HashSet<E> {
    private int addCount = 0;

    public InstrumentedHashSet() {}

    @Override public boolean add(E e) {
        addCount++;
        return super.add(e);
    }

    @Override public boolean addAll(java.util.Collection<? extends E> c) {
        addCount += c.size(); // Doubling the counts because super.addAll calls add() under-the-hood!
        return super.addAll(c);
    }

    public int getAddCount() { return addCount; }
}`,
    goodCode: `// Fix via Decorator (Wrapper) Pattern
public class ForwardingSet<E> implements java.util.Set<E> {
    private final java.util.Set<E> s;
    public ForwardingSet(java.util.Set<E> s) { this.s = s; }

    public void clear() { s.clear(); }
    public boolean isEmpty() { return s.isEmpty(); }
    public boolean add(E e) { return s.add(e); }
    public boolean addAll(java.util.Collection<? extends E> c) { return s.addAll(c); }
    // Implements other Set methods by forwarding...
}

public class InstrumentedSet<E> extends ForwardingSet<E> {
    private int addCount = 0;

    public InstrumentedSet(java.util.Set<E> s) {
        super(s); // Compose any target set (HashSet, TreeSet, etc.)
    }

    @Override public boolean add(E e) {
        addCount++;
        return super.add(e);
    }

    @Override public boolean addAll(java.util.Collection<? extends E> c) {
        addCount += c.size(); // Safe! Because we delegate addAll directly to s.addAll without side effects
        return super.addAll(c);
    }

    public int getAddCount() { return addCount; }
}`,
    advantages: [
      "Robust against changes in superclass internals (isolates implementation details).",
      "Highly flexible: Decorator extends *any* implementation of the interface (e.g., works with TreeSet, LinkedHashSet, or ConcurrentSkipListSet).",
      "Decouples components cleanly."
    ],
    disadvantages: [
      "Requires boilerplate forwarding methods (addressed easily by Delegation structures or Lombok delegation).",
      "Wrapper classes are not suited for use in callback frameworks (the SELF problem: wrapped object passes self reference, bypassing wrapper)."
    ],
    realWorldUseCases: [
      "java.io.BufferedReader wrapping a FileReader",
      "java.util.Collections.checkedSet, synchronizedSet, unmodifiableSet structures"
    ],
    seniorInterviewFocus: "What is the 'SELF problem' with Wrapper classes? Under what specific scenario does wrapper delegation fail? (Answer: When a wrapped object registers itself with a callback framework, it is unaware of the wrapper, so callbacks execute on the raw object directly, skipping wrapper decorations)."
  },
  {
    id: "item-20",
    itemNumber: 20,
    chapterNumber: 4,
    title: "Prefer interfaces to abstract classes",
    problemDescription: "Abstract classes restrict subclasses because Java only allows single inheritance. Forcing an abstract class as an API root forces users to adopt a rigid class structure, preventing them from extending their own hierarchies.",
    recommendedPractice: "Define interfaces. To aid implementers, provide a companion 'Skeletal Implementation' (abstract class implementing the interface) so clients get both the flexibility of multiple interface inheritance and the ease-of-use of pre-written logic.",
    badCode: `// Bad: Rigid abstract inheritance anchor page
public abstract class GameCharacter {
    public abstract void attack();
    public void rest() {
        System.out.println("Resting and restoring health...");
    }
}
// Warrior cannot combine GameCharacter with another subclass parent!`,
    goodCode: `// Perfect Skeletal Implementation paradigm (AbstractInterface template)
public interface CharacterType {
    void attack();
    void rest();
}

// Skeletal companion class that does the heavy hoisting
public abstract class AbstractCharacter implements CharacterType {
    // Default abstract logic provided
    @Override public void rest() {
        System.out.println("Resting and restoring health...");
    }
}

// Clients can implement directly or extend the skeletal class for convenience
public class Warrior extends AbstractCharacter {
    @Override public void attack() {
        System.out.println("Slashes with a heavy broadsword!");
    }
}`,
    advantages: [
      "Enables multi-inheritance styling: A class can implement numerous separate interfaces easily.",
      "Supports 'mixins' (adding a specific auxiliary behavior, like Comparable or Serializable).",
      "Skeletal implementations allow clean evolution without breaking API structure."
    ],
    disadvantages: [
      "Interfaces with default methods are still bound to some evolutionary limits compared to pure abstract classes (e.g. interfaces cannot contain private instance fields of non-static state)."
    ],
    realWorldUseCases: [
      "java.util.AbstractList skeletal implementation of the java.util.List interface",
      "java.util.AbstractMap skeletal implementation of java.util.Map"
    ],
    seniorInterviewFocus: "How does Java 8's default methods inside interfaces affect the 'Skeletal Implementation pattern'? Analyze why skeletal companion classes are still highly relevant (defining instance fields and package-private states remains restricted to abstract classes)."
  },
  {
    id: "item-26",
    itemNumber: 26,
    chapterNumber: 5,
    title: "Don’t use raw types",
    problemDescription: "Raw types (e.g. using List instead of List<String>) erase all generic type inspections, resulting in an immediate fallback to Object. This completely defeats compiler type-checking, resulting in deferred bug crashes (ClassCastExceptions) at runtime when a wrong type is extracted from the storage.",
    recommendedPractice: "Always use parameterized types. Use List<Object> if the collection can hold any type, or unbounded wildcard List<?> if the underlying parameter details do not matter.",
    badCode: `// Raw Type usage compiles cleanly but explodes at runtime!
public static void processStrings() {
    List rawList = new ArrayList(); // RAW type!
    rawList.add("Hello");
    rawList.add(42); // Compiles cleanly! (Implicit boxing of 42 to Integer)

    // Crash at runtime! Attempting to cast Integer to String
    for (Object stamp : rawList) {
        String s = (String) stamp; 
    }
}`,
    goodCode: `// Compiler immediately flags wrong types during builds!
public static void processStrings() {
    java.util.List<String> genericList = new java.util.ArrayList<>();
    genericList.add("Hello");
    // genericList.add(42); // COMPILER ERROR! Catches the error immediately before shipping.
    
    for (String s : genericList) {
        System.out.println(s); // Safe cast guaranteed by the compiler
    }
}`,
    advantages: [
      "Guarantees compile-time type safety.",
      "Self-documenting: Readers instantly know the containment type.",
      "Eliminates explicit casts, translating to cleaner, safer source code."
    ],
    disadvantages: [
      "Exception is made for class literals (e.g., List.class is valid, List<String>.class is illegal) and the instanceof operator (can query raw types or wildcards: o instanceof Set)."
    ],
    realWorldUseCases: [
      "Virtually all modern Java collections, enterprise domain mappings."
    ],
    seniorInterviewFocus: "Contrast List, List<Object>, and List<?>. Why is it compile-safe to pass elements to List<Object>, but passing any value (except null) to List<?> throws a compiler error? (Because wildcards are completely read-only since the specific backing type is unknown to the compiler)."
  },
  {
    id: "item-28",
    itemNumber: 28,
    chapterNumber: 5,
    title: "Prefer lists to arrays",
    problemDescription: "Arrays are covariant (Sub[] is a subtype of Super[]) and reified (their type is checked and enforced at runtime). Generics are invariant (List<Sub> has no subtype association to List<Super>) and erased (type information is scrubbed at compiles, known only during build). Mixing arrays and generics leads to generic array creation compile errors.",
    recommendedPractice: "Build applications using List<E> instead of E[] arrays to enjoy maximum type-containment guarantees.",
    badCode: `// Covariant array mistake: Compiles but fails with ArrayStoreException at runtime
Object[] objectArray = new Long[1];
objectArray[0] = "I am a String"; // Compiles cleanly, throws ArrayStoreException at runtime!`,
    goodCode: `// Invariant collection catches mistakes immediately at compile time
// java.util.List<Object> ol = new java.util.ArrayList<Long>(); // Compiler rejects incompatible types!

java.util.List<Long> numbers = new java.util.ArrayList<>();
// numbers.add("I am a String"); // Compiler blocks this instantly!`,
    advantages: [
      "Shifts failures from runtime exceptions to solid build-time compile errors.",
      "Smoother API interaction with generic structures."
    ],
    disadvantages: [
      "Microscopic performance difference (arrays are slightly faster, although practically negligible except inside high-frequency, math-heavy loops)."
    ],
    realWorldUseCases: [
      "Refactoring legacy array-based buffer collections to standard ArrayList/List layers."
    ],
    seniorInterviewFocus: "What is Type Erasure? How does erasure enable backwards compatibility with pre-Java 5 platforms? What are the implications for runtime type inspection (e.g. reification issues)?"
  },
  {
    id: "item-31",
    itemNumber: 31,
    chapterNumber: 5,
    title: "Use bounded wildcards to increase API flexibility",
    problemDescription: "Parameterized types are completely invariant. A method expecting List<Number> will reject a parameter of type List<Integer> with compile blocks, severely restricting API consumer usability.",
    recommendedPractice: "Use Bounded Wildcards to maximize API flexibility. Remember PECS: Producer-Extends, Consumer-Super. Use 'extends' when extracting values (producer) and 'super' when storing values (consumer).",
    badCode: `public class CustomStack<E> {
    private E[] elements;
    private int size = 0;

    // Bad: Invoking stack.pushAll(listOfSubtypes) will reject is!
    // E.g., Stack<Number> cannot call pushAll(List<Integer>) because generics are invariant.
    public void pushAll(java.util.Iterable<E> src) {
        for (E e : src) push(e);
    }
    
    public void push(E e) { /* ... */ }
}`,
    goodCode: `public class CustomStack<E> {
    private E[] elements;
    private int size = 0;

    // Good: Producer Extends E (PECS)
    // Allows Stack<Number> to accept Iterable<Integer>, Iterable<Double>
    public void pushAll(java.lang.Iterable<? extends E> src) {
        for (E e : src) push(e);
    }

    // Good: Consumer Super E (PECS)
    // Allows Stack<Number> to copy items to a Collection<Object>
    public void popAll(java.util.Collection<? super E> dst) {
        while (size > 0) {
            dst.add(pop());
        }
    }

    public void push(E e) { /* ... */ }
    public E pop() { /* ... */ return null; }
}`,
    advantages: [
      "Enables maximum runtime polymorphism and flexibility across generic models.",
      "Enables seamless covariance and contravariance simulations."
    ],
    disadvantages: [
      "Adds complex wildcard syntaxes (? extends T / ? super T), requiring developers to be thoroughly disciplined with PECS."
    ],
    realWorldUseCases: [
      "java.util.Collections.copy(List<? super T> dest, List<? extends T> src)",
      "java.util.Collections.max(Collection<? extends T> coll, Comparator<? super T> comp)"
    ],
    seniorInterviewFocus: "Why does Comparator<? super T> use 'super' instead of 'extends'? Explain how this permits a comparator of a supertype (e.g. Comparator<Number>) to sort a collection of subtypes (e.g. List<Integer>)."
  }
];
