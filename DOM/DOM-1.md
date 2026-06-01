# Walking the DOM — DOM Navigation

> **Source:** https://javascript.info/dom-navigation  
> **Topic:** Traversing the DOM tree — nodes, elements, siblings, parents, children

---

## Table of Contents

- [Entry Point: document](#entry-point-document)
- [Top-level Nodes](#top-level-nodes)
- [Children: childNodes, firstChild, lastChild](#children-childnodes-firstchild-lastchild)
- [DOM Collections](#dom-collections)
- [Siblings and the Parent](#siblings-and-the-parent)
- [Element-only Navigation](#element-only-navigation)
- [parentNode vs parentElement](#parentnode-vs-parentelement)
- [Table Navigation Properties](#table-navigation-properties)
- [Flow Diagrams](#flow-diagrams)
- [Practice Tasks](#practice-tasks)
- [Summary / Interview Cheat Sheet](#summary--interview-cheat-sheet)

---

## Entry Point: document

All DOM operations start from the `document` object — it is the main **entry point** to the DOM tree.

```js
document          // root of the entire DOM
document.documentElement  // <html>
document.head             // <head>
document.body             // <body>
```

---

## Top-level Nodes

| Property                    | Node          |
|-----------------------------|---------------|
| `document.documentElement`  | `<html>`      |
| `document.head`             | `<head>`      |
| `document.body`             | `<body>`      |

> ⚠️ **Gotcha:** If a script runs inside `<head>`, `document.body` is `null` — the browser hasn't parsed it yet.

```html
<html>
<head>
  <script>
    alert(document.body); // null — <body> not yet read
  </script>
</head>
<body>
  <script>
    alert(document.body); // HTMLBodyElement — now it exists
  </script>
</body>
</html>
```

> In the DOM, `null` means "doesn't exist" or "no such node".

---

## Children: childNodes, firstChild, lastChild

### Terminology

| Term           | Meaning |
|----------------|---------|
| **Child nodes** | Direct children only (one level deep) |
| **Descendants** | All nested nodes — children, grandchildren, etc. |

### childNodes

`childNodes` lists **all** child nodes including text nodes, comment nodes, and element nodes.

```html
<body>
  <div>Begin</div>
  <ul>
    <li>Information</li>
  </ul>
  <div>End</div>

  <script>
    for (let i = 0; i < document.body.childNodes.length; i++) {
      alert(document.body.childNodes[i]); // Text, DIV, Text, UL, Text, DIV, Text, SCRIPT
    }
  </script>
</body>
```

> ⚠️ The script only sees nodes that have been parsed at the time of execution.

### firstChild / lastChild

```js
elem.firstChild                              // first child node
elem.lastChild                               // last child node

// These are shorthands — always true when children exist:
elem.childNodes[0] === elem.firstChild       // true
elem.childNodes[elem.childNodes.length - 1] === elem.lastChild  // true

elem.hasChildNodes()  // true if any child nodes exist
```

---

## DOM Collections

`childNodes` is **not an array** — it's a live, array-like **collection** (iterable object).

### What you CAN do

```js
// ✅ Use for..of
for (let node of document.body.childNodes) {
  alert(node);
}

// ✅ Convert to real array
const arr = Array.from(document.body.childNodes);
arr.filter(n => n.nodeType === 1); // now array methods work
```

### What you CANNOT do

```js
// ❌ Array methods don't work directly
document.body.childNodes.filter;  // undefined — no such method

// ❌ Don't use for..in — iterates over extra enumerable properties too
for (let prop in document.body.childNodes) alert(prop);
// shows: 0, 1, length, item, values, ... (unwanted extras)
```

### Key Properties of DOM Collections

| Property       | Behavior |
|----------------|----------|
| **Read-only**  | Cannot assign: `childNodes[i] = ...` won't work |
| **Live**       | Automatically reflects DOM changes in real time |
| **Iterable**   | Supports `for..of` via `Symbol.iterator` |
| **Not an Array** | No `.filter()`, `.map()`, etc. — use `Array.from()` first |

---

## Siblings and the Parent

**Siblings** = nodes that share the same parent.

```html
<html>
  <head>...</head>   <!-- sibling -->
  <body>...</body>   <!-- sibling -->
</html>
```

```js
// Next sibling
elem.nextSibling

// Previous sibling
elem.previousSibling

// Parent node
elem.parentNode
```

### Examples

```js
// parent of <body> is <html>
alert(document.body.parentNode === document.documentElement); // true

// after <head> comes <body>
alert(document.head.nextSibling);     // HTMLBodyElement

// before <body> comes <head>
alert(document.body.previousSibling); // HTMLHeadElement
```

---

## Element-only Navigation

The properties above traverse **all nodes** (including whitespace text nodes and comments).  
For most tasks, you only want **element nodes** (actual HTML tags).

Use the `Element` variants:

| All Nodes                | Elements Only                  |
|--------------------------|--------------------------------|
| `childNodes`             | `children`                     |
| `firstChild`             | `firstElementChild`            |
| `lastChild`              | `lastElementChild`             |
| `previousSibling`        | `previousElementSibling`       |
| `nextSibling`            | `nextElementSibling`           |
| `parentNode`             | `parentElement`                |

### Example

```html
<body>
  <div>Begin</div>
  <ul>
    <li>Information</li>
  </ul>
  <div>End</div>

  <script>
    for (let elem of document.body.children) {
      alert(elem); // DIV, UL, DIV, SCRIPT  — no text nodes
    }
  </script>
</body>
```

---

## parentNode vs parentElement

These are usually identical — but **not always**.

```js
alert(document.documentElement.parentNode);    // document
alert(document.documentElement.parentElement); // null ← document is NOT an element
```

> `parentNode` returns any node; `parentElement` returns only element-type parents.

### Practical use — traverse up to `<html>` but not beyond:

```js
// Travels up the tree, stopping at <html> (not document)
while (elem = elem.parentElement) {
  alert(elem);
}
```

---

## Table Navigation Properties

Tables have **extra** navigation properties beyond the standard ones.

### `<table>` element

```js
table.rows       // HTMLCollection of all <tr> elements
table.caption    // reference to <caption>
table.tHead      // reference to <thead>
table.tFoot      // reference to <tfoot>
table.tBodies    // HTMLCollection of <tbody> elements (always at least one)
```

### `<thead>`, `<tbody>`, `<tfoot>` elements

```js
tbody.rows       // collection of <tr> inside this section
```

### `<tr>` element

```js
tr.cells             // collection of <td> and <th> in this row
tr.sectionRowIndex   // index of <tr> within its <thead>/<tbody>/<tfoot>
tr.rowIndex          // index of <tr> in the whole table
```

### `<td>` / `<th>` elements

```js
td.cellIndex     // index of the cell within its <tr>
```

### Table Navigation Example

```html
<table id="table">
  <tr>
    <td>one</td><td>two</td>
  </tr>
  <tr>
    <td>three</td><td>four</td>
  </tr>
</table>

<script>
  // Access "two" — first row (index 0), second cell (index 1)
  let td = table.rows[0].cells[1];
  td.style.backgroundColor = "red";
</script>
```

---

## Flow Diagrams

### Full DOM Tree Structure

```
document
└── <html>   (document.documentElement)
    ├── <head>   (document.head)
    │   └── <title>, <script>, <meta>, ...
    └── <body>   (document.body)
        ├── [text node: "\n  "]
        ├── <div>
        │   └── [text node: "Begin"]
        ├── [text node: "\n  "]
        ├── <ul>
        │   ├── <li>
        │   │   └── [text node: "Information"]
        │   └── ...
        └── [text node: "\n"]
```

---

### All-Node Navigation Properties

```
                        parentNode
                            ▲
                            │
previousSibling ◄── [ current node ] ──► nextSibling
                            │
                    childNodes (all)
                   ┌────────┴────────┐
               firstChild        lastChild
```

---

### Element-only Navigation Properties

```
                       parentElement
                            ▲
                            │
previousElementSibling ◄── [ element ] ──► nextElementSibling
                            │
                      children (elements only)
                   ┌─────────┴──────────┐
          firstElementChild       lastElementChild
```

---

### All Nodes vs Elements Only — Side-by-Side

```
HTML:
  <body>
    \n
    <div>Begin</div>
    \n
    <ul>...</ul>
    \n
  </body>

childNodes (all nodes):               children (elements only):
┌─────────────────────┐               ┌──────────────────┐
│ [0] text "\n"       │               │ [0] <div>        │
│ [1] <div>           │               │ [1] <ul>         │
│ [2] text "\n"       │               └──────────────────┘
│ [3] <ul>            │
│ [4] text "\n"       │
└─────────────────────┘
```

---

### parentNode vs parentElement

```
document
    │
    │  ← parentNode  (returns document — a non-element node)
    │  ← parentElement  (returns null — document is not an element)
    ▼
  <html>   (document.documentElement)
    │
    │  ← parentNode === parentElement === <html>
    ▼
  <body>
    │
    │  ← parentNode === parentElement === <body>
    ▼
  <div>
```

---

### Table Navigation Map

```
<table>
│
├── .caption      → <caption>
├── .tHead        → <thead>
│     └── .rows   → [<tr>, ...]
│           └── .cells → [<td>/<th>, ...]
│                          └── .cellIndex
│
├── .tBodies      → [<tbody>, ...]
│     └── .rows   → [<tr>, ...]
│           ├── .rowIndex
│           ├── .sectionRowIndex
│           └── .cells → [<td>/<th>, ...]
│
└── .tFoot        → <tfoot>
      └── .rows   → [<tr>, ...]
```

---

### DOM Traversal Decision Flow

```
Need to traverse the DOM?
          │
          ▼
  Do you want ALL node types
  (text, comments, elements)?
          │
     ┌────┴────┐
    YES        NO — elements only
     │              │
     ▼              ▼
childNodes      children
firstChild      firstElementChild
lastChild       lastElementChild
nextSibling     nextElementSibling
previousSibling previousElementSibling
parentNode      parentElement
```

---

## Practice Tasks

### Task 1 — Access DOM Nodes

Given this HTML:

```html
<html>
<body>
  <div>Users:</div>
  <ul>
    <li>John</li>
    <li>Pete</li>
  </ul>
</body>
</html>
```

**Access the `<div>` node:**

```js
document.body.firstElementChild
// or
document.body.children[0]
// or (first childNode is whitespace text, so index 1)
document.body.childNodes[1]
```

**Access the `<ul>` node:**

```js
document.body.lastElementChild
// or
document.body.children[1]
```

**Access the second `<li>` (Pete):**

```js
document.body.lastElementChild.lastElementChild
// i.e., <ul>.lastElementChild
```

---

### Task 2 — Sibling Questions

**Q: Is `elem.lastChild.nextSibling` always `null`?**  
✅ **Yes.** `lastChild` is the last child, so it has no next sibling.

**Q: Is `elem.children[0].previousSibling` always `null`?**  
❌ **No.** `children[0]` is the first *element* child, but there may be text nodes before it. So `previousSibling` (which checks all nodes) may return a text node.

---

### Task 3 — Highlight Diagonal Table Cells

```js
let table = document.querySelector('table');

for (let i = 0; i < table.rows.length; i++) {
  let row = table.rows[i];
  if (row.cells[i]) {
    row.cells[i].style.backgroundColor = 'red';
  }
}
```

---

## Summary / Interview Cheat Sheet

### Two Navigation Sets

| Purpose            | Properties |
|--------------------|------------|
| **All nodes**      | `parentNode`, `childNodes`, `firstChild`, `lastChild`, `previousSibling`, `nextSibling` |
| **Elements only**  | `parentElement`, `children`, `firstElementChild`, `lastElementChild`, `previousElementSibling`, `nextElementSibling` |

### Key Facts

| Fact | Detail |
|------|--------|
| DOM entry point | `document` |
| `<html>` node | `document.documentElement` |
| `<body>` in `<head>` script | `null` — not parsed yet |
| `childNodes` type | Live iterable collection, NOT an array |
| Convert to array | `Array.from(elem.childNodes)` |
| `for..in` on collections | ❌ Don't — gives extra props |
| `for..of` on collections | ✅ Works fine |
| Collections are live | Yes — auto-update on DOM changes |
| Collections are read-only | Yes — can't assign `childNodes[i] = ...` |
| `parentNode` vs `parentElement` | Same except: `document.documentElement.parentElement` is `null` |

### Quick Interview Answers

**Q: What is `childNodes` and how is it different from `children`?**  
A: `childNodes` includes all node types (text, comment, element). `children` includes only element nodes. `childNodes` is a live NodeList; `children` is a live HTMLCollection.

**Q: Why shouldn't you use `for..in` on a NodeList?**  
A: It iterates over all enumerable properties including non-index extras like `length`, `item`, `values` — not just the nodes.

**Q: What's the difference between `parentNode` and `parentElement`?**  
A: Both return the parent, but `parentElement` returns `null` if the parent isn't an element node. The only case this matters: `document.documentElement.parentElement` is `null` since `document` is not an element.

**Q: Are DOM collections live or static?**  
A: Most are **live** — they reflect real-time DOM changes. (`querySelectorAll` returns a static NodeList — not live.)

**Q: How do you use array methods on `childNodes`?**  
A: Convert it first: `Array.from(elem.childNodes).filter(...)` or `[...elem.childNodes].map(...)`.

**Q: What extra navigation does a `<table>` element provide?**  
A: `table.rows`, `table.tHead`, `table.tFoot`, `table.tBodies`, `table.caption`; `tr.cells`, `tr.rowIndex`, `tr.sectionRowIndex`; `td.cellIndex`.

**Q: How do you traverse up to `<html>` but not beyond?**  
A: Use `parentElement` in a loop — it stops at `<html>` because `document` is not an element:
```js
while (elem = elem.parentElement) { alert(elem); }
```