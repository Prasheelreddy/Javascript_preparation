# Searching: getElement*, querySelector*

> **Source:** https://javascript.info/searching-elements-dom  
> **Topic:** Finding DOM elements — selectors, live vs static, gotchas

---

## Table of Contents

- [Methods at a Glance](#methods-at-a-glance)
- [getElementById](#getelementbyid)
- [querySelector](#queryselector)
- [querySelectorAll](#queryselectorall)
- [matches](#matches)
- [closest](#closest)
- [getElementsBy*](#getelementsby-legacy)
- [Live vs Static Collections](#live-vs-static-collections)
- [contains](#contains)
- [Flow Diagram](#flow-diagram)
- [Practice Task](#practice-task)
- [Interview Cheat Sheet](#interview-cheat-sheet)

---

## Methods at a Glance

| Method                     | Searches by     | Call on element? | Returns        | Live?   |
|----------------------------|-----------------|------------------|----------------|---------|
| `getElementById`           | `id`            | ❌ (document only) | Single element | ❌      |
| `querySelector`            | CSS selector    | ✅               | First match    | ❌      |
| `querySelectorAll`         | CSS selector    | ✅               | NodeList       | ❌      |
| `matches`                  | CSS selector    | ✅               | true/false     | —       |
| `closest`                  | CSS selector    | ✅               | Nearest ancestor | —     |
| `getElementsByTagName`     | tag / `'*'`     | ✅               | HTMLCollection | ✅      |
| `getElementsByClassName`   | class           | ✅               | HTMLCollection | ✅      |
| `getElementsByName`        | `name` attr     | ❌ (document only) | NodeList     | ✅      |

---

## getElementById

```js
let elem = document.getElementById('elem');
elem.style.background = 'red';
```

### ⚠️ Gotchas

```js
// Global variable shorthand — works but DON'T use in real code
<div id="elem"></div>
elem.style.background = 'red'; // 'elem' auto-exists as global

// JS variable shadows the global id reference
let elem = 5;
alert(elem); // 5 — not the DOM element anymore

// id with hyphens — use window[] to access global
// <div id="elem-content">
window['elem-content']; // works
```

**Rules:**
- `id` must be **unique** in the document — duplicates cause unpredictable behavior
- Only callable on `document`, not on arbitrary elements
- Prefer `document.getElementById` over the global shorthand

---

## querySelector

Returns the **first** element matching the CSS selector. Faster than `querySelectorAll` when you only need one element.

```js
let first = document.querySelector('ul > li:last-child');
let btn = document.querySelector('#submit');
let input = form.querySelector('input[type="email"]');
```

---

## querySelectorAll

Returns **all** matching elements as a **static** NodeList.

```js
let items = document.querySelectorAll('ul > li:last-child');

for (let item of items) {
  alert(item.innerHTML); // iterate with for..of
}
```

### Supports pseudo-classes

```js
// All elements currently hovered (outermost → innermost)
document.querySelectorAll(':hover');
```

---

## getElementsBy* (Legacy)

Still found in old codebases. `querySelector*` is preferred for new code.

```js
// By tag — use '*' for all tags
let divs = document.getElementsByTagName('div');
let all  = document.getElementsByTagName('*');

// By class
let articles = document.getElementsByClassName('article');

// By name attribute (document-wide only)
let form = document.getElementsByName('my-form')[0];

// Scoped to an element
let inputs = table.getElementsByTagName('input');
```

### ⚠️ Common Mistakes

```js
// ❌ Missing 's' — wrong method name
document.getElementByTagName('input');    // TypeError

// ❌ Assigning to collection instead of element
document.getElementsByTagName('input').value = 5;  // does nothing

// ✅ Index into the collection first
document.getElementsByTagName('input')[0].value = 5;
```

---

## Live vs Static Collections

This is one of the most important distinctions for interviews.

### `getElementsBy*` → **Live** (auto-updates)

```js
let divs = document.getElementsByTagName('div');
alert(divs.length); // 1

// ... browser adds another <div> to DOM ...

alert(divs.length); // 2 ← automatically updated!
```

### `querySelectorAll` → **Static** (snapshot)

```js
let divs = document.querySelectorAll('div');
alert(divs.length); // 1

// ... browser adds another <div> to DOM ...

alert(divs.length); // 1 ← unchanged — it's a fixed snapshot
```

### Flow: Live vs Static

```
DOM changes (new node added/removed)
          │
          ▼
  getElementsByTagName / getElementsByClassName / getElementsByName
          │
          └──► Live HTMLCollection — auto-reflects the change ✅

  querySelectorAll
          │
          └──► Static NodeList — frozen at time of call ❌ (no update)
```

---

## contains

Checks if one element is inside another.

```js
elemA.contains(elemB)
// true  → elemB is a descendant of elemA
// true  → elemA === elemB
// false → no relationship
```

---

## Flow Diagram

### Which method to use?

```
Need to find a DOM element?
          │
          ├── Know the id?
          │     └──► document.getElementById('id')
          │
          ├── Need the first match by CSS?
          │     └──► elem.querySelector('css')
          │
          ├── Need all matches by CSS?
          │     └──► elem.querySelectorAll('css')  [static]
          │
          ├── Just checking if elem matches a CSS rule?
          │     └──► elem.matches('css')  → true/false
          │
          ├── Need nearest ancestor by CSS?
          │     └──► elem.closest('css')  [goes UP the tree]
          │
          └── Working with legacy code?
                ├── By tag:   elem.getElementsByTagName('tag')   [live]
                ├── By class: elem.getElementsByClassName('cls') [live]
                └── By name:  document.getElementsByName('name') [live]
```

### querySelector vs closest — direction

```
                    closest('css') — searches UP
                         ▲
                         │
   <div class="contents">│
     <ul class="book">   │
       <li class="chapter">  ← starting element
         <span>text</span>
       </li>             │
     </ul>               │
   </div>                │
                         │
   querySelector('css') — searches DOWN ▼
```

---

## Interview Cheat Sheet

### Key Facts

| Fact | Detail |
|------|--------|
| `getElementById` scope | `document` only — cannot call on an element |
| `getElementsBy*` scope | Can call on any element (except `getElementsByName`) |
| `querySelector` return | First match or `null` |
| `querySelectorAll` return | Static NodeList (even if empty) |
| `getElementsBy*` return | Live HTMLCollection |
| `matches` purpose | Check, not search — returns bool |
| `closest` direction | Goes **up** the DOM tree |
| `closest` includes self | Yes — checks the element itself first |

### Quick Q&A

**Q: Difference between `querySelector` and `getElementById`?**  
A: `querySelector` accepts any CSS selector and can be called on any element. `getElementById` only accepts an id string, only works on `document`, but is slightly faster.

**Q: What's the difference between a live and static collection?**  
A: Live collections (`getElementsBy*`) automatically reflect DOM changes. Static collections (`querySelectorAll`) are a snapshot at the time of the call and don't update.

**Q: When would you use `matches`?**  
A: When iterating over a set of elements and you need to filter by a CSS rule — avoids re-querying the DOM.

**Q: What does `closest` do?**  
A: Walks up the ancestor chain (including the element itself) and returns the first ancestor matching the CSS selector, or `null` if none found.

**Q: Why is `getElementsByTagName('input').value = 5` wrong?**  
A: It assigns to the collection object, not individual elements. You need to index into it: `getElementsByTagName('input')[0].value = 5`.

**Q: Can `querySelectorAll` use pseudo-classes?**  
A: Yes — e.g. `document.querySelectorAll(':hover')` returns all currently hovered elements.

**Q: What does `elemA.contains(elemB)` return?**  
A: `true` if `elemB` is a descendant of `elemA` or if they are the same element; otherwise `false`.