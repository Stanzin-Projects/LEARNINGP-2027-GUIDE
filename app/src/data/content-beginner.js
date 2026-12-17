/* Beginner track — JavaScript foundations, Big-O, arrays, searching, sorting. */
window.COURSE = window.COURSE || { modules: [] };

COURSE.modules.push(
  {
    id: 'start',
    track: 'JavaScript',
    num: '00',
    title: 'Start Here',
    tier: 'Beginner',
    blurb: 'How JavaScript actually runs, and the two things — values and references — that trip up every beginner.',
    lessons: [
      {
        id: 'start/how-js-runs',
        title: 'How JavaScript runs',
        summary: 'The call stack, the heap, and why the machine underneath decides what your algorithm can do.',
        minutes: 7,
        ref: {
          complexity: [
            ['Function call', 'O(1)'],
            ['Array index', 'O(1)'],
            ['Recursion depth', 'limited']
          ],
          note: 'Every algorithm you write runs on this stack. Understanding it makes recursion and performance click.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'One thing at a time',
            body:
              'JavaScript runs your code on a single thread. There is one <strong>call stack</strong>, and only the function on top of it is executing. When a function calls another, the new frame is pushed on; when it returns, the frame is popped off.\n\nThat is the whole mental model. It explains why a long loop freezes the page, why <code>setTimeout</code> cannot interrupt running code, and why recursion has a depth limit.',
            viz: {
              type: 'stack',
              items: [
                { value: 'main()', state: 'done' },
                { value: 'render()', state: 'done' },
                { value: 'sort(items)', state: 'active' }
              ],
              caption: 'The stack: the top frame is the only one running.'
            }
          },
          {
            kind: 'Concept',
            title: 'The call stack in action',
            body:
              'Read this from the inside out. <code>double(3)</code> is called by <code>quadruple(3)</code>, which was called by the top level. Each call gets its own frame holding its parameters and local variables.',
            code: {
              lang: 'javascript',
              text:
                'function double(n) {\n  return n * 2;\n}\n\nfunction quadruple(n) {\n  return double(double(n));\n}\n\nquadruple(3); // 12'
            },
            viz: {
              type: 'stack',
              items: [
                { value: '(top level)', state: 'done' },
                { value: 'quadruple(3)', state: 'done' },
                { value: 'double(6)', state: 'done' },
                { value: 'double(3) → 6', state: 'active' }
              ],
              caption: 'Frames are pushed as calls go deeper, popped as they return.'
            }
          },
          {
            kind: 'Concept',
            title: 'Two kinds of memory',
            body:
              'Numbers, strings, booleans and <code>null</code> are <strong>primitives</strong>: small, immutable values. Objects, arrays and functions live in the <strong>heap</strong>, and your variable only holds a reference to them.\n\nThat split is the reason two variables can point at the same array — and why changing it through one name changes it for both.',
            viz: {
              type: 'cells',
              items: [
                { value: '7', label: 'let age = 7' },
                { value: '→', label: 'reference', state: 'muted' },
                { value: '[1, 2, 3]', label: 'const nums', state: 'active' }
              ],
              caption: 'A primitive is the value. An array is a pointer to a value in the heap.'
            }
          },
          {
            kind: 'Practice',
            title: 'Why this matters for algorithms',
            body:
              'When you write a loop, you are using constant stack space. When you write recursion, every call adds a frame, and JavaScript will throw <code>RangeError: Maximum call stack size exceeded</code> once you go too deep — usually somewhere around ten thousand frames.\n\nSo the recursive <code>factorial(100000)</code> is not just slow; it cannot run at all. Later, when we cover recursion and dynamic programming, we will convert deep recursion into loops when depth is the risk.',
            callout: {
              kind: 'tip',
              label: 'Rule of thumb',
              text: 'If the depth of your recursion can grow with the input, prefer an explicit loop or a manual stack.'
            }
          }
        ]
      },
      {
        id: 'start/values-and-copies',
        title: 'Values, types and copying',
        summary: 'Copy by value, copy by reference, and the equality checks that quietly return false.',
        minutes: 8,
        ref: {
          complexity: [
            ['Shallow copy', 'O(n)'],
            ['Deep copy', 'O(size)'],
            ['=== on objects', 'O(1)']
          ],
          note: 'Most "my array changed by itself" bugs are shared references, not JavaScript being weird.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Primitives copy the value',
            body:
              'Assigning a primitive copies it. Changing <code>b</code> afterwards leaves <code>a</code> untouched, because each variable owns its own little value.',
            code: {
              lang: 'javascript',
              text: 'let a = 10;\nlet b = a;   // b gets its own 10\nb = 99;\n\nconsole.log(a); // 10\nconsole.log(b); // 99'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '10', label: 'a', state: 'active' },
                { value: '99', label: 'b' }
              ],
              caption: 'Two independent slots.'
            }
          },
          {
            kind: 'Concept',
            title: 'Objects copy the reference',
            body:
              'Arrays and objects are not copied by <code>=</code>. The variable receives the same address. Mutating through either name is visible through both — this is the number one source of surprise for beginners.',
            code: {
              lang: 'javascript',
              text:
                'const original = [1, 2, 3];\nconst alias = original;   // same array\n\nalias.push(4);\n\nconsole.log(original); // [1, 2, 3, 4]\nconsole.log(original === alias); // true'
            },
            viz: {
              type: 'cells',
              items: [
                { value: 'original', label: 'name', state: 'muted' },
                { value: '[1,2,3,4]', label: 'one array in the heap', state: 'active' },
                { value: 'alias', label: 'name', state: 'muted' }
              ],
              caption: 'Two names, one array.'
            }
          },
          {
            kind: 'Gotcha',
            title: 'Equality is identity for objects',
            body:
              '<code>===</code> compares primitives by value, but objects by <strong>reference</strong>. Two arrays with identical contents are different objects. And <code>NaN</code> is not equal to itself, which is why <code>Number.isNaN</code> exists.',
            code: {
              lang: 'javascript',
              text:
                '[1, 2] === [1, 2];        // false (different objects)\n[] === [];                // false\nNaN === NaN;              // false\nObject.is(NaN, NaN);      // true\n0 === -0;                 // true\nObject.is(0, -0);         // false'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Never compare arrays or objects with === to check their contents. Compare their lengths and elements, or serialize them.'
            }
          },
          {
            kind: 'Concept',
            title: 'Shallow copy vs deep copy',
            body:
              'The spread operator and <code>slice()</code> make a <strong>shallow</strong> copy: the top level is new, but nested objects are still shared. For a true deep copy, use <code>structuredClone</code> (available in modern browsers and Node 17+).',
            code: {
              lang: 'javascript',
              text:
                'const grid = [[1, 2], [3, 4]];\nconst shallow = [...grid];\nshallow[0].push(99);\nconsole.log(grid[0]); // [1, 2, 99]  — shared row!\n\nconst deep = structuredClone(grid);\ndeep[0].push(7);\nconsole.log(grid[0]); // [1, 2, 99]  — untouched'
            }
          },
          {
            kind: 'Practice',
            title: 'Mutate or return new?',
            body:
              'In algorithms you will constantly choose between changing an array in place and building a new one. In place saves memory and is expected in many interview questions (<code>reverse</code>, <code>sort</code>, partitioning). Returning new is easier to reason about and safer for callers.\n\nPick deliberately, then say which one you chose. "It sorts in place, O(1) extra space" is a sentence an interviewer wants to hear.',
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'A const binding cannot be reassigned, but the array it points to can still be mutated. const is about the name, not the contents.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'big-o',
    track: 'DSA',
    num: '14',
    title: 'Big-O Notation',
    tier: 'Beginner',
    blurb: 'Count steps instead of seconds, then read the growth of your own code at a glance.',
    lessons: [
      {
        id: 'big-o/count-steps',
        title: 'Count steps, not seconds',
        summary: 'Why we measure growth instead of time, and what O(1), O(log n), O(n) and O(n²) actually say.',
        minutes: 9,
        ref: {
          complexity: [
            ['O(1)', 'constant'],
            ['O(log n)', 'halving'],
            ['O(n)', 'one pass'],
            ['O(n²)', 'nested loop']
          ],
          note: 'Big-O describes the shape of growth, not a stopwatch reading.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Count steps, not seconds',
            body:
              'How fast is an algorithm? Seconds depend on the machine, the browser, the other tabs. So instead we count <strong>steps</strong>, and ask how that count depends on the size of the input, <em>n</em>.\n\nHere are four kinds of algorithm working on 2 items. Each block is one step of work. They look much the same.',
            viz: {
              type: 'bars',
              items: [
                { label: 'O(1)', value: 1, state: 'active' },
                { label: 'O(log n)', value: 1 },
                { label: 'O(n)', value: 2 },
                { label: 'O(n²)', value: 4 }
              ],
              caption: 'Steps for n = 2 items.'
            },
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'On small inputs almost anything is fast. The differences appear when n grows.'
            }
          },
          {
            kind: 'Concept',
            title: 'Double the input',
            body:
              'Give them 4 items instead of 2. The constant one has not changed. The logarithmic one gained a single block. The linear one doubled. The quadratic one is four times the size.\n\nThat reaction to growth is exactly what Big-O describes.',
            viz: {
              type: 'bars',
              items: [
                { label: 'O(1)', value: 1 },
                { label: 'O(log n)', value: 2 },
                { label: 'O(n)', value: 4 },
                { label: 'O(n²)', value: 16, state: 'active' }
              ],
              caption: 'Steps for n = 4 items.'
            }
          },
          {
            kind: 'Concept',
            title: 'Double it again',
            body:
              '8 items. The same thing happens again, each growing in its own way: not at all, by one, by double, by four times. Big-O names the <strong>shape of the growth</strong> and ignores the details. <code>2n</code> steps and <code>n + 5</code> steps are both just O(n).',
            viz: {
              type: 'bars',
              items: [
                { label: 'O(1)', value: 1 },
                { label: 'O(log n)', value: 3 },
                { label: 'O(n)', value: 8 },
                { label: 'O(n²)', value: 64, state: 'active' }
              ],
              caption: 'Steps for n = 8 items. Quadratic is already 8× the linear one.'
            },
            callout: {
              kind: 'tip',
              label: 'Read it as',
              text: '“O(n)” means “the work grows in step with n”.'
            }
          },
          {
            kind: 'Concept',
            title: 'O(1): constant',
            body:
              'The work does not depend on n at all. Reading an array cell by its index, pushing onto a stack, looking up a key in a Map: one step, for 8 items or 8 million.\n\nThis is as good as it gets, and it is why hash maps are so valuable.',
            code: {
              lang: 'javascript',
              text:
                'function first(items) {\n  return items[0]; // O(1), no matter the length\n}\n\nconst counts = new Map();\ncounts.set("a", 1);   // O(1) average\ncounts.get("a");      // O(1) average'
            }
          },
          {
            kind: 'Concept',
            title: 'O(log n): logarithmic',
            body:
              'Each step throws away half of what is left, as binary search does. Doubling the input adds just <strong>one</strong> more step.\n\nA thousand items take about 10 steps. A million take about 20. A billion take about 30. That is why binary search is worth the requirement that the data is sorted.',
            code: {
              lang: 'javascript',
              text:
                '// halving until one item remains\nlet n = 1_000_000;\nlet steps = 0;\n\nwhile (n > 1) {\n  n = Math.floor(n / 2);\n  steps++;\n}\n\nconsole.log(steps); // 19'
            }
          },
          {
            kind: 'Concept',
            title: 'O(n): linear',
            body:
              'Every item is looked at once: adding up a list, finding a maximum, or searching an unsorted array. Twice the input, twice the work.\n\nOften this is the best possible, because you cannot skip items you have never seen.',
            code: {
              lang: 'javascript',
              text:
                'function total(items) {\n  let sum = 0;\n  for (const item of items) {\n    sum += item; // runs n times\n  }\n  return sum;\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'O(n²): quadratic (and beyond)',
            body:
              'Every item is compared with every other: a loop inside a loop. Twice the input, <strong>four times</strong> the work.\n\nFine for 8 items. For a million it is a trillion steps, and it is usually the first thing worth fixing. Worse shapes exist too: O(2ⁿ) for naive subset enumeration, O(n!) for naive permutation generation.',
            code: {
              lang: 'javascript',
              text:
                'function hasDuplicatePairs(items) {\n  for (let i = 0; i < items.length; i++) {\n    for (let j = i + 1; j < items.length; j++) {\n      if (items[i] === items[j]) return true;\n    }\n  }\n  return false;\n}\n// n(n-1)/2 comparisons → O(n²)'
            },
            viz: {
              type: 'grid',
              rows: [
                ['1·1', '1·2', '1·3', '1·4'],
                ['2·1', '2·2', '2·3', '2·4'],
                ['3·1', '3·2', '3·3', '3·4'],
                ['4·1', '4·2', '4·3', '4·4']
              ],
              caption: 'A loop inside a loop touches n × n cells.'
            },
            callout: {
              kind: 'tip',
              label: 'Rule of thumb',
              text: 'Much of this course is turning an O(n²) idea into O(n) or O(n log n).'
            }
          }
        ]
      },
      {
        id: 'big-o/reading-big-o',
        title: 'Reading Big-O like a developer',
        summary: 'Drop constants, know which case you are quoting, and count the space you are using too.',
        minutes: 8,
        ref: {
          complexity: [
            ['Drop constants', 'O(2n) → O(n)'],
            ['Drop lower terms', 'O(n² + n) → O(n²)'],
            ['Space', 'extra memory used']
          ],
          note: 'Say which input you mean. "O(n) where n is the length of the longer string" removes all ambiguity.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Drop the constants',
            body:
              'Constant factors matter in real life, but Big-O ignores them. Two passes over an array is O(n), not O(2n). A function that always does 100 operations is O(1).',
            code: {
              lang: 'javascript',
              text:
                'function twice(items) {\n  for (const x of items) console.log(x);\n  for (const x of items) console.log(x);\n}\n// 2n steps → O(n)'
            }
          },
          {
            kind: 'Concept',
            title: 'Keep only the dominant term',
            body:
              'As n grows, the biggest term wins. <code>n² + n + 1000</code> is O(n²). <code>n log n + n</code> is O(n log n).\n\nThat is not a licence to be sloppy about constants forever — a 1000-step constant matters when n is 10 — but it is the right summary of how the algorithm scales.',
            viz: {
              type: 'table',
              head: ['Expression', 'Big-O', 'Why'],
              rows: [
                ['3n + 7', 'O(n)', 'linear dominates'],
                ['n² + 5n + 9', 'O(n²)', 'quadratic dominates'],
                ['2ⁿ + n³', 'O(2ⁿ)', 'exponential dominates'],
                ['500', 'O(1)', 'no n at all']
              ],
              caption: 'Simplify until one term is left.'
            }
          },
          {
            kind: 'Concept',
            title: 'Best, worst and average',
            body:
              'Linear search finds its target on the first try in the best case (O(1)) and never in the worst case (O(n)). When people say "binary search is O(log n)" they mean the worst case.\n\nQuote the case you mean. Interviewers notice when you say "worst case, O(n)" instead of just "O(n)".',
            code: {
              lang: 'javascript',
              text:
                'function indexOf(items, target) {\n  for (let i = 0; i < items.length; i++) {\n    if (items[i] === target) return i; // best case: i = 0\n  }\n  return -1;                          // worst case: n steps\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Space complexity counts too',
            body:
              'Time is half the story. Space complexity asks how much <strong>extra</strong> memory your algorithm allocates as n grows. In-place means O(1) extra; building a copy means O(n).\n\nRecursion has hidden space cost: every frame sits on the stack, so a recursion of depth n uses O(n) space even if it allocates nothing explicitly.',
            code: {
              lang: 'javascript',
              text:
                '// O(1) extra space: reverse in place\nfunction reverseInPlace(a) {\n  for (let i = 0, j = a.length - 1; i < j; i++, j--) {\n    [a[i], a[j]] = [a[j], a[i]];\n  }\n  return a;\n}\n\n// O(n) extra space: a new array\nconst copy = [...a].reverse();'
            }
          },
          {
            kind: 'Concept',
            title: 'Amortized cost',
            body:
              'A single <code>push</code> is usually O(1), but occasionally the array has to grow and copy everything — O(n). Spread over many pushes, the average is still constant. We call that <strong>amortized O(1)</strong>.\n\nSo appending n items is O(n) total, even though one of those appends was expensive. This is why <code>push</code> is preferred over <code>unshift</code>, which is O(n) every single time.',
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'Amortized is not the same as average over random inputs. It is a guarantee over a sequence of operations.'
            }
          },
          {
            kind: 'Practice',
            title: 'A 30-second checklist',
            body:
              'When you look at unfamiliar code, ask:\n\n- How many times does each loop run, in terms of n?\n- Are the loops nested or sequential? Nested multiplies, sequential adds.\n- Does the work halve each step? That is a log.\n- Am I allocating arrays, maps or strings inside a loop? That can turn O(n) into O(n²).\n- How deep can the recursion go?',
            callout: {
              kind: 'tip',
              label: 'Habit',
              text: 'Write the complexity next to every function you write for a week. It becomes automatic.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'arrays',
    track: 'DSA',
    num: '15',
    title: 'Arrays & Strings',
    tier: 'Beginner',
    blurb: 'The workhorse of JavaScript: indexing, iteration, two pointers, and counting characters without a loop inside a loop.',
    lessons: [
      {
        id: 'arrays/numbered-boxes',
        title: 'Arrays are numbered boxes',
        summary: 'O(1) indexing, cheap push and pop, expensive shift and unshift — and why that asymmetry exists.',
        minutes: 7,
        ref: {
          complexity: [
            ['a[i]', 'O(1)'],
            ['push / pop', 'O(1) amortized'],
            ['shift / unshift', 'O(n)'],
            ['includes / indexOf', 'O(n)']
          ],
          note: 'Appending is cheap. Prepending moves everything.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Indexes are addresses',
            body:
              'A JavaScript array is an ordered list. <code>nums[2]</code> does not walk past the first two items — the engine computes where index 2 lives and jumps there. That is why random access is O(1).',
            code: {
              lang: 'javascript',
              text:
                'const nums = [4, 8, 15, 16, 23, 42];\n\nnums[0];            // 4\nnums[nums.length - 1]; // 42  (last item)\nnums.at(-1);        // 42  (modern, allows negatives)\nnums[99];           // undefined, not an error'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '4', label: '0' },
                { value: '8', label: '1' },
                { value: '15', label: '2', state: 'active' },
                { value: '16', label: '3' },
                { value: '23', label: '4' },
                { value: '42', label: '5' }
              ],
              caption: 'Index 2 is reached in one step.'
            }
          },
          {
            kind: 'Concept',
            title: 'The end is cheap, the front is not',
            body:
              '<code>push</code> and <code>pop</code> touch the end, so they are O(1) amortized. <code>shift</code> and <code>unshift</code> touch the front, so every remaining element has to move one slot: O(n).\n\nIf you find yourself calling <code>shift</code> in a loop, you have written an accidental O(n²).',
            code: {
              lang: 'javascript',
              text:
                'const a = [1, 2, 3];\na.push(4);     // [1, 2, 3, 4]      O(1)\na.pop();       // 4, a = [1, 2, 3]  O(1)\na.unshift(0);  // [0, 1, 2, 3]      O(n)\na.shift();     // 0, a = [1, 2, 3]  O(n)'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '1', label: '0', state: 'muted' },
                { value: '2', label: '1', state: 'muted' },
                { value: '3', label: '2', state: 'muted' },
                { value: '→', label: 'push', state: 'active' },
                { value: '4', label: 'new last', state: 'active' }
              ],
              caption: 'Adding at the end leaves the rest alone.'
            }
          },
          {
            kind: 'Gotcha',
            title: 'Deleting does not shrink',
            body:
              '<code>delete a[1]</code> leaves a hole (an empty slot) and keeps the length. Use <code>splice</code> to remove properly — but remember that <code>splice</code> is O(n), because everything after the hole shifts left.',
            code: {
              lang: 'javascript',
              text:
                'const a = ["a", "b", "c"];\ndelete a[1];\nconsole.log(a);        // ["a", empty, "c"]\nconsole.log(a.length); // 3\n\nconst b = ["a", "b", "c"];\nb.splice(1, 1);        // removes "b"\nconsole.log(b);        // ["a", "c"]'
            }
          },
          {
            kind: 'Practice',
            title: 'Searching is a scan',
            body:
              '<code>includes</code>, <code>indexOf</code> and <code>find</code> all walk from the start until they hit a match, so they are O(n) in the worst case. That is fine once. Called inside a loop, it becomes O(n²) — the exact pattern a Set or Map fixes.',
            code: {
              lang: 'javascript',
              text:
                'const names = ["ada", "alan", "grace"];\nnames.includes("alan");   // true, 2 checks\nnames.indexOf("grace");   // 2\nnames.find((n) => n.length === 5); // "grace"\n\n// O(n²): a scan inside a scan\nfor (const a of names) {\n  if (names.includes(a.toUpperCase())) { /* ... */ }\n}'
            },
            callout: {
              kind: 'tip',
              label: 'Fix',
              text: 'Build a Set once — O(n) — then each membership test is O(1).'
            }
          }
        ]
      },
      {
        id: 'arrays/iterating-with-intent',
        title: 'Iterating with intent',
        summary: 'for, for...of, forEach, map, filter and reduce — what each one is for, and when to stop using it.',
        minutes: 8,
        ref: {
          complexity: [
            ['for / for...of', 'O(n)'],
            ['map / filter', 'O(n)'],
            ['reduce', 'O(n)'],
            ['chained map+filter', 'O(n), two passes']
          ],
          note: 'Choose the loop that says what you mean. Readability is part of correctness.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Three loops, three jobs',
            body:
              '<code>for</code> gives you the index and lets you break. <code>for...of</code> gives you values and is the clearest read. <code>forEach</code> is for side effects and cannot be stopped early — no <code>break</code>, no <code>return</code> that exits the loop.\n\nIf you need to stop when you find something, use a real loop.',
            code: {
              lang: 'javascript',
              text:
                'const nums = [3, 1, 4, 1, 5];\n\nfor (let i = 0; i < nums.length; i++) {\n  if (nums[i] === 4) break; // index available\n}\n\nfor (const n of nums) {\n  if (n === 4) break;       // cleanest read\n}\n\nnums.forEach((n) => {\n  // return here only skips one item\n});'
            }
          },
          {
            kind: 'Concept',
            title: 'Transform, keep, or collapse',
            body:
              '<code>map</code> transforms one-to-one, <code>filter</code> keeps a subset, <code>reduce</code> collapses to a single value. They return new arrays instead of mutating, which makes them safe to chain.\n\nAll three are O(n). Chaining two of them is two passes — still O(n), just with a bigger constant.',
            code: {
              lang: 'javascript',
              text:
                'const nums = [1, 2, 3, 4, 5, 6];\n\nconst doubled = nums.map((n) => n * 2);\n// [2, 4, 6, 8, 10, 12]\n\nconst evens = nums.filter((n) => n % 2 === 0);\n// [2, 4, 6]\n\nconst sum = nums.reduce((acc, n) => acc + n, 0);\n// 21'
            }
          },
          {
            kind: 'Concept',
            title: 'reduce is a Swiss army knife',
            body:
              'Anything that walks a list and produces one thing is a reduce: sum, max, frequency table, grouping. The second argument is the starting value — always pass it, or an empty array will throw.',
            code: {
              lang: 'javascript',
              text:
                'const words = ["apple", "avocado", "banana"];\n\nconst byLetter = words.reduce((groups, word) => {\n  const key = word[0];\n  (groups[key] ||= []).push(word);\n  return groups;\n}, {});\n\nconsole.log(byLetter);\n// { a: ["apple", "avocado"], b: ["banana"] }'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'reduce without an initial value uses the first element as the accumulator. On an empty array that throws.'
            }
          },
          {
            kind: 'Practice',
            title: 'Do not mutate while iterating',
            body:
              'Removing items inside a <code>forEach</code> or a <code>for...of</code> over the same array skips elements, because the indexes shift under you. Filter into a new array, or loop backwards when deleting in place.',
            code: {
              lang: 'javascript',
              text:
                'const nums = [1, 2, 3, 4];\n\n// Bug: skips 3\nnums.forEach((n, i) => {\n  if (n % 2 === 0) nums.splice(i, 1);\n});\n// [1, 3]\n\n// Fix: build a new array\nconst odds = nums.filter((n) => n % 2 !== 0);\n\n// Or loop backwards when mutating\nfor (let i = nums.length - 1; i >= 0; i--) {\n  if (nums[i] % 2 === 0) nums.splice(i, 1);\n}'
            }
          }
        ]
      },
      {
        id: 'arrays/two-pointers',
        title: 'Two pointers',
        summary: 'One of the highest-value patterns in interviews: two indexes moving toward each other, or together as a window.',
        minutes: 9,
        ref: {
          complexity: [
            ['Palindrome check', 'O(n) time, O(1) space'],
            ['Pair sum (sorted)', 'O(n)'],
            ['Reverse in place', 'O(n)'],
            ['Sliding window', 'O(n)']
          ],
          note: 'Two pointers turns many O(n²) pair searches into a single O(n) pass.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Two indexes, one pass',
            body:
              'Instead of a loop inside a loop, keep two indexes and move them with intent. Each step eliminates a whole set of possibilities, so the total work stays linear.\n\nThe classic version starts at both ends and walks inward.',
            viz: {
              type: 'cells',
              items: [
                { value: '1', label: 'L', state: 'active' },
                { value: '2', label: '2' },
                { value: '4', label: '3' },
                { value: '7', label: '4' },
                { value: '9', label: 'R', state: 'active' }
              ],
              caption: 'Left and right move toward each other.'
            }
          },
          {
            kind: 'Concept',
            title: 'Pair sum on a sorted array',
            body:
              'If the sum is too small, the only way to grow it is to move the left pointer right. If it is too big, move the right pointer left. Every move discards one candidate, so at most n moves happen.',
            code: {
              lang: 'javascript',
              text:
                'function pairSum(sorted, target) {\n  let left = 0;\n  let right = sorted.length - 1;\n\n  while (left < right) {\n    const sum = sorted[left] + sorted[right];\n    if (sum === target) return [left, right];\n    if (sum < target) left++;\n    else right--;\n  }\n  return [-1, -1];\n}\n\npairSum([1, 2, 4, 7, 9], 11); // [2, 3] → 4 + 7'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '1', label: 'L' },
                { value: '2', label: '2' },
                { value: '4', label: '3', state: 'active' },
                { value: '7', label: '4', state: 'active' },
                { value: '9', label: 'R' }
              ],
              caption: '4 + 7 = 11, found in three comparisons.'
            }
          },
          {
            kind: 'Concept',
            title: 'Same idea: palindromes and reversal',
            body:
              'A palindrome check compares the outsides and walks inward. Reversal swaps the outsides and walks inward. Both are O(n) time with O(1) extra space — no second array needed.',
            code: {
              lang: 'javascript',
              text:
                'function isPalindrome(text) {\n  const s = text.toLowerCase();\n  let left = 0;\n  let right = s.length - 1;\n\n  while (left < right) {\n    if (s[left] !== s[right]) return false;\n    left++;\n    right--;\n  }\n  return true;\n}\n\nisPalindrome("Racecar"); // true'
            }
          },
          {
            kind: 'Concept',
            title: 'Sliding window: pointers that move together',
            body:
              'When you need the best subarray of a certain kind, keep a window <code>[start, end]</code> and grow the end. When the window breaks a rule, shrink from the start. Each index enters and leaves at most once, so the total is O(n).\n\nExample: the longest substring without repeating characters.',
            code: {
              lang: 'javascript',
              text:
                'function longestUnique(text) {\n  const lastSeen = new Map();\n  let start = 0;\n  let best = 0;\n\n  for (let end = 0; end < text.length; end++) {\n    const ch = text[end];\n    if (lastSeen.has(ch) && lastSeen.get(ch) >= start) {\n      start = lastSeen.get(ch) + 1;\n    }\n    lastSeen.set(ch, end);\n    best = Math.max(best, end - start + 1);\n  }\n  return best;\n}\n\nlongestUnique("abcabcbb"); // 3 → "abc"'
            },
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'The window never moves backwards. That is the whole trick: start only increases.'
            }
          },
          {
            kind: 'Practice',
            title: 'When two pointers does not apply',
            body:
              'Two pointers needs a reason for each move to be safe. On an unsorted array, moving the left pointer right tells you nothing about the sum — you may skip the answer.\n\nEither sort first (O(n log n)) or use a hash map (O(n) time, O(n) space). Knowing which trade you are making is the actual skill.',
            viz: {
              type: 'table',
              head: ['Approach', 'Time', 'Space', 'Requires'],
              rows: [
                ['Brute force pairs', 'O(n²)', 'O(1)', 'nothing'],
                ['Sort + two pointers', 'O(n log n)', 'O(1)–O(n)', 'sortable values'],
                ['Hash map', 'O(n)', 'O(n)', 'hashable keys']
              ],
              caption: 'Pick the trade-off, then say it out loud.'
            }
          }
        ]
      },
      {
        id: 'arrays/strings-and-counts',
        title: 'Strings and frequency maps',
        summary: 'Strings are immutable, split/join costs add up, and a Map beats a nested loop every time.',
        minutes: 8,
        ref: {
          complexity: [
            ['s[i]', 'O(1)'],
            ['s + t', 'O(len)'],
            ['split / join', 'O(n)'],
            ['anagram check', 'O(n)']
          ],
          note: 'Counting characters is the most common string pattern. Learn it once, reuse it everywhere.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Strings cannot change',
            body:
              'A string is immutable. <code>s[0] = "x"</code> silently does nothing, and every "modification" creates a new string. Building a result with <code>result += ch</code> inside a loop copies the whole string each time — O(n²) in disguise.\n\nCollect pieces in an array and <code>join</code> once.',
            code: {
              lang: 'javascript',
              text:
                'let bad = "";\nfor (const ch of "hello") {\n  bad += ch;   // copies each time\n}\n\nconst parts = [];\nfor (const ch of "hello") {\n  parts.push(ch);\n}\nconst good = parts.join(""); // one allocation'
            }
          },
          {
            kind: 'Concept',
            title: 'Character codes and slicing',
            body:
              '<code>charCodeAt</code> gives the UTF-16 code unit, which is handy for alphabet tricks. <code>slice</code> copies a range. <code>split("")</code> turns a string into an array so you can use array methods.',
            code: {
              lang: 'javascript',
              text:
                '"A".charCodeAt(0);        // 65\nString.fromCharCode(97);  // "a"\n\nconst s = "algorithm";\ns.slice(0, 5);            // "algor"\ns.slice(-4);              // "rithm"\ns.split("").reverse().join(""); // "mhtirogla"'
            }
          },
          {
            kind: 'Concept',
            title: 'An anagram in one pass',
            body:
              'Count each character of the first string, then subtract while reading the second. If any count goes missing, they are not anagrams. Time O(n), space O(k) for the alphabet.',
            code: {
              lang: 'javascript',
              text:
                'function isAnagram(a, b) {\n  if (a.length !== b.length) return false;\n\n  const counts = new Map();\n  for (const ch of a) {\n    counts.set(ch, (counts.get(ch) || 0) + 1);\n  }\n\n  for (const ch of b) {\n    const left = counts.get(ch);\n    if (!left) return false;\n    counts.set(ch, left - 1);\n  }\n  return true;\n}\n\nisAnagram("listen", "silent"); // true'
            },
            viz: {
              type: 'table',
              head: ['Letter', 'listen', 'silent', 'Result'],
              rows: [
                ['l', '1', '1', '0'],
                ['i', '1', '1', '0'],
                ['s', '1', '1', '0'],
                ['e', '1', '1', '0'],
                ['t', '1', '1', '0'],
                ['n', '1', '1', '0']
              ],
              caption: 'All counts return to zero.'
            }
          },
          {
            kind: 'Practice',
            title: 'The pattern to memorise',
            body:
              'Whenever a problem says "how many", "duplicate", "same letters", or "first repeated", reach for a count map. It converts an O(n²) comparison into a single O(n) pass.\n\nRemember the two-line core:\n\n<code>map.set(key, (map.get(key) || 0) + 1)</code> to count.\n\n<code>map.get(key) || 0</code> to read safely.',
            callout: {
              kind: 'tip',
              label: 'Habit',
              text: 'Name your map for what it stores: counts, lastIndex, groups. Future you will thank you.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'searching',
    track: 'DSA',
    num: '16',
    title: 'Searching',
    tier: 'Beginner',
    blurb: 'From the honest scan to binary search — the first place where sorting buys you real speed.',
    lessons: [
      {
        id: 'searching/linear',
        title: 'Linear search',
        summary: 'Check every item, stop on a match. Simple, correct, and sometimes the only option.',
        minutes: 6,
        ref: {
          complexity: [
            ['Best case', 'O(1)'],
            ['Worst case', 'O(n)'],
            ['Space', 'O(1)'],
            ['Requires sorted?', 'no']
          ],
          note: 'Linear search is the baseline. Never apologise for it when the data is unsorted and you search once.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Look at each item once',
            body:
              'Linear search walks the array from the start and returns as soon as it finds the target. It makes no assumptions about order, which is exactly why it works everywhere.',
            code: {
              lang: 'javascript',
              text:
                'function linearSearch(items, target) {\n  for (let i = 0; i < items.length; i++) {\n    if (items[i] === target) return i;\n  }\n  return -1;\n}\n\nlinearSearch([9, 3, 7, 1], 7); // 2\nlinearSearch([9, 3, 7, 1], 5); // -1'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '9', label: '0', state: 'done' },
                { value: '3', label: '1', state: 'done' },
                { value: '7', label: '2', state: 'active' },
                { value: '1', label: '3' }
              ],
              caption: 'Three comparisons to find 7.'
            }
          },
          {
            kind: 'Concept',
            title: 'The cost is honest',
            body:
              'Best case is the first element — O(1). Worst case is absent or last — O(n). On average you touch about n/2 items, which is still O(n).\n\nThat is also the cost of <code>includes</code> and <code>indexOf</code>. They are linear search with a nicer name.',
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'Searching n items, n times, with linear search is O(n²). That is the moment to build a Set or a Map.'
            }
          },
          {
            kind: 'Practice',
            title: 'When linear wins',
            body:
              'If the array is tiny, unsorted, or changing constantly, linear search is the right answer. Sorting it just to search once costs O(n log n) and is slower than a single O(n) scan.\n\nBinary search pays off when the data is already sorted, or when you will search it many times.',
            viz: {
              type: 'table',
              head: ['Situation', 'Better choice'],
              rows: [
                ['Unsorted, one lookup', 'linear'],
                ['Unsorted, many lookups', 'build a Set'],
                ['Already sorted', 'binary search'],
                ['Repeatedly changing', 'Map or Set']
              ],
              caption: 'Match the structure to the number of queries.'
            }
          }
        ]
      },
      {
        id: 'searching/binary',
        title: 'Binary search',
        summary: 'Halve the search space every step, and get the boundary conditions right once and for all.',
        minutes: 10,
        ref: {
          complexity: [
            ['Time', 'O(log n)'],
            ['Space', 'O(1) iterative'],
            ['Requires', 'sorted input'],
            ['Recursive space', 'O(log n)']
          ],
          note: 'Write it once with lo <= hi and mid + 1 / mid - 1. Then never guess again.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Throw away half',
            body:
              'Binary search works only on sorted data. Look at the middle: if it is the target, done. If the target is smaller, it cannot be in the right half, so discard it. Repeat.\n\nEach comparison halves what is left, so a million items need about 20 comparisons.',
            viz: {
              type: 'cells',
              items: [
                { value: '2', label: '0', state: 'muted' },
                { value: '5', label: '1', state: 'muted' },
                { value: '8', label: '2' },
                { value: '12', label: '3', state: 'active' },
                { value: '16', label: '4' },
                { value: '23', label: '5' },
                { value: '38', label: '6' }
              ],
              caption: 'Mid = 12. Smaller targets live to the left; larger ones to the right.'
            }
          },
          {
            kind: 'Concept',
            title: 'The iterative version',
            body:
              'Use <code>lo &lt;= hi</code> with an inclusive range, and move past the middle with <code>mid + 1</code> or <code>mid - 1</code>. Compute mid as <code>lo + (hi - lo) / 2</code> so it cannot overflow in other languages (and it reads clearly in JavaScript).',
            code: {
              lang: 'javascript',
              text:
                'function binarySearch(sorted, target) {\n  let lo = 0;\n  let hi = sorted.length - 1;\n\n  while (lo <= hi) {\n    const mid = lo + Math.floor((hi - lo) / 2);\n    if (sorted[mid] === target) return mid;\n    if (sorted[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}\n\nbinarySearch([2, 5, 8, 12, 16, 23, 38], 23); // 5'
            }
          },
          {
            kind: 'Gotcha',
            title: 'The three classic bugs',
            body:
              'Infinite loops come from <code>lo = mid</code> or <code>hi = mid</code> with an inclusive range. Off-by-one misses come from <code>lo &lt; hi</code> when the range is inclusive. And running it on unsorted data does not throw — it just returns wrong answers.\n\nPick one convention and stick to it. The one above is the safest.',
            code: {
              lang: 'javascript',
              text:
                '// Inclusive range: [lo, hi]\nwhile (lo <= hi) {\n  const mid = lo + Math.floor((hi - lo) / 2);\n  if (arr[mid] < target) lo = mid + 1; // mid is excluded\n  else hi = mid - 1;\n}'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'binarySearch on an unsorted array is not slow — it is wrong. Sort first, or do not use it.'
            }
          },
          {
            kind: 'Concept',
            title: 'Lower bound: where would it go?',
            body:
              'Often you need the first index whose value is at least the target — the insertion point. This variant uses a half-open range <code>[lo, hi)</code> and never returns early.',
            code: {
              lang: 'javascript',
              text:
                'function lowerBound(sorted, target) {\n  let lo = 0;\n  let hi = sorted.length; // exclusive\n\n  while (lo < hi) {\n    const mid = lo + ((hi - lo) >> 1);\n    if (sorted[mid] < target) lo = mid + 1;\n    else hi = mid;\n  }\n  return lo; // first index with value >= target\n}\n\nlowerBound([1, 3, 3, 5, 8], 3); // 1\nlowerBound([1, 3, 3, 5, 8], 4); // 3'
            }
          },
          {
            kind: 'Practice',
            title: 'Recursive or iterative?',
            body:
              'The recursive version is elegant and uses O(log n) stack space. The iterative version uses O(1) and is what you should ship. Interviewers accept either, but they will ask you to compare.',
            code: {
              lang: 'javascript',
              text:
                'function binarySearchRec(sorted, target, lo = 0, hi = sorted.length - 1) {\n  if (lo > hi) return -1;\n  const mid = lo + Math.floor((hi - lo) / 2);\n  if (sorted[mid] === target) return mid;\n  if (sorted[mid] < target) {\n    return binarySearchRec(sorted, target, mid + 1, hi);\n  }\n  return binarySearchRec(sorted, target, lo, mid - 1);\n}'
            },
            callout: {
              kind: 'tip',
              label: 'Beyond arrays',
              text: 'Binary search also works on answers: “the smallest capacity that works” can be found by halving a numeric range.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'sorting',
    track: 'DSA',
    num: '17',
    title: 'Sorting',
    tier: 'Beginner',
    blurb: 'The quadratic classics, merge sort’s divide and conquer, and how Array.prototype.sort really behaves.',
    lessons: [
      {
        id: 'sorting/quadratic',
        title: 'The quadratic sorts',
        summary: 'Bubble, selection and insertion sort — slow on big inputs, but excellent teachers.',
        minutes: 9,
        ref: {
          complexity: [
            ['Bubble', 'O(n²)'],
            ['Selection', 'O(n²)'],
            ['Insertion', 'O(n²), O(n) if nearly sorted'],
            ['Space', 'O(1)']
          ],
          note: 'Insertion sort is genuinely useful for small or nearly sorted arrays, which is why real libraries use it internally.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Bubble sort: swap neighbours',
            body:
              'Compare each pair of neighbours and swap if they are out of order. After one full pass the largest value has bubbled to the end. Repeat n times and everything is sorted.\n\nIt is the easiest sort to write and the slowest to run.',
            code: {
              lang: 'javascript',
              text:
                'function bubbleSort(arr) {\n  const a = [...arr];\n  for (let end = a.length - 1; end > 0; end--) {\n    let swapped = false;\n    for (let i = 0; i < end; i++) {\n      if (a[i] > a[i + 1]) {\n        [a[i], a[i + 1]] = [a[i + 1], a[i]];\n        swapped = true;\n      }\n    }\n    if (!swapped) break; // already sorted\n  }\n  return a;\n}'
            },
            viz: {
              type: 'bars',
              items: [
                { label: '5', value: 5 },
                { label: '1', value: 1, state: 'active' },
                { label: '4', value: 4 },
                { label: '2', value: 2, state: 'active' },
                { label: '8', value: 8 }
              ],
              caption: 'Compare neighbours; larger values drift right.'
            }
          },
          {
            kind: 'Concept',
            title: 'Selection sort: pick the minimum',
            body:
              'Scan the unsorted part for the smallest value, then swap it into place. It always does exactly n²/2 comparisons, even on sorted input — but it makes at most n swaps, which matters when writes are expensive.',
            code: {
              lang: 'javascript',
              text:
                'function selectionSort(arr) {\n  const a = [...arr];\n  for (let i = 0; i < a.length; i++) {\n    let min = i;\n    for (let j = i + 1; j < a.length; j++) {\n      if (a[j] < a[min]) min = j;\n    }\n    if (min !== i) [a[i], a[min]] = [a[min], a[i]];\n  }\n  return a;\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Insertion sort: build a sorted prefix',
            body:
              'Take the next value and slide it left into its place among the already-sorted values. On random data it is quadratic. On nearly sorted data it is almost linear, which is why real-world sorts fall back to it for small runs.',
            code: {
              lang: 'javascript',
              text:
                'function insertionSort(arr) {\n  const a = [...arr];\n  for (let i = 1; i < a.length; i++) {\n    const key = a[i];\n    let j = i - 1;\n    while (j >= 0 && a[j] > key) {\n      a[j + 1] = a[j];\n      j--;\n    }\n    a[j + 1] = key;\n  }\n  return a;\n}'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '1', label: 'sorted', state: 'done' },
                { value: '4', label: 'sorted', state: 'done' },
                { value: '5', label: 'sorted', state: 'done' },
                { value: '2', label: 'key', state: 'active' },
                { value: '8', label: '' }
              ],
              caption: 'Insert 2 into the sorted prefix [1, 4, 5].'
            }
          },
          {
            kind: 'Practice',
            title: 'Why learn them at all?',
            body:
              'They teach the mechanics — comparisons, swaps, stability, in-place work — that every faster sort reuses. And they are not toys: insertion sort beats merge sort on arrays of about 10–20 elements because it has no recursion overhead.\n\nYou will not ship bubble sort. You will explain why it is O(n²) in an interview.',
            viz: {
              type: 'table',
              head: ['Sort', 'Best', 'Worst', 'Swaps', 'Stable'],
              rows: [
                ['Bubble', 'O(n)', 'O(n²)', 'O(n²)', 'yes'],
                ['Selection', 'O(n²)', 'O(n²)', 'O(n)', 'no'],
                ['Insertion', 'O(n)', 'O(n²)', 'O(n²)', 'yes']
              ],
              caption: 'All three are in-place with O(1) extra space.'
            }
          }
        ]
      },
      {
        id: 'sorting/merge',
        title: 'Merge sort',
        summary: 'Split until trivial, then merge sorted halves. The reliable O(n log n) that also teaches recursion.',
        minutes: 10,
        ref: {
          complexity: [
            ['Time', 'O(n log n)'],
            ['Space', 'O(n)'],
            ['Stable', 'yes'],
            ['Recursion depth', 'O(log n)']
          ],
          note: 'Merge sort is the sort to reach for when you need guaranteed performance and stability.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Divide, then merge',
            body:
              'Split the array in half, sort each half, then merge the two sorted halves into one. Splitting costs O(log n) levels; merging at each level costs O(n). Total: O(n log n).\n\nThe merge step is the interesting part: repeatedly take the smaller front element of the two halves.',
            viz: {
              type: 'graph',
              width: 420,
              height: 190,
              nodes: [
                { id: 'a', label: '8 3 5 1', x: 210, y: 24, state: 'active' },
                { id: 'b', label: '8 3', x: 120, y: 84 },
                { id: 'c', label: '5 1', x: 300, y: 84 },
                { id: 'd', label: '8', x: 74, y: 148 },
                { id: 'e', label: '3', x: 166, y: 148 },
                { id: 'f', label: '5', x: 254, y: 148 },
                { id: 'g', label: '1', x: 346, y: 148 }
              ],
              edges: [
                ['a', 'b'],
                ['a', 'c'],
                ['b', 'd'],
                ['b', 'e'],
                ['c', 'f'],
                ['c', 'g']
              ],
              caption: 'Splitting down to single items, then merging back up.'
            }
          },
          {
            kind: 'Concept',
            title: 'The merge',
            body:
              'Two pointers, one per half. Take the smaller value, advance that pointer. When one half runs out, append the rest. Using <code>&lt;=</code> keeps equal values in their original order, which makes the sort stable.',
            code: {
              lang: 'javascript',
              text:
                'function merge(left, right) {\n  const out = [];\n  let i = 0;\n  let j = 0;\n\n  while (i < left.length && j < right.length) {\n    if (left[i] <= right[j]) out.push(left[i++]);\n    else out.push(right[j++]);\n  }\n  while (i < left.length) out.push(left[i++]);\n  while (j < right.length) out.push(right[j++]);\n\n  return out;\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'The recursion',
            body:
              'The base case is an array of zero or one item — already sorted. Otherwise split at the middle, sort both sides, merge. This is the cleanest example of divide and conquer in the whole course.',
            code: {
              lang: 'javascript',
              text:
                'function mergeSort(arr) {\n  if (arr.length <= 1) return arr;\n\n  const mid = Math.floor(arr.length / 2);\n  const left = mergeSort(arr.slice(0, mid));\n  const right = mergeSort(arr.slice(mid));\n\n  return merge(left, right);\n}\n\nmergeSort([8, 3, 5, 1]); // [1, 3, 5, 8]'
            },
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'The recursion is balanced, so depth is log n — about 20 frames for a million items. Safe.'
            }
          },
          {
            kind: 'Practice',
            title: 'The space trade-off',
            body:
              'Merge sort allocates new arrays for every merge, so it uses O(n) extra space. Quick sort can be done in place but has a bad worst case. That is the real trade: guaranteed time versus memory.\n\nIn JavaScript, copying subarrays makes this version simple but allocation-heavy. That is acceptable for learning; production sorts mutate buffers.',
            viz: {
              type: 'table',
              head: ['', 'Merge sort', 'Quick sort'],
              rows: [
                ['Average', 'O(n log n)', 'O(n log n)'],
                ['Worst', 'O(n log n)', 'O(n²)'],
                ['Extra space', 'O(n)', 'O(log n)'],
                ['Stable', 'yes', 'no']
              ],
              caption: 'Guarantee versus average speed.'
            }
          }
        ]
      },
      {
        id: 'sorting/quick-and-builtin',
        title: 'Quick sort and Array.sort',
        summary: 'Partition around a pivot, then learn what V8 does when you call .sort() — including the comparator trap.',
        minutes: 9,
        ref: {
          complexity: [
            ['Quick sort average', 'O(n log n)'],
            ['Quick sort worst', 'O(n²)'],
            ['Array.sort', 'O(n log n) typical'],
            ['Comparator missing', 'lexicographic!']
          ],
          note: 'Always pass a comparator for numbers: .sort() converts them to strings by default.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Partition around a pivot',
            body:
              'Pick a pivot, move everything smaller to its left and everything larger to its right. The pivot is now in its final position. Recurse on both sides.\n\nUnlike merge sort, the hard work happens before the recursion, and it happens in place.',
            code: {
              lang: 'javascript',
              text:
                'function partition(arr, lo, hi) {\n  const pivot = arr[hi];\n  let i = lo;\n\n  for (let j = lo; j < hi; j++) {\n    if (arr[j] < pivot) {\n      [arr[i], arr[j]] = [arr[j], arr[i]];\n      i++;\n    }\n  }\n  [arr[i], arr[hi]] = [arr[hi], arr[i]];\n  return i;\n}'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '3', label: 'smaller', state: 'done' },
                { value: '1', label: 'smaller', state: 'done' },
                { value: '4', label: 'pivot', state: 'active' },
                { value: '8', label: 'larger' },
                { value: '9', label: 'larger' }
              ],
              caption: 'After partitioning, the pivot sits where it belongs.'
            }
          },
          {
            kind: 'Concept',
            title: 'The recursion and its worst case',
            body:
              'If the pivot is the median, the halves are balanced and we get O(n log n). If the pivot is always the smallest or largest — sorted input with a last-element pivot — the halves are lopsided and it degrades to O(n²).\n\nRandom pivots or a median-of-three make that unlikely in practice.',
            code: {
              lang: 'javascript',
              text:
                'function quickSort(arr, lo = 0, hi = arr.length - 1) {\n  if (lo >= hi) return arr;\n\n  const p = partition(arr, lo, hi);\n  quickSort(arr, lo, p - 1);\n  quickSort(arr, p + 1, hi);\n  return arr;\n}\n\nquickSort([8, 3, 5, 1, 9, 4]); // [1, 3, 4, 5, 8, 9]'
            }
          },
          {
            kind: 'Gotcha',
            title: 'Array.sort sorts strings by default',
            body:
              'No comparator means JavaScript converts every element to a string and compares lexicographically. So <code>[10, 9, 1].sort()</code> gives <code>[1, 10, 9]</code>. Always pass <code>(a, b) =&gt; a - b</code> for numbers.\n\nAlso note: <code>sort</code> mutates the original array and returns it. Copy first if you need to keep the input.',
            code: {
              lang: 'javascript',
              text:
                '[10, 9, 1].sort();            // [1, 10, 9]  ← string order\n[10, 9, 1].sort((a, b) => a - b); // [1, 9, 10]\n[10, 9, 1].sort((a, b) => b - a); // [10, 9, 1]\n\nconst original = [3, 1, 2];\nconst sorted = [...original].sort((a, b) => a - b);'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A comparator that returns a boolean instead of a number will silently produce garbage. Return negative, zero, or positive.'
            }
          },
          {
            kind: 'Practice',
            title: 'What V8 actually runs',
            body:
              'Modern V8 uses TimSort, a stable hybrid of merge sort and insertion sort. So in real JavaScript, <code>.sort()</code> is stable and O(n log n) — you rarely need to hand-write a sort.\n\nWrite merge and quick sort to understand the mechanics and to answer interview questions. Then ship <code>.sort()</code>.',
            viz: {
              type: 'table',
              head: ['Task', 'Best tool'],
              rows: [
                ['Sort numbers', '[...a].sort((x, y) => x - y)'],
                ['Sort objects by field', '[...a].sort((x, y) => x.age - y.age)'],
                ['Sort strings', '[...a].sort() or localeCompare'],
                ['Top k only', 'heap, not a full sort'],
                ['Already sorted check', 'single O(n) pass']
              ],
              caption: 'Knowing the built-in is also knowing when not to use it.'
            }
          }
        ]
      }
    ]
  }
);
