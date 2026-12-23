---
name: performance
description: Use when designing or writing anything that runs often or handles more than a little data (data models, algorithms, queries, pipelines, services, UI), and when something is slow or is being optimised.
---

# Performance

**Goal:** performance is considered while designing, not bolted on afterwards, and the code gets only as much optimisation as its workload justifies. Usually that means a simple design that does little work.

## Effort matches the workload

- Before designing, estimate how often the code runs, over how much data, and what limits it (CPU, memory, disk, network, locks). That decides how much care it deserves.
- Decide early what is expensive to change later: data model, storage layout, keys and partitioning, interfaces that force one call per item.
- Code that is rarely run or handles little data stays plain. Between equally simple designs, take the faster one.

_Check: can you name the hot path and its scale, or say that there isn't one?_

## Do less first

Avoid the work before speeding it up. Compare what the code touches with what the result needs; a large gap is the opportunity.

| Instead of | Do |
|---|---|
| Scanning 30,000 rows to return 8 | An index that matches the query's filters |
| One round trip, message or commit per item | Batches |
| Reprocessing everything when one item changes | Updating only what depends on it |
| Scoring a whole candidate again after a small move | Scoring the difference |

_Check: is the work done close to the work the result needs?_

## Then make the remaining work cheap

When a hot path is down to necessary work, fit it to the machine: compact data laid out in the order it is read (integer ids instead of names and hashes, flat arrays instead of pointers, struct of arrays when a loop reads few fields), and no allocation in the inner loop. Parallelism comes after that, because it multiplies whatever waste is left.

_Check: does the hot loop do anything besides the computation itself?_

## Complexity is paid for with evidence

- Measure before and after, on realistic data, the thing that matters: response time, throughput, cost, or solution quality per second. Use the platform's own tools (query plan, profiler, consumer lag). Fix the largest part first; it is often not the suspected one.
- Keep an optimisation that complicates the code only if the gain matters to a user or a bill. Hide it behind a simple interface, and comment why it is there.
- Stop at good enough, and mention what could still be gained instead of building it.

_Check: does every complicated optimisation have a number that justifies it?_
