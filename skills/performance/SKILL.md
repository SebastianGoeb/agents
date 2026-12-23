---
name: performance
description: Use when designing or writing anything that runs often or handles more than a little data, and when something is slow or is being optimised.
---

# Performance

**Goal:** performance is considered while designing, not bolted on afterwards, and the code gets only as much optimisation as its workload justifies. Usually that means a simple design that does little work.

## Effort matches the workload

- Estimate how often it runs, over how much data, and what limits it. Rare or small work stays plain.
- Take care early with what is expensive to change later, such as the data model and the interfaces between parts.
- Between equally simple designs, take the faster one.

_Check: can you name the hot path and its scale, or say that there isn't one?_

## Look for the biggest lever first

Ask these roughly in order. They are directions to look in, not a list of techniques; the right technique depends on the system.

1. **Is it needed?** Drop the work, or relax the requirement: approximate, slightly stale or partial may be enough.
2. **Does it touch more than the result needs?** Compare the two. A better algorithm, data structure or index closes the gap.
3. **Is it done at the right time?** Earlier (precomputed), later (deferred), once (reused) or together (batched).
4. **Is it working or waiting?** Time spent waiting for a network, disk, lock or queue isn't fixed by faster code. Wait less often, or for several things at once.
5. **Does it suit the machine?** Only for hot work that is left: data layout, allocation, parallelism.

_Check: did you rule out the earlier questions before working on a later one?_

## Complexity is paid for with evidence

- Measure before and after what matters to the user or the bill, under realistic data and load, including the slow cases and not only the average. Fix the largest part first; it is often not the suspected one.
- Keep an optimisation that complicates the code only if its gain matters. Contain it, and comment why it is there.
- Stop at good enough, and mention what could still be gained instead of building it.

_Check: does every complicated optimisation have a number that justifies it?_
