---
name: performance
description: Use when designing or writing code that handles lists, shared state, rendering, storage, queries or network calls, and when something is slow or is being optimised.
---

# Performance

**Goal:** the software feels instant because it does as little as possible, without making the code harder to understand. Speed comes from the design, not from tuning everything afterwards.

## Work is proportional to the change

- Changing one thing should cost one thing. Before writing an update, ask what runs when a single item changes at the largest real data size: subscriptions, re-renders, recounts, copies, saves, queries.
- Do only what is needed now: don't render what isn't visible, load what isn't used, or compute what nobody reads.
- Between two designs of similar complexity, take the one that does less.

_Check: at the largest real data size, does changing one item touch only what depends on that item?_

## Do less before doing it faster

- In order: remove the work, then do it less often or later, then make it cheaper. Caches, workers, threads and new dependencies come last, when there is nothing left to remove.

_Check: can you say why the remaining work is necessary?_

## Optimise only what is felt

- Good enough is a valid result. Extra complexity needs a measured gain the user would notice; otherwise leave the code simple and mention the option.
- Measure before optimising, and fix the largest part first. The slow part is often not the suspected one.
- Measure what the user experiences: real input to visible result, realistic data, a slow device. A synthetic call to one function misses the platform's own work.

_Check: do you have a before and after number for what the user feels, and is the added complexity worth it?_
