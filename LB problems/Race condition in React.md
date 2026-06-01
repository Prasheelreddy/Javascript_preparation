# Race Conditions in React — Study Notes

## What is a Race Condition?

When multiple async API calls are in-flight at the same time, whichever finishes **last** wins and updates the UI — even if it's not the most recent request. This causes inconsistent, buggy renders.

---

## How it Happens

```
props.id changes: 1 → 2 → 3

useEffect runs 3 times:
  Fetch #1 (id=1) ──────────────────────────► resolves LAST ❌ (stale data wins)
  Fetch #2 (id=2) ──────────────► resolves
  Fetch #3 (id=3) ──────► resolves first
```

All 3 fetches run in parallel. The last one to resolve calls `setData()` and overwrites the UI — even if it's for an old `id`.

---

## The Buggy Code

```jsx
useEffect(() => {
  const fetchData = async () => {
    let resp = await fetch(`https://jsonplaceholder.typicode.com/todos/${props.id}`);
    resp = await resp.json();
    setData(resp); // ❌ no guard — any fetch can overwrite state
  };
  fetchData();
}, [props.id]);
```

---

## Fix 1: Boolean Flag

**Idea:** Each effect creates its own `flag = true`. When the effect cleans up (before re-render), the flag is set to `false`. The fetch result is only applied if the flag is still `true`.

```
id changes 1 → 2:

Effect #1 runs         flag1 = true
  fetch #1 starts...
  
props.id changes →
  Cleanup #1 runs      flag1 = false  ✅
  
Effect #2 runs         flag2 = true
  fetch #2 starts...
  fetch #1 resolves → if(flag1) → FALSE → setData skipped ✅
  fetch #2 resolves → if(flag2) → TRUE  → setData runs   ✅
```

```jsx
useEffect(() => {
  let flag = true; // new flag for each effect

  const fetchData = async () => {
    let resp = await fetch(`https://jsonplaceholder.typicode.com/todos/${props.id}`);
    resp = await resp.json();
    if (flag) {          // ✅ only update state if still relevant
      setData(resp);
    }
  };

  fetchData();

  return () => {         // ⚠️ return is required — without it, cleanup never runs!
    flag = false;
  };
}, [props.id]);
```

> ⚠️ **Common Bug:** Writing `() => { flag = false }` without `return` means the cleanup function is created but never registered — the race condition remains.

---

## Fix 2: AbortController

**Idea:** Pass an `AbortSignal` into the fetch call. On cleanup, call `abort()` to cancel the in-flight request entirely — no wasted network call.

```
id changes 1 → 2:

Effect #1 runs         controller1 created, signal1 attached to fetch
  fetch #1 starts...

props.id changes →
  Cleanup #1 runs      controller1.abort() → fetch #1 CANCELLED ✅

Effect #2 runs         controller2 created, signal2 attached to fetch
  fetch #2 completes → setData runs ✅
```

```jsx
useEffect(() => {
  const abortController = new AbortController();

  const fetchData = async () => {
    try {
      let resp = await fetch(
        `https://jsonplaceholder.typicode.com/todos/${props.id}`,
        { signal: abortController.signal } // ✅ wire the signal in
      );
      resp = await resp.json();
      setData(resp);
    } catch (error) {
      if (error.name === 'AbortError') {
        // fetch was intentionally cancelled — ignore
      } else {
        // real network error — handle it
        console.error(error);
      }
    }
  };

  fetchData();

  return () => {
    abortController.abort(); // ✅ cancel fetch on cleanup
  };
}, [props.id]);
```

> ℹ️ When `abort()` is called, the fetch Promise **rejects** with an `AbortError`. Always catch it, or you'll get unhandled errors in the console.

---

## Comparison

| | Flag Approach | AbortController |
|---|---|---|
| Cancels network request | ❌ No | ✅ Yes |
| Works with non-fetch async | ✅ Yes | ❌ No |
| Best for | setTimeout, SDKs, any async | Expensive fetch calls |
| Handles errors | Not needed | Must catch AbortError |

---

## Key Takeaways

1. Race conditions happen when multiple async calls can resolve in any order.
2. `useEffect` cleanup runs **before** the next effect — that's the hook for both fixes.
3. Each `useEffect` call creates its own closure — so `flag` and `abortController` are independent per render.
4. Always `return` the cleanup function — forgetting `return` is a silent bug.
5. Prefer **AbortController** for expensive API calls; use **flag** for everything else.