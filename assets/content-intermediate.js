/* Intermediate track — hash maps, stacks, queues, linked lists, recursion, trees, heaps. */
window.COURSE = window.COURSE || { modules: [] };

COURSE.modules.push(
  {
    id: 'hash-maps',
    track: 'DSA',
    num: '18',
    title: 'Hash Maps & Sets',
    tier: 'Intermediate',
    blurb: 'The single biggest upgrade from O(n²) to O(n): trade memory for constant-time lookups.',
    lessons: [
      {
        id: 'hash-maps/objects-maps-sets',
        title: 'Objects, Maps and Sets',
        summary: 'Three ways to store keys in JavaScript, and the coercion bug hiding in plain objects.',
        minutes: 8,
        ref: {
          complexity: [
            ['Map get/set', 'O(1) average'],
            ['Set has/add', 'O(1) average'],
            ['Object property', 'O(1) average'],
            ['Worst case', 'O(n) with collisions']
          ],
          note: 'Use Map when keys are not strings, or when you need size and insertion order guarantees.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Plain objects coerce their keys',
            body:
              'Object property names are always strings (or symbols). Writing <code>obj[1]</code> stores the key <code>"1"</code>. That is fine for counters keyed by words, and a trap for anything else — a number key and a string key collide.',
            code: {
              lang: 'javascript',
              text:
                'const obj = {};\nobj[1] = "one";\nobj["1"] = "uno";   // same slot!\n\nconsole.log(obj);        // { "1": "uno" }\nconsole.log(Object.keys(obj).length); // 1\n\nconst key = { id: 1 };\nobj[key] = "x";          // key becomes "[object Object]"'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Never key an object by an object. Every object stringifies to "[object Object]" and they all share one slot.'
            }
          },
          {
            kind: 'Concept',
            title: 'Map: keys of any type',
            body:
              'A <code>Map</code> keeps keys as they are, preserves insertion order, has a real <code>size</code>, and offers a clean API. This is the structure to reach for in algorithms.',
            code: {
              lang: 'javascript',
              text:
                'const seen = new Map();\nseen.set(1, "one");\nseen.set("1", "uno");   // different keys\nseen.set(true, "yes");\n\nconsole.log(seen.size);        // 3\nconsole.log(seen.get(1));      // "one"\nconsole.log(seen.has("1"));    // true\n\nfor (const [key, value] of seen) {\n  console.log(key, value);\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Set: membership without duplicates',
            body:
              'A <code>Set</code> is a Map without values. Adding a duplicate is a no-op, and <code>has</code> is O(1) on average — exactly what you want instead of <code>includes</code> inside a loop.',
            code: {
              lang: 'javascript',
              text:
                'const unique = new Set([1, 2, 2, 3, 3, 3]);\nconsole.log(unique.size);   // 3\nconsole.log(unique.has(2)); // true\n\nconst deduped = [...unique];        // [1, 2, 3]\nconst intersection = [...a].filter((x) => b.has(x));'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '1', label: 'added' },
                { value: '2', label: 'added' },
                { value: '2', label: 'ignored', state: 'muted' },
                { value: '3', label: 'added' },
                { value: '3', label: 'ignored', state: 'muted' }
              ],
              caption: 'A Set keeps one copy of each value.'
            }
          },
          {
            kind: 'Practice',
            title: 'Which one?',
            body:
              'Counters over words or ids: a plain object is fine and fast. Any other key type, or when you need <code>size</code> and guaranteed order: a Map. Pure membership: a Set.\n\nOne more difference worth knowing: <code>JSON.stringify</code> ignores Maps and Sets. Convert with <code>[...map]</code> or <code>Object.fromEntries(map)</code> before serialising.',
            viz: {
              type: 'table',
              head: ['Need', 'Use', 'Why'],
              rows: [
                ['Count words', 'Object or Map', 'string keys'],
                ['Seen before?', 'Set', 'O(1) has'],
                ['Key is a number', 'Map', 'no coercion'],
                ['Key is an object', 'Map', 'identity keys'],
                ['Order matters', 'Map / Set', 'insertion order']
              ],
              caption: 'The API is small. The choice is about key types.'
            }
          }
        ]
      },
      {
        id: 'hash-maps/patterns',
        title: 'Four hash-map patterns',
        summary: 'Two-sum, counting, grouping and seen-sets: the patterns behind a huge share of interview questions.',
        minutes: 9,
        ref: {
          complexity: [
            ['Two-sum', 'O(n) time, O(n) space'],
            ['Frequency count', 'O(n)'],
            ['Grouping', 'O(n · k log k)'],
            ['Cycle/duplicate', 'O(n)']
          ],
          note: 'When a brute force compares every pair, a map usually removes the inner loop.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Pattern 1: remember what you need',
            body:
              'Two-sum asks for a pair that adds to a target. Instead of checking all pairs, walk once and ask: "have I already seen <code>target - current</code>?" That question is a map lookup.\n\nThis is the canonical trade: O(n²) time becomes O(n) time for O(n) memory.',
            code: {
              lang: 'javascript',
              text:
                'function twoSum(nums, target) {\n  const seen = new Map(); // value → index\n\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [-1, -1];\n}\n\ntwoSum([2, 7, 11, 15], 9); // [0, 1]'
            },
            viz: {
              type: 'table',
              head: ['i', 'value', 'need', 'seen before?'],
              rows: [
                ['0', '2', '7', 'no → store 2'],
                ['1', '7', '2', 'yes → [0, 1]']
              ],
              caption: 'One pass, one map.'
            }
          },
          {
            kind: 'Concept',
            title: 'Pattern 2: count everything',
            body:
              'A frequency map answers "how many", "which repeats", "what is the most common" in a single pass. Build it once, then read whatever you need from it.',
            code: {
              lang: 'javascript',
              text:
                'function mostCommon(words) {\n  const counts = new Map();\n  for (const word of words) {\n    counts.set(word, (counts.get(word) || 0) + 1);\n  }\n\n  let best = null;\n  let bestCount = 0;\n  for (const [word, count] of counts) {\n    if (count > bestCount) {\n      best = word;\n      bestCount = count;\n    }\n  }\n  return { best, bestCount };\n}\n\nmostCommon(["a", "b", "a", "c", "a"]); // { best: "a", bestCount: 3 }'
            }
          },
          {
            kind: 'Concept',
            title: 'Pattern 3: group by a key',
            body:
              'Grouping is a frequency map whose values are arrays. Anagrams share a key: their letters in sorted order. Each word costs O(k log k) to key, so total time is O(n · k log k).',
            code: {
              lang: 'javascript',
              text:
                'function groupAnagrams(words) {\n  const groups = new Map();\n\n  for (const word of words) {\n    const key = [...word].sort().join("");\n    if (!groups.has(key)) groups.set(key, []);\n    groups.get(key).push(word);\n  }\n  return [...groups.values()];\n}\n\ngroupAnagrams(["eat", "tea", "tan", "ate", "nat"]);\n// [["eat", "tea", "ate"], ["tan", "nat"]]'
            },
            viz: {
              type: 'table',
              head: ['word', 'sorted key', 'bucket'],
              rows: [
                ['eat', 'aet', 'eat, tea, ate'],
                ['tea', 'aet', '↑'],
                ['tan', 'ant', 'tan, nat'],
                ['ate', 'aet', '↑'],
                ['nat', 'ant', '↑']
              ],
              caption: 'The key is a fingerprint of the group.'
            }
          },
          {
            kind: 'Concept',
            title: 'Pattern 4: the seen set',
            body:
              'Deduplication, cycle checks and "first repeated value" all come down to a Set you consult before adding. It is the cheapest way to answer "have I been here?" — which is also the core of graph traversal.',
            code: {
              lang: 'javascript',
              text:
                'function firstDuplicate(nums) {\n  const seen = new Set();\n  for (const n of nums) {\n    if (seen.has(n)) return n;\n    seen.add(n);\n  }\n  return -1;\n}\n\nfirstDuplicate([5, 1, 3, 1, 5]); // 1'
            },
            callout: {
              kind: 'tip',
              label: 'Recognition cue',
              text: 'If the brute force has two nested loops comparing elements, ask what a map could remember to remove the inner one.'
            }
          },
          {
            kind: 'Practice',
            title: 'The cost you are accepting',
            body:
              'Hash maps are average O(1), not guaranteed O(1). With enough collisions a lookup degrades to O(n), and no JavaScript engine promises otherwise. In practice it does not happen with normal keys.\n\nAlso count the memory: storing n keys is O(n) space. If an interviewer asks for O(1) space, a map is off the table — two pointers or sorting may be the intended answer.',
            viz: {
              type: 'table',
              head: ['Approach', 'Time', 'Space'],
              rows: [
                ['Nested loops', 'O(n²)', 'O(1)'],
                ['Hash map', 'O(n)', 'O(n)'],
                ['Sort + two pointers', 'O(n log n)', 'O(1)'],
                ['Bit tricks (small ints)', 'O(n)', 'O(1)']
              ],
              caption: 'Say which resource you are trading.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'stacks-queues',
    track: 'DSA',
    num: '19',
    title: 'Stacks & Queues',
    tier: 'Intermediate',
    blurb: 'Two rules — last in first out, first in first out — that power parsers, undo, BFS and sliding windows.',
    lessons: [
      {
        id: 'stacks-queues/stacks',
        title: 'Stacks',
        summary: 'push, pop, peek — plus valid parentheses and the monotonic stack trick.',
        minutes: 9,
        ref: {
          complexity: [
            ['push / pop', 'O(1)'],
            ['peek', 'O(1)'],
            ['search', 'O(n)'],
            ['space', 'O(n)']
          ],
          note: 'A JavaScript array is already a stack. push and pop are all you need.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Last in, first out',
            body:
              'A stack only lets you touch the top. Push adds to the top, pop removes from the top. That restriction is the feature: it makes "the most recent thing" easy to reach.\n\nThe browser back button, undo history and the call stack all work this way.',
            code: {
              lang: 'javascript',
              text:
                'const stack = [];\n\nstack.push("a");   // ["a"]\nstack.push("b");   // ["a", "b"]\nstack.push("c");   // ["a", "b", "c"]\n\nstack.pop();       // "c"  → ["a", "b"]\nstack[stack.length - 1]; // "b"  (peek)\nstack.length;      // 2'
            },
            viz: {
              type: 'stack',
              items: [
                { value: 'a', state: 'done' },
                { value: 'b', state: 'done' },
                { value: 'c', state: 'active' }
              ],
              caption: 'c is on top, so c leaves first.'
            }
          },
          {
            kind: 'Concept',
            title: 'Valid parentheses',
            body:
              'Every closing bracket must match the most recent unmatched opener — a stack in one sentence. Push openers, pop on closers, and check the popped value.',
            code: {
              lang: 'javascript',
              text:
                'function isValid(text) {\n  const pairs = { ")": "(", "]": "[", "}": "{" };\n  const stack = [];\n\n  for (const ch of text) {\n    if (ch === "(" || ch === "[" || ch === "{") {\n      stack.push(ch);\n    } else if (ch in pairs) {\n      if (stack.pop() !== pairs[ch]) return false;\n    }\n  }\n  return stack.length === 0;\n}\n\nisValid("{[()]}"); // true\nisValid("([)]");   // false'
            },
            viz: {
              type: 'stack',
              items: [
                { value: '{', state: 'done' },
                { value: '[', state: 'done' },
                { value: '(', state: 'active' }
              ],
              caption: '“)” must close the “(” on top. It does.'
            }
          },
          {
            kind: 'Concept',
            title: 'The monotonic stack',
            body:
              'To find the next greater element for every position, keep a stack of indexes whose answers are still unknown, with values decreasing from bottom to top. When a bigger value arrives, it is the answer for everything it can pop.\n\nEach index is pushed and popped once, so the whole scan is O(n) — even though it looks like a nested loop.',
            code: {
              lang: 'javascript',
              text:
                'function nextGreater(nums) {\n  const out = new Array(nums.length).fill(-1);\n  const stack = []; // indexes, values decreasing\n\n  for (let i = 0; i < nums.length; i++) {\n    while (stack.length && nums[stack[stack.length - 1]] < nums[i]) {\n      out[stack.pop()] = nums[i];\n    }\n    stack.push(i);\n  }\n  return out;\n}\n\nnextGreater([2, 1, 2, 4, 3]); // [4, 2, 4, -1, -1]'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '2', label: 'waiting', state: 'muted' },
                { value: '1', label: 'waiting', state: 'muted' },
                { value: '2', label: 'resolves 1', state: 'done' },
                { value: '4', label: 'resolves all', state: 'active' },
                { value: '3', label: 'new' }
              ],
              caption: '4 answers every value still waiting below it.'
            }
          },
          {
            kind: 'Practice',
            title: 'Where stacks show up',
            body:
              'Parsing and matching pairs (brackets, tags), undo stacks, expression evaluation (RPN), DFS iteratively, backtracking state, and "nearest bigger/smaller" problems.\n\nWhen a problem says "most recent", "nested", or "matching", a stack is usually the answer.',
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'Recursion is a stack you do not see. Any recursive DFS can be rewritten with an explicit array.'
            }
          }
        ]
      },
      {
        id: 'stacks-queues/queues',
        title: 'Queues and deques',
        summary: 'Why shift() is a trap, how to build an O(1) queue, and where BFS gets its order.',
        minutes: 8,
        ref: {
          complexity: [
            ['enqueue', 'O(1)'],
            ['dequeue (head index)', 'O(1) amortized'],
            ['Array shift', 'O(n)'],
            ['BFS total', 'O(V + E)']
          ],
          note: 'Never use shift() in a loop over large data. Track a head index instead.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'First in, first out',
            body:
              'A queue adds at the back and removes from the front. It preserves arrival order, which is exactly what breadth-first search needs: visit everything one step away before anything two steps away.',
            viz: {
              type: 'cells',
              items: [
                { value: 'a', label: 'front', state: 'active' },
                { value: 'b', label: '' },
                { value: 'c', label: '' },
                { value: 'd', label: 'back', state: 'active' }
              ],
              caption: 'a leaves first; new items join after d.'
            }
          },
          {
            kind: 'Gotcha',
            title: 'shift() is O(n)',
            body:
              '<code>shift</code> moves every remaining element one slot left. Doing it n times is O(n²), which quietly ruins a BFS on large graphs.\n\nUse an array plus a <code>head</code> index: reading is O(1), and you can compact occasionally.',
            code: {
              lang: 'javascript',
              text:
                '// Slow: O(n) per removal\nconst q = [1, 2, 3];\nq.shift();\n\n// Fast: head index\nconst items = [1, 2, 3];\nlet head = 0;\n\nitems.push(4);            // enqueue\nconst next = items[head++]; // dequeue, O(1)\nconst size = items.length - head;'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'An empty queue is head === items.length, not items.length === 0.'
            }
          },
          {
            kind: 'Concept',
            title: 'A small Queue class',
            body:
              'Wrapping the array keeps the invariant in one place and compacts when the dead prefix grows. This is the queue to reuse for BFS in the graphs module.',
            code: {
              lang: 'javascript',
              text:
                'class Queue {\n  #items = [];\n  #head = 0;\n\n  get size() {\n    return this.#items.length - this.#head;\n  }\n\n  enqueue(value) {\n    this.#items.push(value);\n  }\n\n  dequeue() {\n    if (this.size === 0) return undefined;\n    const value = this.#items[this.#head++];\n    if (this.#head > 32 && this.#head * 2 > this.#items.length) {\n      this.#items = this.#items.slice(this.#head);\n      this.#head = 0;\n    }\n    return value;\n  }\n}'
            }
          },
          {
            kind: 'Practice',
            title: 'Deque: both ends at O(1)',
            body:
              'A deque (double-ended queue) supports push and pop at both ends. JavaScript has no built-in one; for sliding-window maximum you need to remove from the back too, so an array with two indexes or a linked list is the usual implementation.\n\nPattern: keep indexes in decreasing value order. Drop the back while it is smaller than the incoming value, and drop the front when it leaves the window.',
            code: {
              lang: 'javascript',
              text:
                'function maxSlidingWindow(nums, k) {\n  const out = [];\n  const deque = []; // indexes, values decreasing\n\n  for (let i = 0; i < nums.length; i++) {\n    if (deque[0] <= i - k) deque.shift();\n    while (deque.length && nums[deque[deque.length - 1]] <= nums[i]) {\n      deque.pop();\n    }\n    deque.push(i);\n    if (i >= k - 1) out.push(nums[deque[0]]);\n  }\n  return out;\n}\n\nmaxSlidingWindow([1, 3, -1, -3, 5, 3], 3); // [3, 3, 5, 5]'
            },
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'That shift() on a deque is acceptable only because the deque holds at most k indexes.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'linked-lists',
    track: 'DSA',
    num: '20',
    title: 'Linked Lists',
    tier: 'Intermediate',
    blurb: 'Pointers, dummy nodes and the fast/slow trick — the structure interviews love because it exposes how well you handle references.',
    lessons: [
      {
        id: 'linked-lists/nodes',
        title: 'Nodes and traversal',
        summary: 'Build a list from objects, walk it, and understand what arrays give you that lists do not.',
        minutes: 8,
        ref: {
          complexity: [
            ['Access by index', 'O(n)'],
            ['Insert at head', 'O(1)'],
            ['Delete after node', 'O(1)'],
            ['Search', 'O(n)']
          ],
          note: 'A linked list trades random access for cheap insertion and removal.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'A node holds a value and a pointer',
            body:
              'There is no built-in linked list in JavaScript. A node is just an object with a value and a reference to the next node. The list is the chain, and the head is your only entry point.',
            code: {
              lang: 'javascript',
              text:
                'class ListNode {\n  constructor(value, next = null) {\n    this.value = value;\n    this.next = next;\n  }\n}\n\nconst list = new ListNode(1,\n  new ListNode(2,\n    new ListNode(3)));\n\n// 1 → 2 → 3 → null'
            },
            viz: {
              type: 'graph',
              width: 420,
              height: 110,
              nodes: [
                { id: 'a', label: '1', x: 70, y: 50, state: 'active' },
                { id: 'b', label: '2', x: 190, y: 50 },
                { id: 'c', label: '3', x: 310, y: 50 },
                { id: 'd', label: 'null', x: 400, y: 50 }
              ],
              edges: [
                ['a', 'b'],
                ['b', 'c'],
                ['c', 'd']
              ],
              caption: 'Each node knows only the next one.'
            }
          },
          {
            kind: 'Concept',
            title: 'Walking the chain',
            body:
              'Traversal is a while loop that follows <code>next</code> until it hits <code>null</code>. There is no length and no indexing, so anything positional is O(n).',
            code: {
              lang: 'javascript',
              text:
                'function toArray(head) {\n  const out = [];\n  let node = head;\n  while (node) {\n    out.push(node.value);\n    node = node.next;\n  }\n  return out;\n}\n\nfunction length(head) {\n  let count = 0;\n  for (let node = head; node; node = node.next) count++;\n  return count;\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Insert and delete',
            body:
              'Inserting at the head is three lines and O(1). Deleting after a known node is one reassignment. But finding that node is O(n) — the cost moves, it does not disappear.',
            code: {
              lang: 'javascript',
              text:
                'function prepend(head, value) {\n  return new ListNode(value, head);\n}\n\nfunction removeAfter(node) {\n  if (node.next) node.next = node.next.next;\n}\n\n// Delete the head itself\nhead = head.next;'
            },
            callout: {
              kind: 'tip',
              label: 'Dummy nodes',
              text: 'When the head might change, start with a fake node pointing at it. It removes every special case from the code.'
            }
          },
          {
            kind: 'Practice',
            title: 'Lists vs arrays',
            body:
              'Arrays win on almost everything in JavaScript: cache locality, built-in methods, random access. Linked lists win when you insert and remove in the middle while already holding the node.\n\nYou learn them because pointers are the foundation of trees and graphs — and because interviews use them to check that you can reason about references.',
            viz: {
              type: 'table',
              head: ['Operation', 'Array', 'Linked list'],
              rows: [
                ['Read index i', 'O(1)', 'O(n)'],
                ['Insert at front', 'O(n)', 'O(1)'],
                ['Insert after node', 'O(n)', 'O(1)'],
                ['Memory', 'contiguous', 'scattered'],
                ['Built-in', 'yes', 'no']
              ],
              caption: 'Different shapes, different costs.'
            }
          }
        ]
      },
      {
        id: 'linked-lists/reverse-and-pointers',
        title: 'Reverse and the two-speed trick',
        summary: 'Reverse a list with three pointers, find the middle, detect a cycle, and merge two sorted lists.',
        minutes: 10,
        ref: {
          complexity: [
            ['Reverse', 'O(n) time, O(1) space'],
            ['Find middle', 'O(n)'],
            ['Cycle detection', 'O(n)'],
            ['Merge two lists', 'O(n + m)']
          ],
          note: 'Slow and fast pointers answer "middle" and "cycle" without knowing the length.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Reverse with three pointers',
            body:
              'Walk forward while flipping each <code>next</code> to point backwards. You need to save the next node before you overwrite it, otherwise you lose the rest of the list. At the end, <code>prev</code> is the new head.',
            code: {
              lang: 'javascript',
              text:
                'function reverseList(head) {\n  let prev = null;\n  let curr = head;\n\n  while (curr) {\n    const next = curr.next; // save\n    curr.next = prev;       // flip\n    prev = curr;            // advance\n    curr = next;\n  }\n  return prev;\n}\n\n// 1 → 2 → 3  becomes  3 → 2 → 1'
            },
            viz: {
              type: 'graph',
              width: 420,
              height: 120,
              nodes: [
                { id: 'a', label: '1', x: 80, y: 40 },
                { id: 'b', label: '2', x: 200, y: 40, state: 'active' },
                { id: 'c', label: '3', x: 320, y: 40 },
                { id: 'p', label: 'prev', x: 80, y: 92 },
                { id: 'n', label: 'next', x: 320, y: 92 }
              ],
              edges: [
                ['a', 'b'],
                ['b', 'c'],
                ['p', 'a']
              ],
              caption: 'prev trails behind, next runs ahead, curr does the flip.'
            }
          },
          {
            kind: 'Concept',
            title: 'Slow and fast pointers',
            body:
              'Move one pointer one step and another two steps. When the fast one reaches the end, the slow one is at the middle. One pass, no length needed.\n\nFor even lengths, this returns the second middle node. Want the first? Start fast at <code>head.next</code>.',
            code: {
              lang: 'javascript',
              text:
                'function middleNode(head) {\n  let slow = head;\n  let fast = head;\n\n  while (fast && fast.next) {\n    slow = slow.next;\n    fast = fast.next.next;\n  }\n  return slow;\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Cycle detection (Floyd’s algorithm)',
            body:
              'If a list loops back on itself, a fast pointer will eventually meet the slow one inside the loop. If it reaches <code>null</code>, there is no cycle. O(n) time, O(1) space — no visited set required.',
            code: {
              lang: 'javascript',
              text:
                'function hasCycle(head) {\n  let slow = head;\n  let fast = head;\n\n  while (fast && fast.next) {\n    slow = slow.next;\n    fast = fast.next.next;\n    if (slow === fast) return true;\n  }\n  return false;\n}'
            },
            viz: {
              type: 'graph',
              width: 400,
              height: 150,
              nodes: [
                { id: 'a', label: '1', x: 90, y: 50 },
                { id: 'b', label: '2', x: 200, y: 50, state: 'active' },
                { id: 'c', label: '3', x: 310, y: 50, state: 'active' },
                { id: 'd', label: '4', x: 310, y: 120 }
              ],
              edges: [
                ['a', 'b'],
                ['b', 'c'],
                ['c', 'd'],
                ['d', 'b']
              ],
              caption: 'The fast pointer laps the slow one inside the loop.'
            }
          },
          {
            kind: 'Concept',
            title: 'Merge two sorted lists',
            body:
              'A dummy head and a tail pointer make this clean: repeatedly attach the smaller front node. When one list runs out, attach the rest of the other. O(n + m) time, O(1) extra space.',
            code: {
              lang: 'javascript',
              text:
                'function mergeLists(a, b) {\n  const dummy = new ListNode(0);\n  let tail = dummy;\n\n  while (a && b) {\n    if (a.value <= b.value) {\n      tail.next = a;\n      a = a.next;\n    } else {\n      tail.next = b;\n      b = b.next;\n    }\n    tail = tail.next;\n  }\n\n  tail.next = a || b;\n  return dummy.next;\n}'
            },
            callout: {
              kind: 'tip',
              label: 'Habit',
              text: 'Draw the pointers on paper before coding. Every linked-list bug is a lost reference.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'recursion',
    track: 'DSA',
    num: '21',
    title: 'Recursion & Backtracking',
    tier: 'Intermediate',
    blurb: 'Trust the smaller problem. Then learn to undo choices and explore a whole tree of possibilities.',
    lessons: [
      {
        id: 'recursion/anatomy',
        title: 'Recursion anatomy',
        summary: 'Base case, recursive case, and why naive recursion is exponential.',
        minutes: 9,
        ref: {
          complexity: [
            ['factorial', 'O(n)'],
            ['naive fib', 'O(2ⁿ)'],
            ['memo fib', 'O(n)'],
            ['stack space', 'O(depth)']
          ],
          note: 'Every recursion needs a base case that returns without calling itself again.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'A function that calls itself',
            body:
              'Recursion solves a problem by solving a smaller version of the same problem. Two parts are mandatory: a <strong>base case</strong> that stops, and a <strong>recursive case</strong> that moves toward it.\n\nWithout a base case, or without shrinking the input, the stack overflows.',
            code: {
              lang: 'javascript',
              text:
                'function factorial(n) {\n  if (n <= 1) return 1;      // base case\n  return n * factorial(n - 1); // smaller problem\n}\n\nfactorial(5); // 120'
            },
            viz: {
              type: 'stack',
              items: [
                { value: 'factorial(1) = 1', state: 'done' },
                { value: 'factorial(2) = 2', state: 'done' },
                { value: 'factorial(3) = 6', state: 'active' }
              ],
              caption: 'Calls stack up, results unwind back down.'
            }
          },
          {
            kind: 'Concept',
            title: 'The cost of naive recursion',
            body:
              'Fibonacci written directly from its definition recomputes the same values over and over. <code>fib(5)</code> computes <code>fib(3)</code> twice and <code>fib(2)</code> three times. The call tree grows exponentially: about 2ⁿ calls.',
            code: {
              lang: 'javascript',
              text:
                'function fib(n) {\n  if (n <= 1) return n;\n  return fib(n - 1) + fib(n - 2);\n}\n\nfib(30); // fast enough\nfib(45); // noticeably slow\nfib(60); // you will wait a long time'
            },
            viz: {
              type: 'graph',
              width: 420,
              height: 200,
              nodes: [
                { id: 'a', label: 'f(5)', x: 210, y: 30, state: 'active' },
                { id: 'b', label: 'f(4)', x: 120, y: 95 },
                { id: 'c', label: 'f(3)', x: 300, y: 95 },
                { id: 'd', label: 'f(3)', x: 70, y: 165, state: 'done' },
                { id: 'e', label: 'f(2)', x: 170, y: 165, state: 'done' }
              ],
              edges: [
                ['a', 'b'],
                ['a', 'c'],
                ['b', 'd'],
                ['b', 'e']
              ],
              caption: 'f(3) appears twice — and it only gets worse below.'
            }
          },
          {
            kind: 'Concept',
            title: 'Remember answers instead',
            body:
              'Add a Map from n to its result. Before computing, check the map; after computing, store it. Now each value is calculated once, and the tree collapses into a line.\n\nThat single change takes fib from O(2ⁿ) to O(n). This is memoization, and it is the doorway to dynamic programming.',
            code: {
              lang: 'javascript',
              text:
                'function fib(n, memo = new Map()) {\n  if (n <= 1) return n;\n  if (memo.has(n)) return memo.get(n);\n\n  const value = fib(n - 1, memo) + fib(n - 2, memo);\n  memo.set(n, value);\n  return value;\n}\n\nfib(60); // 1548008755920, instantly'
            },
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'The default parameter creates a fresh Map per top-level call, so the cache does not leak between unrelated calls.'
            }
          },
          {
            kind: 'Practice',
            title: 'Trust the recursion',
            body:
              'Beginners try to trace every call. Do not. Assume the recursive call already returns the correct answer for the smaller input, then combine. Verify the base case and that the input shrinks — that is the whole proof.\n\nAnd watch depth: recursion on a million items will overflow the stack even when it is correct.',
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A recursion that does not shrink its input is an infinite loop with extra steps.'
            }
          }
        ]
      },
      {
        id: 'recursion/backtracking',
        title: 'Backtracking',
        summary: 'Choose, explore, un-choose — the template for subsets, permutations and constraint puzzles.',
        minutes: 10,
        ref: {
          complexity: [
            ['Subsets', 'O(n · 2ⁿ)'],
            ['Permutations', 'O(n · n!)'],
            ['Grid paths', 'O(2^(r+c))'],
            ['Space', 'O(depth)']
          ],
          note: 'Backtracking is DFS over decisions. The undo step is what makes it work.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Explore a tree of choices',
            body:
              'At each step you make a choice, recurse into the world where you made it, then undo the choice and try the next one. The path array is your current partial answer.\n\nThe undo is essential: without it, choices leak into sibling branches.',
            code: {
              lang: 'javascript',
              text:
                'function subsets(nums) {\n  const out = [];\n  const path = [];\n\n  function walk(start) {\n    out.push([...path]); // every node is a subset\n\n    for (let i = start; i < nums.length; i++) {\n      path.push(nums[i]);   // choose\n      walk(i + 1);          // explore\n      path.pop();           // un-choose\n    }\n  }\n\n  walk(0);\n  return out;\n}\n\nsubsets([1, 2]); // [[], [1], [1,2], [2]]'
            },
            viz: {
              type: 'graph',
              width: 420,
              height: 200,
              nodes: [
                { id: 'a', label: '[]', x: 210, y: 28, state: 'active' },
                { id: 'b', label: '[1]', x: 110, y: 100 },
                { id: 'c', label: '[2]', x: 310, y: 100 },
                { id: 'd', label: '[1,2]', x: 110, y: 172, state: 'done' }
              ],
              edges: [
                ['a', 'b'],
                ['a', 'c'],
                ['b', 'd']
              ],
              caption: 'Each node of the decision tree is one subset.'
            }
          },
          {
            kind: 'Concept',
            title: 'Permutations: order matters',
            body:
              'For permutations, track which values are already used. Every complete path is a permutation. The same choose/explore/un-choose shape, with a <code>used</code> array instead of a start index.',
            code: {
              lang: 'javascript',
              text:
                'function permutations(nums) {\n  const out = [];\n  const path = [];\n  const used = new Array(nums.length).fill(false);\n\n  function walk() {\n    if (path.length === nums.length) {\n      out.push([...path]);\n      return;\n    }\n\n    for (let i = 0; i < nums.length; i++) {\n      if (used[i]) continue;\n      used[i] = true;\n      path.push(nums[i]);\n      walk();\n      path.pop();\n      used[i] = false;\n    }\n  }\n\n  walk();\n  return out;\n}\n\npermutations([1, 2, 3]).length; // 6'
            },
            viz: {
              type: 'table',
              head: ['path', 'action'],
              rows: [
                ['[]', 'choose 1'],
                ['[1]', 'choose 2'],
                ['[1,2]', 'choose 3 → emit [1,2,3]'],
                ['[1,2]', 'un-choose 3, back up'],
                ['[1]', 'un-choose 2, choose 3']
              ],
              caption: 'Walk down, record, walk back up.'
            }
          },
          {
            kind: 'Concept',
            title: 'Prune early',
            body:
              'The power of backtracking is that you can stop a branch as soon as it cannot possibly succeed. Summing to a target? Stop when the running sum exceeds it. N-Queens? Stop when two queens share a diagonal.\n\nPruning turns "explore everything" into "explore only what is still possible".',
            code: {
              lang: 'javascript',
              text:
                'function combinationSum(nums, target) {\n  const out = [];\n  const path = [];\n\n  function walk(start, remaining) {\n    if (remaining === 0) {\n      out.push([...path]);\n      return;\n    }\n    for (let i = start; i < nums.length; i++) {\n      if (nums[i] > remaining) continue; // prune\n      path.push(nums[i]);\n      walk(i, remaining - nums[i]);\n      path.pop();\n    }\n  }\n\n  walk(0, target);\n  return out;\n}'
            },
            callout: {
              kind: 'tip',
              label: 'Rule of thumb',
              text: 'Sort the candidates first, then break instead of continue once a value is too large.'
            }
          },
          {
            kind: 'Practice',
            title: 'Backtracking vs dynamic programming',
            body:
              'Backtracking enumerates possibilities and is exponential by nature. Dynamic programming counts or optimises without listing them.\n\nAsk: does the question want the actual combinations ("return all valid boards"), or just a number ("how many ways")? Enumeration means backtracking; counting often means DP.',
            viz: {
              type: 'table',
              head: ['Question', 'Tool', 'Cost'],
              rows: [
                ['List all subsets', 'backtracking', 'O(2ⁿ)'],
                ['Count subsets summing to k', 'DP', 'O(n·k)'],
                ['Find one valid path', 'DFS + prune', 'varies'],
                ['Find the shortest path', 'BFS', 'O(V+E)']
              ],
              caption: 'Same search space, different question.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'trees',
    track: 'DSA',
    num: '22',
    title: 'Trees',
    tier: 'Intermediate',
    blurb: 'Hierarchies, traversals and the search tree that gives you O(log n) lookups when it stays balanced.',
    lessons: [
      {
        id: 'trees/traversals',
        title: 'Binary trees and traversals',
        summary: 'Preorder, inorder, postorder and level order — four ways to visit the same nodes.',
        minutes: 9,
        ref: {
          complexity: [
            ['DFS traversal', 'O(n)'],
            ['BFS traversal', 'O(n)'],
            ['Space (DFS)', 'O(height)'],
            ['Space (BFS)', 'O(width)']
          ],
          note: 'The traversal order is the answer to many tree questions. Pick it deliberately.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'A node with two children',
            body:
              'A binary tree node has a value, a left child and a right child. A leaf has neither. The <strong>height</strong> is the longest path from root to leaf; the <strong>depth</strong> of a node is its distance from the root.',
            code: {
              lang: 'javascript',
              text:
                'class TreeNode {\n  constructor(value, left = null, right = null) {\n    this.value = value;\n    this.left = left;\n    this.right = right;\n  }\n}\n\nconst tree = new TreeNode(8,\n  new TreeNode(3, new TreeNode(1), new TreeNode(6)),\n  new TreeNode(10, null, new TreeNode(14)));'
            },
            viz: {
              type: 'graph',
              width: 420,
              height: 210,
              nodes: [
                { id: 'a', label: '8', x: 210, y: 30, state: 'active' },
                { id: 'b', label: '3', x: 120, y: 100 },
                { id: 'c', label: '10', x: 300, y: 100 },
                { id: 'd', label: '1', x: 70, y: 175 },
                { id: 'e', label: '6', x: 170, y: 175 },
                { id: 'f', label: '14', x: 350, y: 175 }
              ],
              edges: [
                ['a', 'b'],
                ['a', 'c'],
                ['b', 'd'],
                ['b', 'e'],
                ['c', 'f']
              ],
              caption: 'Height 2, six nodes.'
            }
          },
          {
            kind: 'Concept',
            title: 'Depth-first: three orders',
            body:
              'All three DFS orders are the same recursion with the visit in a different place. Preorder visits the node before its children (good for copying), inorder between them (sorted for a BST), postorder after them (good for deleting or aggregating).',
            code: {
              lang: 'javascript',
              text:
                'function preorder(node, out = []) {\n  if (!node) return out;\n  out.push(node.value);\n  preorder(node.left, out);\n  preorder(node.right, out);\n  return out;\n}\n\nfunction inorder(node, out = []) {\n  if (!node) return out;\n  inorder(node.left, out);\n  out.push(node.value);\n  inorder(node.right, out);\n  return out;\n}\n\nfunction postorder(node, out = []) {\n  if (!node) return out;\n  postorder(node.left, out);\n  postorder(node.right, out);\n  out.push(node.value);\n  return out;\n}\n\ninorder(tree); // [1, 3, 6, 8, 10, 14]'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '8', label: 'pre: 1st', state: 'active' },
                { value: '3', label: 'pre: 2nd' },
                { value: '1', label: 'pre: 3rd' },
                { value: '6', label: 'pre: 4th' }
              ],
              caption: 'Preorder: 8, 3, 1, 6, 10, 14.'
            }
          },
          {
            kind: 'Concept',
            title: 'Breadth-first: level by level',
            body:
              'BFS uses a queue and processes the tree in rows. It is the right traversal for "shortest number of steps", "level averages" and anything that thinks in layers.\n\nNote the inner loop: it captures the current level size before adding children, so levels do not blur together.',
            code: {
              lang: 'javascript',
              text:
                'function levelOrder(root) {\n  if (!root) return [];\n\n  const levels = [];\n  let queue = [root];\n\n  while (queue.length) {\n    const values = [];\n    const next = [];\n    for (const node of queue) {\n      values.push(node.value);\n      if (node.left) next.push(node.left);\n      if (node.right) next.push(node.right);\n    }\n    levels.push(values);\n    queue = next;\n  }\n  return levels;\n}\n\nlevelOrder(tree); // [[8], [3, 10], [1, 6, 14]]'
            },
            viz: {
              type: 'table',
              head: ['Level', 'Nodes'],
              rows: [
                ['0', '8'],
                ['1', '3, 10'],
                ['2', '1, 6, 14']
              ],
              caption: 'Each row is one level of the tree.'
            }
          },
          {
            kind: 'Practice',
            title: 'Recursion or an explicit stack?',
            body:
              'Recursive DFS is shorter and uses the call stack. An explicit stack avoids stack overflow on very deep trees and gives you control over order.\n\nFor interviews, recursive is usually accepted; mention the iterative option and the O(height) versus O(n) stack cost.',
            code: {
              lang: 'javascript',
              text:
                'function preorderIterative(root) {\n  if (!root) return [];\n  const out = [];\n  const stack = [root];\n\n  while (stack.length) {\n    const node = stack.pop();\n    out.push(node.value);\n    if (node.right) stack.push(node.right); // right first\n    if (node.left) stack.push(node.left);\n  }\n  return out;\n}'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Push right before left so the left child is popped first. Order on the stack is reversed.'
            }
          }
        ]
      },
      {
        id: 'trees/bst',
        title: 'Binary search trees',
        summary: 'Left is smaller, right is larger — search, insert, and the reason balance matters.',
        minutes: 9,
        ref: {
          complexity: [
            ['Search (balanced)', 'O(log n)'],
            ['Search (degenerate)', 'O(n)'],
            ['Insert', 'O(log n) avg'],
            ['Inorder', 'O(n), sorted']
          ],
          note: 'A BST is only fast while it is balanced. Sorted insertions make it a linked list.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The ordering rule',
            body:
              'For every node: everything in the left subtree is smaller, everything in the right subtree is larger. That rule makes search a sequence of binary decisions — the tree is doing binary search for you.',
            viz: {
              type: 'graph',
              width: 420,
              height: 210,
              nodes: [
                { id: 'a', label: '8', x: 210, y: 30 },
                { id: 'b', label: '3', x: 120, y: 100, state: 'active' },
                { id: 'c', label: '10', x: 300, y: 100 },
                { id: 'd', label: '1', x: 70, y: 175 },
                { id: 'e', label: '6', x: 170, y: 175, state: 'active' },
                { id: 'f', label: '14', x: 350, y: 175 }
              ],
              edges: [
                ['a', 'b'],
                ['a', 'c'],
                ['b', 'd'],
                ['b', 'e'],
                ['c', 'f']
              ],
              caption: 'Searching for 6: 6 < 8 go left, 6 > 3 go right. Found.'
            }
          },
          {
            kind: 'Concept',
            title: 'Search and insert',
            body:
              'Both walk down the tree comparing values. Search stops at a match or at <code>null</code>. Insert attaches a new node where the search would have fallen off.\n\nDuplicates: pick a policy (ignore, count, or always go right) and document it.',
            code: {
              lang: 'javascript',
              text:
                'class BST {\n  constructor() {\n    this.root = null;\n  }\n\n  insert(value) {\n    const node = new TreeNode(value);\n    if (!this.root) {\n      this.root = node;\n      return this;\n    }\n\n    let curr = this.root;\n    while (true) {\n      if (value === curr.value) return this;\n      if (value < curr.value) {\n        if (!curr.left) { curr.left = node; return this; }\n        curr = curr.left;\n      } else {\n        if (!curr.right) { curr.right = node; return this; }\n        curr = curr.right;\n      }\n    }\n  }\n\n  has(value) {\n    let curr = this.root;\n    while (curr) {\n      if (value === curr.value) return true;\n      curr = value < curr.value ? curr.left : curr.right;\n    }\n    return false;\n  }\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Inorder gives sorted output',
            body:
              'Because of the ordering rule, an inorder traversal visits values in ascending order. That makes "is this a valid BST" and "kth smallest" nearly free.\n\nTo validate, track the previous value and make sure the current one is always larger.',
            code: {
              lang: 'javascript',
              text:
                'function kthSmallest(root, k) {\n  const stack = [];\n  let node = root;\n\n  while (node || stack.length) {\n    while (node) {\n      stack.push(node);\n      node = node.left;\n    }\n    node = stack.pop();\n    if (--k === 0) return node.value;\n    node = node.right;\n  }\n  return null;\n}'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '1', label: '1st' },
                { value: '3', label: '2nd' },
                { value: '6', label: '3rd' },
                { value: '8', label: '4th' },
                { value: '10', label: '5th' },
                { value: '14', label: '6th' }
              ],
              caption: 'Inorder: sorted, always.'
            }
          },
          {
            kind: 'Concept',
            title: 'Deleting is the hard case',
            body:
              'No children: remove it. One child: replace it with that child. Two children: replace its value with the smallest value in the right subtree (the inorder successor), then delete that successor.\n\nThat is why the successor helper matters — it is the node that keeps the ordering valid.',
            code: {
              lang: 'javascript',
              text:
                'function deleteNode(root, value) {\n  if (!root) return null;\n\n  if (value < root.value) {\n    root.left = deleteNode(root.left, value);\n  } else if (value > root.value) {\n    root.right = deleteNode(root.right, value);\n  } else {\n    if (!root.left) return root.right;\n    if (!root.right) return root.left;\n\n    let successor = root.right;\n    while (successor.left) successor = successor.left;\n    root.value = successor.value;\n    root.right = deleteNode(root.right, successor.value);\n  }\n  return root;\n}'
            }
          },
          {
            kind: 'Practice',
            title: 'The balance problem',
            body:
              'Insert 1, 2, 3, 4, 5 in order and every node goes right. The tree becomes a linked list with O(n) search — the exact performance you were trying to beat.\n\nSelf-balancing trees (AVL, red-black) rotate to keep height O(log n). You will not implement one today, but you should know that JavaScript has no built-in tree or heap, and that sorted insertion into a plain BST is a worst case.',
            viz: {
              type: 'table',
              head: ['Tree shape', 'Height', 'Search'],
              rows: [
                ['Balanced', 'O(log n)', 'O(log n)'],
                ['Degenerate (sorted inserts)', 'O(n)', 'O(n)'],
                ['Random inserts', '~O(log n)', 'O(log n) avg']
              ],
              caption: 'Shape decides the complexity.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'heaps',
    track: 'DSA',
    num: '23',
    title: 'Heaps & Priority Queues',
    tier: 'Intermediate',
    blurb: 'The minimum, always ready in O(1) — and why top-k problems do not need a full sort.',
    lessons: [
      {
        id: 'heaps/binary-heap',
        title: 'The binary heap',
        summary: 'A complete tree stored in an array, with two index formulas and two sift operations.',
        minutes: 10,
        ref: {
          complexity: [
            ['peek', 'O(1)'],
            ['push', 'O(log n)'],
            ['pop', 'O(log n)'],
            ['build heap', 'O(n)']
          ],
          note: 'A heap is not sorted. It only guarantees the root is the extreme value.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'A tree in an array',
            body:
              'A binary heap is a complete tree: every level is full except possibly the last, which fills left to right. That shape lets you store it in a plain array with no pointers.\n\nFor index <code>i</code>: parent is <code>(i - 1) &gt;&gt; 1</code>, left child is <code>2i + 1</code>, right child is <code>2i + 2</code>.',
            viz: {
              type: 'graph',
              width: 420,
              height: 210,
              nodes: [
                { id: 'a', label: '1', x: 210, y: 30, state: 'active' },
                { id: 'b', label: '3', x: 120, y: 100 },
                { id: 'c', label: '2', x: 300, y: 100 },
                { id: 'd', label: '7', x: 70, y: 175 },
                { id: 'e', label: '4', x: 170, y: 175 },
                { id: 'f', label: '9', x: 300, y: 175 }
              ],
              edges: [
                ['a', 'b'],
                ['a', 'c'],
                ['b', 'd'],
                ['b', 'e'],
                ['c', 'f']
              ],
              caption: 'Min-heap: every parent is smaller than its children. The array is [1,3,2,7,4,9].'
            }
          },
          {
            kind: 'Concept',
            title: 'Sift up and sift down',
            body:
              'Push appends at the end, then swaps upward while the new value is smaller than its parent. Pop removes the root, moves the last item to the root, then swaps downward with the smaller child until the order is restored.\n\nEach operation touches at most one path, so it is O(log n).',
            code: {
              lang: 'javascript',
              text:
                'class MinHeap {\n  #a = [];\n\n  get size() { return this.#a.length; }\n  peek() { return this.#a[0]; }\n\n  push(value) {\n    this.#a.push(value);\n    let i = this.#a.length - 1;\n    while (i > 0) {\n      const parent = (i - 1) >> 1;\n      if (this.#a[parent] <= this.#a[i]) break;\n      [this.#a[parent], this.#a[i]] = [this.#a[i], this.#a[parent]];\n      i = parent;\n    }\n  }\n\n  pop() {\n    const a = this.#a;\n    if (!a.length) return undefined;\n    const top = a[0];\n    const last = a.pop();\n    if (a.length) {\n      a[0] = last;\n      let i = 0;\n      while (true) {\n        const l = 2 * i + 1;\n        const r = l + 1;\n        let small = i;\n        if (l < a.length && a[l] < a[small]) small = l;\n        if (r < a.length && a[r] < a[small]) small = r;\n        if (small === i) break;\n        [a[i], a[small]] = [a[small], a[i]];\n        i = small;\n      }\n    }\n    return top;\n  }\n}'
            },
            viz: {
              type: 'stack',
              items: [
                { value: '1', state: 'active' },
                { value: '3', state: 'done' },
                { value: '2', state: 'done' },
                { value: '7', state: 'done' }
              ],
              caption: 'Only the root is guaranteed. The rest is a partial order.'
            }
          },
          {
            kind: 'Concept',
            title: 'Building a heap in O(n)',
            body:
              'You can push n items — O(n log n) — or heapify an existing array by sifting down from the last parent to the root. Most nodes are near the bottom, so the total work is O(n).\n\nThis is the trick behind heap sort and "k closest points" style problems.',
            code: {
              lang: 'javascript',
              text:
                'function heapify(arr) {\n  const a = [...arr];\n  for (let i = (a.length >> 1) - 1; i >= 0; i--) {\n    siftDown(a, i);\n  }\n  return a;\n}\n\nfunction siftDown(a, i) {\n  while (true) {\n    const l = 2 * i + 1;\n    const r = l + 1;\n    let small = i;\n    if (l < a.length && a[l] < a[small]) small = l;\n    if (r < a.length && a[r] < a[small]) small = r;\n    if (small === i) return;\n    [a[i], a[small]] = [a[small], a[i]];\n    i = small;\n  }\n}\n\nheapify([9, 4, 7, 1, 3, 2]); // [1, 3, 2, 9, 4, 7]'
            },
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'Heapify does not fully sort. It only enforces the heap property.'
            }
          },
          {
            kind: 'Practice',
            title: 'Min-heap or max-heap?',
            body:
              'A min-heap gives you the smallest instantly. For the largest, either write a max-heap (flip the comparisons) or store negated values in a min-heap — a common, slightly hacky shortcut.\n\nJavaScript has no built-in priority queue, so in an interview you either implement one or say you would use a library.',
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Sorting to get the minimum is O(n log n). A heap gives it in O(1) peek and O(log n) pop. Know which one the question is asking for.'
            }
          }
        ]
      },
      {
        id: 'heaps/top-k',
        title: 'Priority queue patterns',
        summary: 'Top-k, kth largest, merging sorted streams and the priority queue inside Dijkstra.',
        minutes: 9,
        ref: {
          complexity: [
            ['kth largest', 'O(n log k)'],
            ['Full sort', 'O(n log n)'],
            ['Merge k lists', 'O(N log k)'],
            ['Dijkstra', 'O((V+E) log V)']
          ],
          note: 'For top-k, keep a heap of size k — not a heap of size n.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Keep only k candidates',
            body:
              'To find the k largest values, maintain a <strong>min</strong>-heap of size k. Push each value; when the heap exceeds k, pop the smallest. The heap always holds the k largest seen so far, and its root is the weakest of them.\n\nTime is O(n log k), which beats sorting when k is small.',
            code: {
              lang: 'javascript',
              text:
                'function kLargest(nums, k) {\n  const heap = new MinHeap();\n\n  for (const n of nums) {\n    heap.push(n);\n    if (heap.size > k) heap.pop();\n  }\n\n  const out = [];\n  while (heap.size) out.push(heap.pop());\n  return out.reverse();\n}\n\nkLargest([5, 1, 9, 3, 7], 2); // [9, 7]'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '5', label: 'heap' },
                { value: '7', label: 'heap' },
                { value: '9', label: 'heap', state: 'active' },
                { value: '1', label: 'popped', state: 'muted' },
                { value: '3', label: 'popped', state: 'muted' }
              ],
              caption: 'The heap never holds more than k items.'
            }
          },
          {
            kind: 'Concept',
            title: 'Merge k sorted lists',
            body:
              'Put the head of each list into a min-heap keyed by value. Pop the smallest, append it, and push its successor. Each of the N nodes goes through the heap once, and the heap holds at most k items.\n\nTotal: O(N log k), far better than merging pairwise in a chain.',
            code: {
              lang: 'javascript',
              text:
                'function mergeKSorted(lists) {\n  const heap = new MinHeap();\n  for (const list of lists) {\n    if (list) heap.push(list); // nodes compare by value\n  }\n\n  const dummy = new ListNode(0);\n  let tail = dummy;\n\n  while (heap.size) {\n    const node = heap.pop();\n    tail.next = node;\n    tail = node;\n    if (node.next) heap.push(node.next);\n  }\n\n  return dummy.next;\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'The priority queue inside Dijkstra',
            body:
              'Shortest paths with weights need to always expand the closest unvisited node. A min-heap keyed by distance does exactly that. Each relaxation may push a new entry, so the heap can hold duplicates — skip stale entries when they pop.\n\nWe will write it in the graphs module. The heap is the engine.',
            code: {
              lang: 'javascript',
              text:
                '// the shape of every Dijkstra loop\nwhile (heap.size) {\n  const { node, dist } = heap.pop();\n  if (dist > best[node]) continue; // stale entry\n\n  for (const [next, weight] of graph[node]) {\n    const candidate = dist + weight;\n    if (candidate < best[next]) {\n      best[next] = candidate;\n      heap.push({ node: next, dist: candidate });\n    }\n  }\n}'
            },
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'A heap does not support decrease-key here, so we push a new entry and ignore the old one. That is the standard JavaScript approach.'
            }
          },
          {
            kind: 'Practice',
            title: 'Choosing the structure',
            body:
              'Ask what you need to know at each step. The smallest so far? A heap. Whether something exists? A Set. The count of each? A Map. The order of everything? Sorting.\n\nFor top-k, remember the inversion: k largest needs a min-heap, k smallest needs a max-heap.',
            viz: {
              type: 'table',
              head: ['Task', 'Structure', 'Time'],
              rows: [
                ['k largest', 'min-heap of size k', 'O(n log k)'],
                ['k smallest', 'max-heap of size k', 'O(n log k)'],
                ['Running median', 'two heaps', 'O(log n) per item'],
                ['Always-smallest next', 'min-heap', 'O(log n)'],
                ['Everything sorted', 'sort', 'O(n log n)']
              ],
              caption: 'Pick the smallest structure that answers the question.'
            }
          }
        ]
      }
    ]
  }
);
