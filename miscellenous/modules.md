# JavaScript Modules — Introduction

> **Source:** https://javascript.info/modules-intro  
> **Topic:** ES Modules (ESM) — language-level module system (introduced in ES2015)

---

## Table of Contents

- [What is a Module?](#what-is-a-module)
- [Core Module Features](#core-module-features)
  - [Always "use strict"](#always-use-strict)
  - [Module-level Scope](#module-level-scope)
  - [Evaluated Only Once](#evaluated-only-once)
  - [import.meta](#importmeta)
  - [this is undefined](#this-is-undefined)
- [Browser-specific Features](#browser-specific-features)
  - [Module Scripts are Deferred](#module-scripts-are-deferred)
  - [async Works on Inline Scripts](#async-works-on-inline-scripts)
  - [External Scripts](#external-scripts)
  - [No "Bare" Modules](#no-bare-modules)
  - [Compatibility: nomodule](#compatibility-nomodule)
- [Build Tools](#build-tools)
- [Flow Diagrams](#flow-diagrams)
- [Summary / Interview Cheat Sheet](#summary--interview-cheat-sheet)

---

## What is a Module?

A **module** is simply a file. One script = one module.

Modules use two special directives:

| Directive  | Purpose |
|------------|---------|
| `export`   | Labels variables/functions accessible from outside the module |
| `import`   | Brings in functionality from other modules |

### Basic Example

```js
// 📁 sayHi.js
export function sayHi(user) {
  alert(`Hello, ${user}!`);
}
```

```js
// 📁 main.js
import { sayHi } from './sayHi.js';

alert(sayHi);   // function...
sayHi('John');  // Hello, John!
```

### In the Browser

Must use `<script type="module">`:

```html
<!-- index.html -->
<!doctype html>
<script type="module">
  import { sayHi } from './say.js';
  document.body.innerHTML = sayHi('John');
</script>
```

```js
// say.js
export function sayHi(user) {
  return `Hello, ${user}!`;
}
```

> ⚠️ **Modules only work via HTTP(s)**, not `file://`. Use a local server (e.g. VS Code Live Server) for local testing.

### Historical Module Systems (Legacy)

| System     | Context |
|------------|---------|
| AMD        | Browser (require.js) |
| CommonJS   | Node.js server |
| UMD        | Universal — compatible with AMD + CommonJS |

---

## Core Module Features

### Always "use strict"

Modules always run in strict mode automatically.

```html
<script type="module">
  a = 5; // ❌ ReferenceError — undeclared variable
</script>
```

---

### Module-level Scope

Each module has its **own top-level scope**. Variables are not shared between modules unless explicitly exported/imported.

```js
// ❌ WRONG — cross-module variable access without export/import
// hello.js
alert(user); // Error: user is not defined

// user.js
let user = "John";
```

```js
// ✅ CORRECT — use export/import
// user.js
export let user = "John";

// hello.js
import { user } from './user.js';
document.body.innerHTML = user; // John
```

Even within the same HTML page, separate `<script type="module">` tags cannot share variables:

```html
<script type="module">
  let user = "John"; // visible only here
</script>

<script type="module">
  alert(user); // ❌ Error: user is not defined
</script>
```

> To make a truly global variable: `window.user = "John"` — but this is discouraged.

---

### Evaluated Only Once

A module's code runs **only once**, no matter how many files import it. Exports are then **shared** between all importers.

```js
// 📁 alert.js
alert("Module is evaluated!");
```

```js
// 📁 1.js
import './alert.js'; // ✅ "Module is evaluated!" — runs once

// 📁 2.js
import './alert.js'; // 🔇 nothing shown — already evaluated
```

#### Shared Object Pattern (Important!)

```js
// 📁 admin.js
export let admin = { name: "John" };
```

```js
// 📁 1.js
import { admin } from './admin.js';
admin.name = "Pete"; // mutates the shared object

// 📁 2.js
import { admin } from './admin.js';
alert(admin.name); // "Pete" — sees the mutation from 1.js
```

> Both `1.js` and `2.js` reference the **same** `admin` object.

#### Configuration Pattern (Classic Use Case)

```js
// 📁 admin.js
export let config = {};

export function sayHi() {
  alert(`Ready to serve, ${config.user}!`);
}
```

```js
// 📁 init.js  (app entry point)
import { config } from './admin.js';
config.user = "Pete";
```

```js
// 📁 another.js
import { sayHi } from './admin.js';
sayHi(); // "Ready to serve, Pete!"
```

---

### import.meta

`import.meta` contains metadata about the current module.

```html
<script type="module">
  alert(import.meta.url); // URL of this script (or current page if inline)
</script>
```

---

### this is undefined

In a module, top-level `this` is `undefined` (unlike regular scripts where it's `window`).

```html
<script>
  alert(this); // window
</script>

<script type="module">
  alert(this); // undefined
</script>
```

---

## Browser-specific Features

### Module Scripts are Deferred

Module scripts behave like `defer` by default:

- Don't block HTML parsing
- Execute **after** the full HTML document is ready
- Maintain relative script order

```html
<script type="module">
  alert(typeof button); // "object" — sees the button below
</script>

<script>
  alert(typeof button); // "undefined" — runs immediately, before button is parsed
</script>

<button id="button">Button</button>
```

> Regular script output (`undefined`) appears **before** module script output (`object`).

---

### async Works on Inline Scripts

`async` normally only works on external scripts. With modules, it also works on **inline** scripts.

```html
<script async type="module">
  import { counter } from './analytics.js';
  counter.count();
  // Runs as soon as its imports are fetched — doesn't wait for HTML or other scripts
</script>
```

---

### External Scripts

Two key differences for external module scripts:

**1. Same `src` is fetched and executed only once:**

```html
<script type="module" src="my.js"></script>
<script type="module" src="my.js"></script>
<!-- my.js runs only once -->
```

**2. Cross-origin scripts require CORS headers:**

```html
<!-- another-site.com must send: Access-Control-Allow-Origin: * -->
<script type="module" src="http://another-site.com/their.js"></script>
```

---

### No "Bare" Modules

In browsers, `import` path must be relative or absolute — **not bare**.

```js
import { sayHi } from 'sayHi';        // ❌ bare module — not allowed in browser
import { sayHi } from './sayHi.js';   // ✅ relative path
import { sayHi } from '/lib/sayHi.js'; // ✅ absolute path
```

> Node.js and bundlers (Webpack, Vite) support bare modules via their own resolution logic.

---

### Compatibility: nomodule

Fallback for old browsers that don't understand `type="module"`:

```html
<script type="module">
  alert("Runs in modern browsers");
</script>

<script nomodule>
  alert("Runs only in old browsers that don't support modules");
</script>
```

---

## Build Tools

In production, raw ES modules are usually **bundled** using tools like Webpack or Vite.

### What Bundlers Do

```
Step 1: Take "main" module (entry point for <script type="module">)
Step 2: Analyze all dependencies (imports of imports recursively)
Step 3: Build single/multiple output file(s), replacing import calls with bundler functions
Step 4: Apply optimizations:
        - Tree-shaking (remove unused exports)
        - Dead code elimination
        - Remove console.log / debugger
        - Transpile modern JS → older JS (via Babel)
        - Minify (remove spaces, shorten variable names)
```

### After Bundling

The output is a regular script — no `import/export`, no `type="module"` needed:

```html
<!-- bundle.js produced by Webpack/Vite -->
<script src="bundle.js"></script>
```

---

## Flow Diagrams

### Module Import Resolution Flow

```
Browser encounters <script type="module">
          │
          ▼
   Parse entry module
          │
          ▼
   Find all `import` statements
          │
          ▼
   Fetch each imported file via HTTP(s)
          │
          ▼
   Evaluate each module (only once per module)
          │
          ▼
   Share exports between all importers
          │
          ▼
   Run the top-level module script
```

---

### Module Scope Isolation

```
 HTML Page
 ┌───────────────────────────────────────┐
 │                                       │
 │  <script type="module">  (scope A)    │
 │  ┌─────────────────────┐             │
 │  │  let x = 1          │             │
 │  └─────────────────────┘             │
 │                                       │
 │  <script type="module">  (scope B)    │
 │  ┌─────────────────────┐             │
 │  │  alert(x) → ❌ Error │             │
 │  └─────────────────────┘             │
 │                                       │
 └───────────────────────────────────────┘

  Modules only share data via export/import
```

---

### Module Evaluated Once — Shared State

```
          admin.js (evaluated ONCE)
          ┌──────────────────────┐
          │  export let admin =  │
          │    { name: "John" }  │
          └──────────┬───────────┘
                     │ same reference
          ┌──────────┴───────────┐
          ▼                      ▼
       1.js                   2.js
  admin.name = "Pete"    alert(admin.name)
                              → "Pete"
```

---

### Regular Script vs Module Script — Execution Timing

```
HTML Parsing: ────────────────────────────────────►
                    │                         │
                    │                         │
Regular <script>    ▼ BLOCKS parsing          │
                 [executes immediately]        │
                                              │
Module <script>                               ▼ AFTER full parse
                                         [executes here]
```

---

### Build Tool Pipeline

```
  Source Files (modules)
  ┌──────────────────┐
  │  main.js         │
  │  utils.js        │
  │  api.js          │
  └────────┬─────────┘
           │
           ▼
  ┌──────────────────┐
  │   BUNDLER        │
  │  (Webpack/Vite)  │
  │                  │
  │  • Resolve deps  │
  │  • Tree-shake    │
  │  • Transpile     │
  │  • Minify        │
  └────────┬─────────┘
           │
           ▼
  ┌──────────────────┐
  │   bundle.js      │  ← single output file
  │  (no ESM syntax) │
  └──────────────────┘
           │
           ▼
  <script src="bundle.js">  ← plain script tag
```

---

## Summary / Interview Cheat Sheet

| Feature | Behavior |
|---------|----------|
| Module definition | A file. One file = one module. |
| Enable in browser | `<script type="module">` |
| Strict mode | Always on automatically |
| Scope | Each module has its own top-level scope |
| Evaluation | Only once; exports shared among all importers |
| `this` at top level | `undefined` (not `window`) |
| Deferred by default | Yes — waits for full HTML to load |
| `async` on inline | Works (unlike regular scripts) |
| Cross-origin | Requires CORS (`Access-Control-Allow-Origin`) |
| Bare imports | Not allowed in browser |
| Duplicate external src | Fetched/executed only once |
| `import.meta.url` | URL of current module |
| Fallback | `<script nomodule>` for old browsers |
| Production use | Bundle with Webpack/Vite |

### Quick Interview Answers

**Q: What is a JS module?**  
A: A file that uses `export`/`import` to share and consume functionality. Declared with `<script type="module">` in the browser.

**Q: What's different about modules vs regular scripts?**  
A: Modules are always strict mode, have their own scope, are deferred by default, run only once, and `this` is `undefined` at the top level.

**Q: Why can't I use `file://` with modules?**  
A: Modules require HTTP(s) due to CORS and browser security restrictions.

**Q: What happens if two files import the same module?**  
A: The module runs only once. Both files get a reference to the same exports (shared state).

**Q: What are bare modules?**  
A: Imports without a path (`import x from 'lodash'`). Not supported natively in browsers — only in Node.js or via bundlers.

**Q: What does a bundler like Webpack do with modules?**  
A: It traverses the dependency graph, combines everything into one file, tree-shakes unused code, transpiles modern syntax, and minifies — replacing ESM syntax with its own module system.