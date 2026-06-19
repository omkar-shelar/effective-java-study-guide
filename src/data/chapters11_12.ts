/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { JavaItem } from '../types';

export const chapter11And12Items: JavaItem[] = [
  {
    id: "item-78",
    itemNumber: 78,
    chapterNumber: 11,
    title: "Synchronize access to shared mutable data",
    problemDescription: "Developers often think synchronization is only about 'Atomicity' (preventing concurrent threads from seeing an object in an inconsistent state). It is equally about 'Visibility': without synchronization, changes made by one thread may never be flushed to main memory and therefore remain completely invisible to other running threads, leading to infinite loops or state lag.",
    recommendedPractice: "Either avoid sharing mutable state by making all shared data immutable (Item 17), or synchronize both read and write operations. Utilize 'volatile' for visibility-only flags, and Atomic types/concurrent wrappers for thread-safe mutations.",
    badCode: `// Bad: Multithreaded loop may NEVER terminate!
// Why? Without synchronization, the JVM is free to optimize:
// "while(!stopRequested)" becomes "if(!stopRequested) while(true)"
public class StopThread {
    private static boolean stopRequested;

    public static void main(String[] args) throws InterruptedException {
        Thread backgroundThread = new Thread(() -> {
            int i = 0;
            while (!stopRequested) {
                i++;
            }
        });
        backgroundThread.start();

        java.util.concurrent.TimeUnit.SECONDS.sleep(1);
        stopRequested = true; // Background thread may never see this!
    }
}`,
    goodCode: `// Good: Using volatile guarantees visibility of updates
public class StopThreadGood {
    // Volatile instructs the JVM to read and write directly from main memory
    private static volatile boolean stopRequested;

    public static void main(String[] args) throws InterruptedException {
        Thread backgroundThread = new Thread(() -> {
            int i = 0;
            while (!stopRequested) {
                i++;
            }
        });
        backgroundThread.start();

        java.util.concurrent.TimeUnit.SECONDS.sleep(1);
        stopRequested = true; // Works instantly!
    }
}`,
    advantages: [
      "Secures concurrent correctness under memory model specifications.",
      "Vaporizes hard-to-reproduce liveness bugs and stale read loops."
    ],
    disadvantages: [
      "Volatile only guarantees visibility; it does NOT provide atomicity. Operations like count++ still require synchronized locks or AtomicLong."
    ],
    realWorldUseCases: [
      "Cancel/Interruption flags in local worker threads.",
      "High performance concurrent tracking via AtomicLong."
    ],
    seniorInterviewFocus: "Explain Volatile vs Sychnronization. What is Instruction Reordering? Describe how the JIT compiler hoists unreferenced reads outside loops if synchronization boundaries are not defined."
  },
  {
    id: "item-81",
    itemNumber: 81,
    chapterNumber: 11,
    title: "Prefer concurrency utilities to wait and notify",
    problemDescription: "Utilizing Object.wait() and Object.notify() is akin to programming concurrency in assembly language. It is incredibly difficult to write correctly without inducing deadlocks, thread wake-up misses, or spurious wake-up bugs.",
    recommendedPractice: "Standardize on the high-level concurrency utilities in java.util.concurrent. Use ExecutorService, ConcurrentHashMap, and Synchronizers like CountDownLatch, Semaphore, or CyclicBarrier.",
    badCode: `// Bad: Legacy wait/notify coordination is confusing and prone to missed signals
public synchronized void doWorkBad() {
    while (jobQueue.isEmpty()) {
        try {
            wait(); // Hard to coordinate, prone to thread leakage
        } catch (InterruptedException e) {}
    }
    // Process job...
}`,
    goodCode: `// Good: Leverage blocking queues or latches directly
public class LatchCoordination {
    private static final int THREAD_COUNT = 3;

    public static void main(String[] args) throws InterruptedException {
        java.util.concurrent.CountDownLatch latch = new java.util.concurrent.CountDownLatch(THREAD_COUNT);
        java.util.concurrent.ExecutorService executor = java.util.concurrent.Executors.newFixedThreadPool(THREAD_COUNT);

        for (int i = 0; i < THREAD_COUNT; i++) {
            executor.submit(() -> {
                try {
                    System.out.println("Thread performing pre-checks...");
                } finally {
                    latch.countDown(); // Decrease count by 1
                }
            });
        }

        latch.await(); // Safely blocks main thread until all countdowns hit 0!
        System.out.println("All pre-checks cleared! Booting system!");
        executor.shutdown();
    }
}`,
    advantages: [
      "Prevents low-level threading mistakes and lock-contention locks.",
      "Dramatically cleaner, more intention-revealing codebase design.",
      "Automatic handling of thread state transitions under-the-hood."
    ],
    disadvantages: [
      "None. Legacy wait/notify has zero practical advantages over modern java.util.concurrent packages."
    ],
    realWorldUseCases: [
      "Thread pool scheduling via ThreadPoolExecutor",
      "Task pipelines synced with CountDownLatch or Phaser"
    ],
    seniorInterviewFocus: "What is a 'Spurious Wakeup' and why must you always call wait() within a 'while' loop instead of an 'if' block? (Answer: A threads can wake up from wait without being notified; a loop guards against premature executions)."
  },
  {
    id: "item-83",
    itemNumber: 83,
    chapterNumber: 11,
    title: "Use lazy initialization judiciously",
    problemDescription: "Lazy initialization (postponing field creation until first use) is often blindly added with the assumption that it improves performance. In reality, lazy initialization adds heavy synchronization overhead to accessor methods, degrading performance in concurrent programs.",
    recommendedPractice: "Under normal conditions, prefer normal, eager initialization of final fields. If lazy initialization is truly necessary to bypass heavy constructor costs, use 'Double-Checked Locking' for instance fields, or the 'Lazy Initialization Holder Class' idiom for static fields.",
    badCode: `// Bad: Slower because of synchronized accessor overhead!
public class SingletonBad {
    private FieldType field;

    // Every call suffers the synchronization lock cost!
    public synchronized FieldType getField() {
        if (field == null) {
            field = new FieldType();
        }
        return field;
    }
}`,
    goodCode: `// Good: Highly optimized patterns for Lazy Initialization
public class InitializationOptimized {
    // 1. Thread-safe Lazy Initialization for STATIC fields (Lazy Initialization Holder Class)
    private static class FieldHolder {
        // Class loader guarantees thread-safe, single-instance initialization!
        static final FieldType field = new FieldType();
    }
    public static FieldType getStaticField() {
        return FieldHolder.field; // Zero synchronization overhead!
    }

    // 2. Thread-safe Lazy Initialization for INSTANCE fields (Double-Checked Locking)
    private volatile FieldType instanceField; // Volatile is MANDATORY here!

    public FieldType getInstanceField() {
        FieldType result = instanceField; // Local variable optimizes reads
        if (result == null) {
            synchronized (this) {
                result = instanceField;
                if (result == null) {
                    instanceField = result = new FieldType();
                }
            }
        }
        return result;
    }
}

class FieldType {}`,
    advantages: [
      "Saves micro startup costs for fields that are rarely used or are very expensive to instantiate.",
      "Highly optimized Double-Checked Locking lowers synchronization locks down to a single read step once initialized."
    ],
    disadvantages: [
      "Increases complexity of field accessors.",
      "If double-checked locking lacks the volatile keyword, it breaks catastrophically on modern architectures due to half-initialized objects."
    ],
    realWorldUseCases: [
      "Heavy resource connection allocations inside Spring context loaders.",
      "Metadata registries initialized on demand."
    ],
    seniorInterviewFocus: "Why is the volatile keyword mandatory in Double-Checked Locking? Explain 'out-of-order writes' where the compiler allocates memory for the object and publishes the pointer *before* compiling the constructor values, letting other threads see a corrupt, broken instance."
  },
  {
    id: "item-85",
    itemNumber: 85,
    chapterNumber: 12,
    title: "Prefer alternatives to Java serialization",
    problemDescription: "Java's native serialization is inherently dangerous. Deserializing untrusted data streams allows arbitrary malicious classes to invoke code (Remote Code Execution, RCE) via gadgets (chains of classes that perform dangerous actions like creating files during default readObject execution).",
    recommendedPractice: "Never deserialize untrusted data. Transition APIs to modern, safer, cross-platform structured data representation standards like JSON or Protocol Buffers (protobuf).",
    badCode: `// Bad: Uses native Java serialization, exposing the system to instant hacking!
public class SerializationVulnerable {
    public static Object deserialize(byte[] bytes) throws Exception {
        // Any class inside classpath can execute code here during readObject!
        try (java.io.ObjectInputStream ois = new java.io.ObjectInputStream(new java.io.ByteArrayInputStream(bytes))) {
            return ois.readObject(); // INSECURE! Can trigger malicious chains!
        }
    }
}`,
    goodCode: `// Good: Replaces binary serialization with standard structured JSON
public class SerializationSafe {
    // Modern secure replacement using Google Gson or Jackson JSON parser
    public static UserProfile deserializeJson(String jsonString) {
        // No execution hazard of custom arbitrary classes!
        // We parse text data explicitly into a defined schema.
        return parseUserProfile(jsonString); 
    }

    private static UserProfile parseUserProfile(String json) {
        // Pure text parser map logic...
        return new UserProfile("Sample", "Data");
    }
}

class UserProfile {
    public UserProfile(String name, String email) {}
}`,
    advantages: [
      "Total mitigation of Java's massive serialization security hole.",
      "Maximum cross-compiler and cross-language compatibility (e.g. Node or Python can read JSON easily).",
      "Highly performant and compact protocols (especially protocol buffers)."
    ],
    disadvantages: [
      "Refactoring huge legacy SOAP or native enterprise systems requires extensive planning."
    ],
    realWorldUseCases: [
      "Modern Web REST APIs communicating with JSON or ProtoBuf payloads.",
      "gRPC microservices pipelines."
    ],
    seniorInterviewFocus: "Detail the concept of 'Gadget Chains' in Java serialization exploits. What is the role of ObjectInputFilter introduced in Java 9 to mitigate this hazard on legacy applications?"
  },
  {
    id: "item-90",
    itemNumber: 90,
    chapterNumber: 12,
    title: "Consider serialization proxies instead of serialized instances",
    problemDescription: "Implementing Serializable directly on an instantiable class means serialization bypasses standard constructors. Attackers can forge byte streams to pass invalid parameters or steal internal final mutable field states, violating class invariants.",
    recommendedPractice: "Employ the Serialization Proxy Pattern. Create a private static nested class (the proxy) representing the logical state of the master class. Only serialize this proxy, and restore state via safe constructor channels on deserialization.",
    badCode: `// Bad: Vulnerable direct serialization
public final class ImmutablePair implements java.io.Serializable {
    private final String first;
    private final String second;

    public ImmutablePair(String first, String second) {
        if (first == null || second == null) throw new IllegalArgumentException();
        this.first = first;
        this.second = second;
    }
    // Deserialization does NOT invoke our constructor checks! 
    // Attackers can feed null values directly through byte injection!
}`,
    goodCode: `// Good: Serialization Proxy Pattern guarantees constructor safety!
public final class ImmutablePair implements java.io.Serializable {
    private final String first;
    private final String second;

    public ImmutablePair(String first, String second) {
        if (first == null || second == null) throw new IllegalArgumentException();
        this.first = first;
        this.second = second;
    }

    // 1. Write the nested helper proxy class
    private static class SerializationProxy implements java.io.Serializable {
        private final String first;
        private final String second;

        SerializationProxy(ImmutablePair p) {
            this.first = p.first;
            this.second = p.second;
        }

        // 3. Re-instantiate through validation constructor on deserializer!
        private Object readResolve() {
            return new ImmutablePair(first, second); // Calls actual safe constructor!
        }
        private static final long serialVersionUID = 234098234L;
    }

    // 2. Direct serialization to leverage proxy instead of master class
    private Object writeReplace() {
        return new SerializationProxy(this);
    }

    // 4. Attack prevention rule: Defend against hackers sending rogue original streams
    private void readObject(java.io.ObjectInputStream stream) throws java.io.InvalidObjectException {
        throw new java.io.InvalidObjectException("Proxy required - direct instantiation blocked!");
    }
}`,
    advantages: [
      "Guarantees that deserialization can never circumvent the class bounds/invariants checks.",
      "Maintains final variables safely without risk of post-serialization final-mutability hacks.",
      "Eliminates the risk of internal field theft."
    ],
    disadvantages: [
      "Adds boilerplate code with serialization helper classes and causes minor execution speed costs (typically small)."
    ],
    realWorldUseCases: [
      "java.util.EnumSet, java.util.concurrent.ConcurrentSkipListMap (internal structures use serialization proxies to guard invariant structures)"
    ],
    seniorInterviewFocus: "Describe how 'writeReplace' and 'readResolve' coordinate execution inside the object stream pipeline to swap types seamlessly. What throws if custom readObject tries to read direct entries? (InvalidObjectException)."
  }
];
