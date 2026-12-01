const usersData = [
  {
    name: 'Sarah Jenkins',
    email: 'author@inkspire.com',
    password: 'Author123!',
    role: 'author',
    bio: 'Staff Systems Architect and essayist writing about distributed systems, resilient cloud infrastructure, and software ergonomics.',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'David Sterling',
    email: 'admin@inkspire.com',
    password: 'Admin123!',
    role: 'admin',
    bio: 'Platform Administrator and Editorial Director at Inkspire. Passionate about craftsmanship and technical storytelling.',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Maya Patel',
    email: 'reader@inkspire.com',
    password: 'Reader123!',
    role: 'reader',
    bio: 'Design systems lead and avid reader exploring cognitive load in high-density data visualizations.',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80'
  }
];

const postsData = [
  {
    title: 'The Architecture of Modern Distributed Systems: Lessons from High-Throughput Pipelines',
    slug: 'the-architecture-of-modern-distributed-systems',
    excerpt: 'How leading engineering teams balance partition tolerance, event stream ordering, and strict consistency in multi-region data backbones.',
    coverUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    categories: ['Technology'],
    tags: ['Architecture', 'Distributed Systems', 'Cloud', 'Scalability'],
    status: 'published',
    views: 1420,
    publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    content: `## The Evolution of Distributed Consensus

In an era of globally dispersed edge computing and cross-datacenter deployments, constructing high-throughput pipelines requires fundamentally re-evaluating traditional consensus protocols.

The CAP theorem teaches us that under network partitions, a distributed system must sacrifice either immediate consistency or continuous availability. However, real-world systems rarely make this an all-or-nothing proposition.

### 1. Partition Resilience vs. Latency Budgets

When designing for global workloads, every millisecond counts. High-throughput systems employ partitioned log architectures where writes are committed locally before asynchronous replication kicks in:

\`\`\`javascript
// Example: Partitioned key-hashing strategy
function routeEventToPartition(key, totalPartitions) {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash << 5) - hash + key.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % totalPartitions;
}
\`\`\`

> "A well-architected distributed pipeline does not eliminate failures; it makes failure modes observable, predictable, and gracefully degradable."

### 2. Event Sourcing and Replayability

Instead of storing current state, event-driven architectures append immutable state transitions into an append-only log. This unlocks:

- **Auditability**: Complete temporal replay of how every state was reached.
- **Decoupled Consumers**: Multiple downstream microservices consume events at their own processing cadence.
- **Schema Evolution**: Avro or Protocol Buffers allow contract changes without breaking legacy consumers.

### 3. Practical Takeaways for System Designers

1. Always define explicit idempotency keys on write endpoints to prevent duplicate processing during network retries.
2. Rely on backpressure mechanisms rather than unbounded in-memory queues.
3. Treat network partitions as normal operational reality rather than anomalous catastrophe.`
  },
  {
    title: 'Mastering Concurrency and Asynchronous Patterns in Node.js',
    slug: 'mastering-concurrency-and-asynchronous-patterns-in-nodejs',
    excerpt: 'An in-depth look into the Node.js event loop phases, microtask queues, and techniques to avoid thread-pool starvation under load.',
    coverUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
    categories: ['Programming'],
    tags: ['Node.js', 'JavaScript', 'Backend', 'Performance'],
    status: 'published',
    views: 980,
    publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    content: `## Beyond Simple Callbacks and Promises

Every backend JavaScript engineer knows \`async/await\`, but few take the time to master what actually happens under the hood across the libuv event loop phases.

When your application handles thousands of concurrent HTTP requests, understanding the distinction between the macro-task queue and micro-task queue is the difference between sub-10ms latencies and CPU starvation.

### The Five Phases of Libuv

1. **Timers**: Handles callbacks scheduled by \`setTimeout\` and \`setInterval\`.
2. **Pending Callbacks**: Executes I/O callbacks deferred to the next loop iteration.
3. **Idle, Prepare**: Internal libuv phase.
4. **Poll**: Retrieves new I/O events; calculates how long it should block and node processes here.
5. **Check**: Executes \`setImmediate\` callbacks.
6. **Close Callbacks**: Handles socket and handle closures.

\`\`\`javascript
// Preventing event loop blockages with chunked processing
async function processBatchAsync(items, batchSize = 100) {
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    await Promise.all(batch.map(item => processSingle(item)));
    
    // Yield execution to allow other pending I/O events to run
    await new Promise(resolve => setImmediate(resolve));
  }
}
\`\`\`

### Common Anti-Patterns to Avoid

- **Heavy JSON Parsing in the main thread**: Large payloads freeze the entire event loop. Offload parsing above 50MB to a worker thread.
- **Unbounded Promise.all**: Executing 10,000 promises simultaneously saturates connection pools and exhausts file descriptors. Always use a concurrency limiter.
- **Neglecting Unhandled Rejections**: Always register process-level listeners for \`unhandledRejection\` and \`uncaughtException\`.`
  },
  {
    title: 'Editorial Typography in Digital Interfaces: Why Rhythm Matters More Than Rules',
    slug: 'editorial-typography-in-digital-interfaces',
    excerpt: 'How proportional scale, line-height geometry, and micro-contrast create a meditative reading environment that keeps readers engaged.',
    coverUrl: 'https://images.unsplash.com/photo-1505682634904-d7c8d95cdc50?auto=format&fit=crop&w=1200&q=80',
    categories: ['Design'],
    tags: ['Typography', 'UI/UX', 'Editorial', 'Design Systems'],
    status: 'published',
    views: 840,
    publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    content: `## The Quiet Power of Good Typography

When reading on digital screens, the reader's eye does not absorb paragraphs continuously. Instead, it moves in rapid jumps called *saccades*, interrupted by brief pauses called *fixations*.

Great editorial typography works invisibly. Its job is to minimize cognitive friction so the reader feels transported into the ideas themselves.

### The Golden Ratio of Measure and Leading

A classic guideline for long-form editorial content:
- **Measure (Line Length)**: Between 65 and 75 characters per line including spaces. Anything wider induces neck fatigue; anything narrower fragments coherent sentence structure.
- **Leading (Line Height)**: Body text at 18px to 20px reads best with a line height multiplier between 1.6 and 1.75.
- **Vertical Rhythm**: Headings should sit closer to the text they introduce than the preceding paragraph, maintaining immediate visual grouping (Gestalt proximity).

\`\`\`css
/* Editorial reading container best practice */
.article-body {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 1.1875rem; /* ~19px */
  line-height: 1.75;
  color: #1c1917; /* Warm charcoal, softer than pure black */
  max-width: 68ch;
  margin-left: auto;
  margin-right: auto;
}
\`\`\`

### Choosing Contrast Carefully

Pure black (\`#000000\`) on blinding pure white (\`#FFFFFF\`) induces harsh visual vibration. Warm off-whites (such as \`#FAFAF8\` or stone-50) paired with deep umber or slate text produce a paper-like elegance that reduces eyestrain over prolonged reading sessions.`
  },
  {
    title: 'The Deep Work Operating System: Cultivating Focus in a Hyperconnected Age',
    slug: 'the-deep-work-operating-system',
    excerpt: 'Practical workflows, calendar architectures, and cognitive rituals used by top engineers and writers to produce meaningful output.',
    coverUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80',
    categories: ['Productivity'],
    tags: ['Productivity', 'Focus', 'Habits', 'Mental Models'],
    status: 'published',
    views: 1120,
    publishedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
    content: `## Reclaiming Attention Capital

Knowledge work runs on a single scarce resource: uninterrupted cognitive depth. When you alternate between Slack, email notifications, and IDE debug sessions, your brain incurs severe context-switching residue.

Research shows that recovering full cognitive immersion after an interruption requires an average of 23 minutes.

### The Three Pillars of a Focus Operating System

#### 1. Time-Block Architecture
Treat your calendar not as a passive invitation inbox, but as a deliberate budget of your finite mental energy. Block two non-negotiable 90-minute deep work cycles every morning before checking asynchronous communications.

#### 2. The Physical Ritual
Your environment signals your nervous system. Whether it is a specific noise-cancelling playlist, a dedicated writing desk, or leaving your phone in another room, consistent cues lower the activation energy required to enter deep focus.

#### 3. Low-Stimulation Wind Down
The final 30 minutes of your workday should involve an explicit shutdown routine:
- Review task lists.
- Write down tomorrow's primary objective.
- Close work browser tabs to establish a clear cognitive boundary.`
  },
  {
    title: 'The Engineering Lead\'s Playbook: Navigating the Transition from IC to Staff+',
    slug: 'the-engineering-leads-playbook',
    excerpt: 'Shifting from individual code contributions to organizational leverage, architectural strategy, and technical sponsorship.',
    coverUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
    categories: ['Career'],
    tags: ['Engineering Leadership', 'Career Growth', 'Mentorship', 'Tech Strategy'],
    status: 'published',
    views: 650,
    publishedAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000),
    content: `## Redefining Your Impact Metrics

As a Senior Engineer, your velocity was judged by merged pull requests, bug fixes, and feature releases. As a Staff Engineer or Technical Lead, your value lies in the multiplier effect you have on everyone else.

If you write 500 lines of pristine code, you create linear value. If you design an abstraction that enables twenty engineers to ship features safely in half the time, you create compounding value.

### Three Key Arenas of Staff+ Impact

1. **Strategic Architecture**: Writing clear RFCs (Request for Comments) and ADRs (Architectural Decision Records) that build alignment across cross-functional stakeholders.
2. **Technical Sponsorship**: Actively spotlighting junior and mid-level peers, pairing on difficult debug sessions, and helping them step into design ownership.
3. **Pragmatic De-risking**: Spotting high-risk technical debt six months before it triggers production outages.`
  },
  {
    title: 'The Pragmatic Guide to Zero-Trust Architecture in Cloud-Native Environments',
    slug: 'pragmatic-guide-to-zero-trust-architecture',
    excerpt: 'Deconstructing perimeter-less security: mutual TLS, identity-aware proxies, and least-privilege service meshes.',
    coverUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80',
    categories: ['Technology'],
    tags: ['Security', 'Cloud', 'DevOps', 'Zero Trust'],
    status: 'published',
    views: 730,
    publishedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    content: `## Never Trust, Always Verify

The traditional security perimeter is dead. With microservices distributed across hybrid clouds and engineers working remotely across the globe, assuming that internal traffic is inherently trustworthy is a recipe for catastrophic lateral movement during breaches.

### The Core Tenets of Zero Trust

1. **Explicit Identity Verification**: Every service-to-service call must carry cryptographic identity (mTLS with short-lived X.509 certificates).
2. **Least Privilege by Default**: Deny all network traffic between namespaces and pods unless an explicit authorization policy is defined.
3. **Continuous Anomaly Telemetry**: Monitor ingress patterns, abnormal certificate revocation, and unexpected egress spikes.`
  },
  {
    title: 'TypeScript Beyond the Basics: Advanced Type Inference and Generics That Scale',
    slug: 'typescript-beyond-the-basics',
    excerpt: 'Mastering conditional types, template literal types, mapped types, and branded primitives for bulletproof applications.',
    coverUrl: 'https://images.unsplash.com/photo-1516116211227-bbc1788737fe?auto=format&fit=crop&w=1200&q=80',
    categories: ['Programming'],
    tags: ['TypeScript', 'JavaScript', 'Web Development', 'Type Safety'],
    status: 'published',
    views: 890,
    publishedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
    content: `## Transforming Type Systems into Runtime Shields

TypeScript is often used merely as JavaScript with basic annotations. But when harnessed to its full potential, TypeScript’s type algebra enables you to eliminate entire classes of runtime bugs at compile time.

### Nominal Typing Through Branding

JavaScript primitives like string and number are structural. You can accidentally pass an \`orderId\` into a function expecting a \`userId\`. Branded types make them distinct:

\`\`\`typescript
type Brand<K, T> = K & { readonly __brand: T };

type UserId = Brand<string, 'UserId'>;
type OrderId = Brand<string, 'OrderId'>;

function createUserId(id: string): UserId {
  return id as UserId;
}

// Compile error prevents subtle mix-ups!
\`\`\`

### Deep Readonly and Immutability Contracts

Protecting internal configuration objects from accidental mutation throughout deep function pipelines guarantees functional purity and thread safety.`
  },
  {
    title: 'Draft: Next-Generation State Management Patterns with Signals and Fine-Grained Reactivity',
    slug: 'draft-next-generation-state-management-patterns',
    excerpt: 'An exploratory look into how modern web frameworks are moving beyond monolithic virtual DOM reconciliations.',
    coverUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    categories: ['Programming', 'Technology'],
    tags: ['Reactivity', 'Frontend', 'Signals', 'Web Architecture'],
    status: 'draft',
    views: 0,
    publishedAt: null,
    content: `## Work in Progress: The Rise of Signals

This is an unpublished draft demonstrating the author dashboard's draft isolation. Public visitors will not see this article on the homepage, explore feed, or public search until the author reviews and officially clicks "Publish Article".

### Research Notes

- Signals decouple reactive dependencies from component hierarchy.
- Direct DOM node subscription eliminates broad re-rendering sweeps.
- Benchmarks comparing memory footprint vs. VDOM diffing overhead.`
  }
];

module.exports = {
  usersData,
  postsData
};
