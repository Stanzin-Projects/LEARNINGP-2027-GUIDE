/* JavaScript core track — how JS runs, language fundamentals, functions, objects, built-ins. */
window.COURSE = window.COURSE || { modules: [] };

COURSE.modules.push(
  {
    id: 'how-js-runs',
    track: 'JavaScript',
    num: '01',
    title: 'How JavaScript Runs',
    tier: 'Beginner',
    blurb: 'Engines, parsing, the call stack, the event loop and the garbage collector — the machine underneath every line you write.',
    lessons: [
      {
        id: 'how-js-runs/engine',
        title: 'Inside the engine',
        summary: 'How source text becomes running code, and which parts of JavaScript come from the language versus the host.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Parsing', 'once per script'],
            ['JIT warm-up', 'hot functions'],
            ['Script blocking', 'yes, unless defer'],
            ['Modules', 'deferred + strict']
          ],
          note: 'The engine optimises code that runs often. A function is slow the first time and fast afterwards.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'From text to execution',
            body:
              'A JavaScript engine — V8 in Chrome and Node, SpiderMonkey in Firefox, JavaScriptCore in Safari — does not read your file line by line. It first <strong>parses</strong> the whole script into an abstract syntax tree, then compiles that tree into bytecode for its interpreter.\n\nFunctions that run often are recompiled into optimised machine code by the <strong>JIT</strong> (just-in-time compiler). That is why the same loop can be slow on the first pass and fast on the tenth: the engine is learning your code.',
            viz: {
              type: 'table',
              head: ['Stage', 'What happens', 'When it fails'],
              rows: [
                ['Parse', 'text → tokens → AST', 'SyntaxError before anything runs'],
                ['Compile', 'AST → bytecode', 'rarely visible to you'],
                ['Interpret', 'bytecode executes', 'runtime errors'],
                ['Optimise', 'hot code → machine code', 'silently deoptimises']
              ],
              caption: 'A syntax error stops the whole script. A runtime error stops only the current task.'
            }
          },
          {
            kind: 'Concept',
            title: 'The language versus the host',
            body:
              'ECMAScript defines the language: syntax, types, objects, promises, modules. It does not define <code>document</code>, <code>fetch</code>, <code>setTimeout</code> or <code>console</code>. Those are provided by the <strong>host environment</strong> — the browser, Node, Deno, or a worker.\n\nThat is why the same language can run in so many places, and why some APIs exist in one host and not another. <code>globalThis</code> is the one standard name for “the global object here”, whichever host you are in.',
            code: {
              lang: 'javascript',
              text:
                '// browser\nconsole.log(globalThis === window); // true\n\n// Node\nconsole.log(globalThis === global); // true\n\n// feature detection instead of assuming\nif (typeof fetch === "function") {\n  // available in this host\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'How the script gets onto the page',
            body:
              'A classic <code>&lt;script src="app.js"&gt;</code> blocks HTML parsing while it downloads and runs. <code>defer</code> downloads in parallel and runs after parsing, in order. <code>async</code> downloads in parallel and runs as soon as it is ready, in no guaranteed order.\n\n<code>type="module"</code> behaves like <code>defer</code>, runs in strict mode, has its own scope, and supports <code>import</code>. For application code, modules are almost always what you want.',
            viz: {
              type: 'table',
              head: ['Attribute', 'Blocks parsing?', 'Order', 'Scope'],
              rows: [
                ['(none)', 'yes', 'document order', 'global'],
                ['defer', 'no', 'document order', 'global'],
                ['async', 'no', 'when ready', 'global'],
                ['type="module"', 'no', 'document order', 'module']
              ],
              caption: 'Only classic scripts without defer or async block the parser.'
            }
          },
          {
            kind: 'Practice',
            title: 'What this means for your code',
            body:
              'Errors come in two flavours. A <strong>SyntaxError</strong> is found during parsing, so the entire file never runs. A <strong>runtime error</strong> happens while a task executes and only aborts that task.\n\nBecause modules and classes are strict by default, habits that silently worked in old scripts now throw: assigning to an undeclared variable, deleting a variable, using <code>with</code>. That is a feature. Strict mode turns quiet mistakes into loud ones.',
            callout: {
              kind: 'tip',
              label: 'Practical',
              text: 'Put <code>"use strict";</code> at the top of any classic script, and prefer modules so you never have to remember.'
            }
          }
        ]
      },
      {
        id: 'how-js-runs/event-loop',
        title: 'The event loop',
        summary: 'One thread, two queues, and the exact order in which timers, promises and rendering happen.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Synchronous code', 'runs to completion'],
            ['Microtasks', 'before next task'],
            ['setTimeout(fn, 0)', 'next task, not now'],
            ['Rendering', 'between tasks']
          ],
          note: 'A promise callback always runs before a setTimeout callback scheduled at the same time.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'One thread, one stack, two queues',
            body:
              'JavaScript executes one task at a time on a single thread. Synchronous calls go on the <strong>call stack</strong>. When the stack empties, the event loop picks the next task from the <strong>task queue</strong> (timers, events, I/O), runs it to completion, then drains the <strong>microtask queue</strong> (promise callbacks, <code>queueMicrotask</code>), then may render.\n\nNothing can interrupt a running task. Not a timer, not a click, not a promise.',
            viz: {
              type: 'stack',
              items: [
                { value: 'task: click handler', state: 'done' },
                { value: 'microtask: .then()', state: 'done' },
                { value: 'task: setTimeout callback', state: 'active' }
              ],
              caption: 'The loop takes one task, drains all microtasks, then continues.'
            }
          },
          {
            kind: 'Concept',
            title: 'Timers are requests, not guarantees',
            body:
              '<code>setTimeout(fn, 0)</code> means “run after at least 0 ms, when the current task and its microtasks are done”. It does not run immediately, and the browser may clamp nested timers to 4 ms or delay them when the tab is busy.\n\n<code>setInterval</code> drifts because each callback is scheduled relative to the previous one. For animation, use <code>requestAnimationFrame</code>, which runs just before the next paint.',
            code: {
              lang: 'javascript',
              text:
                'console.log("1");\n\nsetTimeout(() => console.log("2"), 0);\n\nPromise.resolve().then(() => console.log("3"));\n\nconsole.log("4");\n\n// Output: 1, 4, 3, 2\n// sync first, then microtasks, then the timer task'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A busy loop delays timers and rendering. <code>setTimeout</code> cannot interrupt code that is already running.'
            }
          },
          {
            kind: 'Concept',
            title: 'Microtasks can starve everything',
            body:
              'Every microtask that schedules another microtask keeps the loop in the microtask drain. A promise chain that always resolves immediately can block rendering and timers indefinitely.\n\nThat is also why promise callbacks feel “faster” than timers: they jump ahead of the next task. It is not a different thread; it is a different queue.',
            code: {
              lang: 'javascript',
              text:
                'function loop() {\n  Promise.resolve().then(loop); // never yields to the renderer\n}\n\n// A safer yield: give the browser a task boundary\nfunction yieldToBrowser() {\n  return new Promise((resolve) => setTimeout(resolve, 0));\n}'
            }
          },
          {
            kind: 'Practice',
            title: 'Predicting the order',
            body:
              'Read a snippet in three passes: all synchronous lines first, then microtasks in the order they were queued, then tasks in the order they become ready.\n\nIn the example below the synchronous logs run first, then both promise callbacks (microtasks), then the two timers in scheduling order — even though the second timer was written with a smaller delay.',
            code: {
              lang: 'javascript',
              text:
                'console.log("A");\nsetTimeout(() => console.log("B"), 10);\nPromise.resolve().then(() => console.log("C"));\nsetTimeout(() => console.log("D"), 0);\nconsole.log("E");\n\n// A, E, C, D, B'
            },
            viz: {
              type: 'table',
              head: ['Order', 'Line', 'Queue'],
              rows: [
                ['1', 'A', 'synchronous'],
                ['2', 'E', 'synchronous'],
                ['3', 'C', 'microtask'],
                ['4', 'D', 'task (0 ms)'],
                ['5', 'B', 'task (10 ms)']
              ],
              caption: 'Delay only orders tasks. Microtasks always go first.'
            }
          }
        ]
      },
      {
        id: 'how-js-runs/memory',
        title: 'Memory and garbage collection',
        summary: 'Stack frames, the heap, reachability, and the four leak patterns that keep objects alive forever.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Primitive storage', 'stack / inline'],
            ['Object storage', 'heap + reference'],
            ['GC trigger', 'automatic'],
            ['Leak cause', 'unreachable? no — reachable']
          ],
          note: 'Garbage collection frees what is unreachable. A leak is something you still reference but no longer need.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Two places values live',
            body:
              'Primitives — numbers, strings, booleans, <code>null</code>, <code>undefined</code>, symbols, BigInt — are small immutable values. Engines usually keep them directly in the variable or stack frame.\n\nObjects, arrays, functions and class instances live in the <strong>heap</strong>. The variable holds a reference (an address) to the object. Copying the variable copies the address, not the object.',
            viz: {
              type: 'cells',
              items: [
                { value: '42', label: 'stack: n' },
                { value: '→', label: 'reference', state: 'muted' },
                { value: '{a: 1}', label: 'heap: obj', state: 'active' }
              ],
              caption: 'The stack holds the reference. The heap holds the object.'
            }
          },
          {
            kind: 'Concept',
            title: 'Reachability, not “unused”',
            body:
              'JavaScript uses automatic garbage collection. Starting from roots — globals, the current call stack, closures in active scopes — the collector marks everything reachable, then sweeps away the rest. Modern engines add generational and incremental collection so they do not pause for long.\n\nYou cannot force a collection, and you should not try. What you can do is stop keeping references you no longer need.',
            code: {
              lang: 'javascript',
              text:
                'let big = new Array(1_000_000).fill(0);\n\n// still reachable through the variable\nconsole.log(big.length);\n\n// drop the reference; the array becomes collectable\nbig = null;\n\n// a closure keeps its captured variables alive\nfunction makeCache() {\n  const data = new Map();\n  return () => data; // data stays reachable while the function does\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'The four leaks you will actually meet',
            body:
              '1. Accidental globals — assigning without declaring in sloppy mode.\n2. Forgotten timers and listeners — a callback keeps its scope alive after the element is gone.\n3. Growing caches — a Map that only ever adds entries.\n4. Detached DOM — a removed node still referenced from a variable or listener.\n\nNone of these are “the GC is broken”. Each is a reference you kept.',
            code: {
              lang: 'javascript',
              text:
                '// leak: the interval never stops\nconst id = setInterval(() => {\n  chart.update(expensiveRead());\n}, 1000);\n\n// fix: clear it when the component goes away\nclearInterval(id);\n\n// leak: listener holds the element and its scope\nwindow.addEventListener("resize", onResize);\nwindow.removeEventListener("resize", onResize);'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A listener added with an inline arrow cannot be removed, because you no longer have the same function reference.'
            }
          },
          {
            kind: 'Concept',
            title: 'Weak references and caches',
            body:
              '<code>WeakMap</code> and <code>WeakSet</code> hold their keys weakly: if nothing else references the key object, the entry disappears and the value can be collected. That makes them ideal for attaching metadata to objects you do not own, and for caches keyed by object.\n\nWeak collections are not iterable and have no <code>size</code> — that is the price of not keeping the keys alive.',
            code: {
              lang: 'javascript',
              text:
                'const meta = new WeakMap();\n\nfunction tag(element, info) {\n  meta.set(element, info); // does not keep element alive\n}\n\n// when the element is removed and unreferenced,\n// the entry vanishes on its own\n\nconst cache = new WeakMap();\nfunction area(rect) {\n  if (!cache.has(rect)) cache.set(rect, rect.w * rect.h);\n  return cache.get(rect);\n}'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'variables-types',
    track: 'JavaScript',
    num: '02',
    title: 'Variables, Types & Operators',
    tier: 'Beginner',
    blurb: 'let, const and var, the eight types, coercion, equality and the operators that quietly change your values.',
    lessons: [
      {
        id: 'variables-types/declarations',
        title: 'let, const and var',
        summary: 'Block scope, hoisting, the temporal dead zone, and why var belongs in old code.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['let / const', 'block scoped'],
            ['var', 'function scoped'],
            ['TDZ', 'before initialisation'],
            ['const', 'binding, not value']
          ],
          note: 'const stops reassignment of the name. It does not freeze the object.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Three ways to declare',
            body:
              '<code>let</code> creates a block-scoped variable you can reassign. <code>const</code> creates a block-scoped binding you cannot reassign, though objects it points to can still be mutated. <code>var</code> is function-scoped, hoisted and initialised to <code>undefined</code>, and is kept for old code.\n\nDefault to <code>const</code>, switch to <code>let</code> when reassignment is genuinely part of the logic, and avoid <code>var</code> in new code.',
            viz: {
              type: 'table',
              head: ['Declaration', 'Scope', 'Reassign', 'Before declaration'],
              rows: [
                ['const', 'block', 'no', 'ReferenceError (TDZ)'],
                ['let', 'block', 'yes', 'ReferenceError (TDZ)'],
                ['var', 'function', 'yes', 'undefined']
              ],
              caption: 'Block means the nearest { } — including if and for bodies.'
            }
          },
          {
            kind: 'Concept',
            title: 'Hoisting and the temporal dead zone',
            body:
              'Declarations are processed before the code runs, so a function can be called before its declaration. <code>var</code> is hoisted and initialised to <code>undefined</code>, which hides mistakes. <code>let</code> and <code>const</code> are hoisted but stay uninitialised in the <strong>temporal dead zone</strong> until their line runs.\n\nTouching them earlier throws instead of silently giving <code>undefined</code>. That is the better failure.',
            code: {
              lang: 'javascript',
              text:
                'console.log(a); // undefined\nvar a = 1;\n\nconsole.log(b); // ReferenceError: Cannot access before initialization\nlet b = 2;\n\nsayHi(); // works: function declarations hoist\nfunction sayHi() {\n  console.log("hi");\n}\n\nsayBye(); // TypeError: sayBye is not a function\nvar sayBye = function () {};'
            }
          },
          {
            kind: 'Concept',
            title: 'Blocks create scopes',
            body:
              'Every pair of braces that introduces a block — <code>if</code>, <code>for</code>, <code>while</code>, a bare <code>{ }</code> — is a scope for <code>let</code> and <code>const</code>. A loop with <code>let</code> creates a fresh binding per iteration, which is why closures inside loops capture the right value.\n\nWith <code>var</code> there is one function-wide binding, so every closure sees the final value.',
            code: {
              lang: 'javascript',
              text:
                'for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i)); // 3, 3, 3\n}\n\nfor (let j = 0; j < 3; j++) {\n  setTimeout(() => console.log(j)); // 0, 1, 2\n}\n\n{\n  let hidden = "inside";\n}\n// hidden is not defined out here'
            },
            callout: {
              kind: 'tip',
              label: 'Habit',
              text: 'Declare variables as close to their first use as possible, in the smallest scope that works.'
            }
          },
          {
            kind: 'Concept',
            title: 'Naming and globals',
            body:
              'Names may contain letters, digits, <code>$</code> and <code>_</code>, and cannot start with a digit. Use camelCase for variables and functions, PascalCase for classes and constructors, and UPPER_SNAKE only for genuine constants.\n\nIn a classic script, a top-level <code>var</code> or function becomes a property of the global object. A top-level <code>let</code> or <code>const</code> does not. Modules and strict mode make accidental globals throw instead of leaking.',
            code: {
              lang: 'javascript',
              text:
                'const MAX_RETRIES = 3;\nlet attempts = 0;\n\n// accidental global in sloppy mode:\n// function f() { leaked = 1; }\n\n// strict mode or a module:\n// ReferenceError: leaked is not defined'
            }
          }
        ]
      },
      {
        id: 'variables-types/types-and-coercion',
        title: 'Types, coercion and equality',
        summary: 'The eight types, typeof, truthiness, and the difference between ==, === and Object.is.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['typeof value', 'O(1)'],
            ['Primitive compare', 'by value'],
            ['Object compare', 'by reference'],
            ['== coercion', 'surprising']
          ],
          note: 'JavaScript is dynamically typed: a variable can hold any type, and the type belongs to the value.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The eight types',
            body:
              'Seven are primitives: <code>number</code>, <code>string</code>, <code>boolean</code>, <code>null</code>, <code>undefined</code>, <code>symbol</code>, <code>bigint</code>. The eighth is <code>object</code>, which covers plain objects, arrays, functions, dates, maps and everything else.\n\n<code>typeof</code> is useful but has two famous holes: <code>typeof null</code> is <code>"object"</code> (a historical bug), and <code>typeof</code> of an array is <code>"object"</code> too.',
            code: {
              lang: 'javascript',
              text:
                'typeof 1;            // "number"\ntypeof "a";          // "string"\ntypeof true;         // "boolean"\ntypeof undefined;    // "undefined"\ntypeof null;         // "object"  ← bug\ntypeof 10n;          // "bigint"\ntypeof Symbol();     // "symbol"\ntypeof {};           // "object"\ntypeof [];           // "object"\ntypeof function () {}; // "function"\n\nArray.isArray([]);   // true\nvalue === null;      // the only reliable null check'
            }
          },
          {
            kind: 'Concept',
            title: 'Primitives and their wrappers',
            body:
              'Primitives are not objects, yet <code>"abc".toUpperCase()</code> works. The engine temporarily boxes the primitive in a wrapper object, calls the method, then discards the wrapper. That is why you can read <code>.length</code> on a string but cannot add a property to it.\n\nNever call <code>new String()</code>, <code>new Number()</code> or <code>new Boolean()</code>. They create objects, and an object is always truthy — <code>new Boolean(false)</code> is truthy.',
            code: {
              lang: 'javascript',
              text:
                '"abc".length;        // 3\n"abc"[0];            // "a"\n(42).toFixed(2);     // "42.00"\n\nconst s = "abc";\ns.extra = 1;\nconsole.log(s.extra); // undefined — primitives are immutable\n\nBoolean(new Boolean(false)); // true ← avoid'
            }
          },
          {
            kind: 'Concept',
            title: 'Conversion is explicit or automatic',
            body:
              'Use <code>Number(x)</code>, <code>String(x)</code> and <code>Boolean(x)</code> when you mean to convert. Automatic coercion happens mostly with <code>+</code>, comparisons and template literals.\n\nThe rules worth memorising: <code>+</code> with a string concatenates; other arithmetic converts to number; <code>Number("")</code> is 0; <code>Number("12px")</code> is <code>NaN</code>; <code>parseInt</code> stops at the first invalid character and needs a radix.',
            code: {
              lang: 'javascript',
              text:
                '1 + "2";        // "12"\n1 - "2";        // -1\n"3" * "4";      // 12\ntrue + 1;       // 2\nnull + 1;       // 1\nundefined + 1;  // NaN\n\nNumber("");       // 0\nNumber(" 42 ");   // 42\nNumber("12px");   // NaN\nparseInt("12px", 10); // 12\nparseFloat("1.5em");  // 1.5'
            }
          },
          {
            kind: 'Concept',
            title: 'Truthiness and equality',
            body:
              'Falsy values are exactly: <code>false</code>, <code>0</code>, <code>-0</code>, <code>0n</code>, <code>""</code>, <code>null</code>, <code>undefined</code> and <code>NaN</code>. Everything else is truthy — including <code>[]</code>, <code>{}</code> and <code>"0"</code>.\n\nUse <code>===</code> by default. <code>==</code> coerces, which produces classics like <code>[] == false</code> being true. <code>Object.is</code> differs from <code>===</code> only for <code>NaN</code> and signed zero.',
            viz: {
              type: 'table',
              head: ['Expression', 'Result', 'Why'],
              rows: [
                ['[] == false', 'true', 'both coerce to 0'],
                ['"0" == false', 'true', 'string → number'],
                ['null == undefined', 'true', 'special case'],
                ['null === undefined', 'false', 'different types'],
                ['NaN === NaN', 'false', 'NaN is never equal'],
                ['Object.is(NaN, NaN)', 'true', 'correct NaN check'],
                ['0 === -0', 'true', 'same number'],
                ['Object.is(0, -0)', 'false', 'distinguishes sign']
              ],
              caption: 'Prefer ===. Use Number.isNaN and Object.is for the edge cases.'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'An empty array and an empty object are both truthy. Check <code>arr.length</code> and <code>Object.keys(obj).length</code> instead.'
            }
          }
        ]
      },
      {
        id: 'variables-types/operators',
        title: 'Operators that matter',
        summary: 'Arithmetic, assignment, short-circuit logic, nullish coalescing, optional chaining and precedence.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['&& / ||', 'short-circuit'],
            ['??', 'null/undefined only'],
            ['?.', 'stops on nullish'],
            ['Bitwise', '32-bit ints']
          ],
          note: 'Modern operators let you express defaults without accidentally overriding 0, "" or false.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Arithmetic and assignment',
            body:
              'The arithmetic operators are <code>+ - * / % **</code>. <code>%</code> is remainder, not true modulo, so it keeps the sign of the dividend: <code>-7 % 3</code> is <code>-1</code>. For a positive modulo, add the divisor and take the remainder again.\n\nAssignment operators combine: <code>+=</code>, <code>-=</code>, <code>*=</code>, <code>/=</code>, <code>**=</code>. Prefer them to writing the variable twice.',
            code: {
              lang: 'javascript',
              text:
                '7 / 2;      // 3.5\n7 % 2;      // 1\n2 ** 10;    // 1024\n-7 % 3;     // -1\n((n % m) + m) % m; // positive modulo\n\nlet total = 0;\ntotal += 5;\ntotal *= 2; // 10\n\nlet i = 0;\ni++; // 0, then i is 1 (postfix)\n++i; // i becomes 2, returns 2 (prefix)'
            }
          },
          {
            kind: 'Concept',
            title: 'Logic returns values, not booleans',
            body:
              '<code>&amp;&amp;</code> returns its first falsy operand or the last value. <code>||</code> returns its first truthy operand or the last value. That makes them useful for defaults, but dangerous when <code>0</code>, <code>""</code> or <code>false</code> are valid values.\n\n<code>??</code> only falls back for <code>null</code> and <code>undefined</code>, which is usually what “default” actually means. The assignment forms <code>||=</code>, <code>&amp;&amp;=</code> and <code>??=</code> are short and clear.',
            code: {
              lang: 'javascript',
              text:
                '0 || 10;        // 10  ← maybe not what you wanted\n0 ?? 10;        // 0\n"" ?? "fallback"; // ""\nnull ?? "fallback"; // "fallback"\n\nconst user = { name: "Ada" };\nuser.age ??= 0;\nuser.name &&= user.name.trim();\n\n// guard with &&\nif (user && user.name) { /* ... */ }'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'You cannot mix <code>??</code> with <code>||</code> or <code>&amp;&amp;</code> without parentheses. The language requires you to say which you mean.'
            }
          },
          {
            kind: 'Concept',
            title: 'Optional chaining',
            body:
              '<code>?.</code> short-circuits when the value on the left is <code>null</code> or <code>undefined</code>, returning <code>undefined</code> instead of throwing. It works for properties, indexes and calls: <code>obj?.a</code>, <code>arr?.[0]</code>, <code>fn?.()</code>.\n\nUse it for genuinely optional data. If a missing value is a bug, let it throw — optional chaining hides bugs as easily as it prevents crashes.',
            code: {
              lang: 'javascript',
              text:
                'const user = null;\n\nuser?.name;            // undefined\nuser?.address?.city;   // undefined\nuser?.greet?.();       // undefined\n\nconst list = [1, 2];\nlist?.[5];             // undefined\n\n// with a default\nconst city = user?.address?.city ?? "unknown";'
            }
          },
          {
            kind: 'Concept',
            title: 'Precedence and the bitwise corner',
            body:
              'Multiplication binds tighter than addition, comparison tighter than <code>&amp;&amp;</code>, and <code>&amp;&amp;</code> tighter than <code>||</code>. When in doubt, add parentheses; they cost nothing and remove a class of bugs.\n\nBitwise operators (<code>&amp; | ^ ~ &lt;&lt; &gt;&gt; &gt;&gt;&gt;</code>) convert operands to 32-bit integers. They are fast and useful for flags and masks, but <code>&lt;&lt;</code> can overflow into a negative number. Use <code>&gt;&gt;&gt; 0</code> to get an unsigned result.',
            viz: {
              type: 'table',
              head: ['Expression', 'Result', 'Note'],
              rows: [
                ['1 << 3', '8', 'multiply by 2³'],
                ['8 >> 2', '2', 'divide by 4'],
                ['1 << 31', '-2147483648', 'sign bit'],
                ['(1 << 31) >>> 0', '2147483648', 'unsigned'],
                ['5 & 3', '1', 'both bits set'],
                ['5 | 3', '7', 'either bit set'],
                ['5 ^ 3', '6', 'exactly one bit']
              ],
              caption: 'Bitwise work is 32-bit. For bigger integers use BigInt.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'control-flow',
    track: 'JavaScript',
    num: '03',
    title: 'Control Flow',
    tier: 'Beginner',
    blurb: 'Conditionals, switch, and every loop shape — plus the iteration mistakes that cost you an afternoon.',
    lessons: [
      {
        id: 'control-flow/conditionals',
        title: 'Conditionals and switch',
        summary: 'if/else, truthiness in practice, ternaries that stay readable, and switch without fall-through bugs.',
        minutes: 7,
        ref: {
          title: 'Key facts',
          complexity: [
            ['if / else', 'O(1) branches'],
            ['switch', 'strict comparison'],
            ['Ternary', 'one expression'],
            ['Guard clause', 'early return']
          ],
          note: 'Prefer early returns over deeply nested ifs. Flat code is easier to verify.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'if, else if, else',
            body:
              'Conditions are evaluated in order and the first truthy branch wins. Only the branch that runs costs anything, so ordering cheap or likely checks first is a small but real optimisation.\n\nRemember the falsy list: <code>0</code>, <code>""</code>, <code>NaN</code>, <code>null</code>, <code>undefined</code>, <code>false</code>. If those are valid values, compare explicitly instead of relying on truthiness.',
            code: {
              lang: 'javascript',
              text:
                'function label(count) {\n  if (count === 0) return "empty";\n  if (count === 1) return "one";\n  if (count < 10) return "a few";\n  return "many";\n}\n\n// explicit beats clever\nif (value !== null && value !== undefined) { /* ... */ }\nif (value != null) { /* same thing, shorter */ }'
            }
          },
          {
            kind: 'Concept',
            title: 'Ternary and logical selection',
            body:
              'The conditional operator is an expression, so it can sit inside a return, an argument or a template. Use it when both branches are short and symmetric. When either branch needs a comment, use <code>if</code>.\n\nNested ternaries are legal and almost always a mistake. A small lookup object is usually clearer than a chain of conditions.',
            code: {
              lang: 'javascript',
              text:
                'const fee = isMember ? 0 : 5;\n\nconst status = score >= 90 ? "A"\n  : score >= 80 ? "B"\n  : score >= 70 ? "C"\n  : "F";\n\n// clearer as data\nconst LABELS = { 200: "ok", 404: "missing", 500: "error" };\nconst label = LABELS[code] ?? "unknown";'
            }
          },
          {
            kind: 'Concept',
            title: 'switch compares strictly',
            body:
              '<code>switch</code> compares with <code>===</code>, so <code>case "1"</code> does not match the number 1. Each case falls through until a <code>break</code>, <code>return</code> or <code>throw</code>. Falling through on purpose is rare; forgetting it is common.\n\nGroup cases by stacking labels when they share a body. Always include a <code>default</code> unless you have proved every value is covered.',
            code: {
              lang: 'javascript',
              text:
                'function daysInMonth(month) {\n  switch (month) {\n    case 2:\n      return 28;\n    case 4:\n    case 6:\n    case 9:\n    case 11:\n      return 30;\n    default:\n      return 31;\n  }\n}\n\nswitch (String(code)) { // note the conversion\n  case "200": break;\n}'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A missing <code>break</code> runs the next case’s body too. Linters flag this for a reason.'
            }
          },
          {
            kind: 'Practice',
            title: 'Guard clauses flatten code',
            body:
              'Instead of wrapping the main path in a condition, reject the invalid cases first and return early. The happy path stays at one indentation level, which makes it easier to read and to test.\n\nThis is the same shape as validating inputs at the top of an algorithm before the real work begins.',
            code: {
              lang: 'javascript',
              text:
                '// nested\nfunction price(user) {\n  if (user) {\n    if (user.active) {\n      if (user.plan) {\n        return user.plan.price;\n      }\n    }\n  }\n  return 0;\n}\n\n// flat\nfunction price(user) {\n  if (!user) return 0;\n  if (!user.active) return 0;\n  if (!user.plan) return 0;\n  return user.plan.price;\n}'
            }
          }
        ]
      },
      {
        id: 'control-flow/loops',
        title: 'Loops and iteration',
        summary: 'for, while, do…while, for…of, for…in, break, continue and labels — and when each one is wrong.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['for / while', 'O(n) iterations'],
            ['for...of', 'iterator protocol'],
            ['for...in', 'enumerable keys'],
            ['Nested loop', 'O(n²)']
          ],
          note: 'Use for...of for values, for...in for object keys, and a classic for when you need the index.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The classic for loop',
            body:
              'A <code>for</code> loop has three parts: initialisation, condition and update. It is the most explicit form and the one to use when you need the index, want to step by more than one, or iterate backwards.\n\nKeep the loop body small. If it grows past a screen, extract a function — the loop is not the problem, the body is.',
            code: {
              lang: 'javascript',
              text:
                'for (let i = 0; i < items.length; i++) {\n  console.log(i, items[i]);\n}\n\n// step by two\nfor (let i = 0; i < items.length; i += 2) { /* ... */ }\n\n// backwards\nfor (let i = items.length - 1; i >= 0; i--) { /* ... */ }'
            }
          },
          {
            kind: 'Concept',
            title: 'while and do…while',
            body:
              '<code>while</code> checks the condition before each iteration — use it when you do not know the count in advance. <code>do…while</code> runs the body once before checking, which suits “read at least once” loops such as prompting or reading a stream.\n\nAlways make sure something inside the loop moves the condition toward false. An infinite loop freezes the page, not just the function.',
            code: {
              lang: 'javascript',
              text:
                'let n = 1;\nwhile (n < 100) {\n  n *= 2;\n}\n\nlet input;\ndo {\n  input = read();\n} while (input !== "quit");\n\n// halving: log2(n) iterations\nlet size = 1024;\nwhile (size > 1) size = Math.floor(size / 2);'
            }
          },
          {
            kind: 'Concept',
            title: 'for…of versus for…in',
            body:
              '<code>for…of</code> walks <strong>values</strong> using the iterator protocol. It works on arrays, strings, Maps, Sets, generators and anything with <code>Symbol.iterator</code>.\n\n<code>for…in</code> walks <strong>enumerable string keys</strong>, including inherited ones. It is designed for plain objects, not arrays: on an array you get index strings, and inherited properties can appear. Use <code>Object.keys</code> if you want only own keys.',
            code: {
              lang: 'javascript',
              text:
                'for (const value of [10, 20]) console.log(value);\nfor (const ch of "abc") console.log(ch);\nfor (const [key, value] of new Map([["a", 1]])) {\n  console.log(key, value);\n}\n\nconst obj = { a: 1, b: 2 };\nfor (const key in obj) console.log(key); // "a", "b"\n\nfor (const key of Object.keys(obj)) console.log(key);'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: '<code>for…in</code> on an array gives you strings and can include extra properties. Use <code>for…of</code> or a classic index loop.'
            }
          },
          {
            kind: 'Concept',
            title: 'break, continue and labels',
            body:
              '<code>break</code> leaves the nearest loop. <code>continue</code> skips to the next iteration. To leave an outer loop from inside an inner one, label the outer loop and <code>break label</code>.\n\nLabels are rare and easy to misuse, but for nested searches they are clearer than a boolean flag.',
            code: {
              lang: 'javascript',
              text:
                'outer: for (let i = 0; i < grid.length; i++) {\n  for (let j = 0; j < grid[i].length; j++) {\n    if (grid[i][j] === target) {\n      console.log("found", i, j);\n      break outer;\n    }\n  }\n}\n\nfor (const n of nums) {\n  if (n % 2 === 0) continue; // skip evens\n  total += n;\n}'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'functions-scope',
    track: 'JavaScript',
    num: '04',
    title: 'Functions, Scope & this',
    tier: 'Beginner',
    blurb: 'Declarations, arrows, closures, the module pattern, and the five rules that decide what this means.',
    lessons: [
      {
        id: 'functions-scope/declarations',
        title: 'Declarations, expressions and arrows',
        summary: 'How the three function forms differ, and how parameters, defaults, rest and spread actually work.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Call overhead', 'negligible'],
            ['Default params', 'evaluated per call'],
            ['Arrow functions', 'no own this'],
            ['Rest params', 'real array']
          ],
          note: 'Arrow functions are shorter, but they are not a drop-in replacement: no this, no arguments, no new.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Three forms, one idea',
            body:
              'A function declaration is hoisted and can be called before its definition. A function expression is a value assigned to a variable, so it follows that variable’s rules. An arrow function is a compact expression with lexical <code>this</code>.\n\nAll three are objects. You can pass them, return them, store them in arrays and attach properties to them.',
            code: {
              lang: 'javascript',
              text:
                'function add(a, b) {\n  return a + b;\n}\n\nconst subtract = function (a, b) {\n  return a - b;\n};\n\nconst multiply = (a, b) => a * b;\nconst square = (n) => n * n;\nconst makeUser = (name) => ({ name }); // parentheses for an object\n\nadd(2, 3); // 5'
            }
          },
          {
            kind: 'Concept',
            title: 'Defaults, rest and spread',
            body:
              'Default parameters are evaluated on every call, left to right, and can refer to earlier parameters. A default only applies when the argument is <code>undefined</code> — passing <code>null</code> does not trigger it.\n\nThe rest parameter collects the remaining arguments into a real array. Spread does the opposite: it expands an iterable into arguments or elements.',
            code: {
              lang: 'javascript',
              text:
                'function greet(name = "friend", greeting = "Hello") {\n  return greeting + ", " + name;\n}\n\ngreet();            // "Hello, friend"\ngreet(undefined, "Hi"); // "Hi, friend"\ngreet(null);        // "Hello, null"\n\nfunction sum(...nums) {\n  return nums.reduce((a, b) => a + b, 0);\n}\n\nsum(...[1, 2, 3]); // 6\nMath.max(...values);'
            }
          },
          {
            kind: 'Concept',
            title: 'What arrows do not have',
            body:
              'An arrow function has no own <code>this</code>, no <code>arguments</code> object, no <code>super</code> and no <code>prototype</code>. It cannot be used with <code>new</code>. Those are not limitations to work around; they are the point.\n\nUse arrows for callbacks and small transforms. Use declarations or methods when you need a named function, recursion, hoisting, or a dynamic <code>this</code>.',
            code: {
              lang: 'javascript',
              text:
                'const obj = {\n  value: 42,\n  regular() { return this.value; },\n  arrow: () => this.value // not obj.value\n};\n\nobj.regular(); // 42\nobj.arrow();   // undefined (module scope)\n\nfunction count() {\n  return arguments.length;\n}\ncount(1, 2, 3); // 3'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'An arrow method in an object literal captures the outer <code>this</code>, which is rarely the object. Use a method shorthand instead.'
            }
          },
          {
            kind: 'Concept',
            title: 'Functions are values',
            body:
              'Because functions are first-class, you can build behaviour out of small pieces: pass a comparator to <code>sort</code>, a predicate to <code>filter</code>, a callback to <code>addEventListener</code>. This is the foundation of every functional pattern later in the course.\n\nName functions even when they are short. A stack trace full of anonymous arrows tells you nothing.',
            code: {
              lang: 'javascript',
              text:
                'const byAge = (a, b) => a.age - b.age;\nusers.sort(byAge);\n\nfunction makeLogger(prefix) {\n  return function log(message) {\n    console.log(prefix + ": " + message);\n  };\n}\n\nconst warn = makeLogger("WARN");\nwarn("disk almost full");'
            }
          }
        ]
      },
      {
        id: 'functions-scope/closures',
        title: 'Scope and closures',
        summary: 'Lexical scope, private state, the loop-capture bug, and what closures cost in memory.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Closure read/write', 'O(1)'],
            ['Captured variables', 'kept alive'],
            ['IIFE', 'one scope'],
            ['Currying', 'one function per arg']
          ],
          note: 'A closure is a function plus the scope it was created in. Every callback you write is probably one.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Scope is decided where code is written',
            body:
              'JavaScript uses <strong>lexical scope</strong>: a function can see variables from the scopes that physically contain it, not from where it is called. Lookup walks outward until it finds the name or reaches the global scope.\n\nThat is why a function returned from another function still remembers the outer variables. It carries the environment with it.',
            code: {
              lang: 'javascript',
              text:
                'const greeting = "hello";\n\nfunction outer() {\n  const name = "Ada";\n\n  function inner() {\n    return greeting + ", " + name; // both visible\n  }\n  return inner;\n}\n\nconst fn = outer();\nfn(); // "hello, Ada" — name is still alive'
            }
          },
          {
            kind: 'Concept',
            title: 'A closure is private state',
            body:
              'Return a function that reads and writes a local variable and you have a counter that nothing else can touch. This is the classic module pattern, and it is still the clearest way to explain closures.\n\nThe variable is not copied into the function. Both the getter and the setter share the same binding, which is why the count persists between calls.',
            code: {
              lang: 'javascript',
              text:
                'function makeCounter() {\n  let count = 0;\n  return {\n    increment() { count++; },\n    value() { return count; }\n  };\n}\n\nconst counter = makeCounter();\ncounter.increment();\ncounter.increment();\ncounter.value(); // 2\n// count is not reachable from outside'
            },
            viz: {
              type: 'cells',
              items: [
                { value: 'count = 2', label: 'closure scope', state: 'active' },
                { value: 'increment()', label: 'shares binding' },
                { value: 'value()', label: 'shares binding' }
              ],
              caption: 'Both methods close over the same count variable.'
            }
          },
          {
            kind: 'Concept',
            title: 'The loop-capture bug',
            body:
              'Closures capture the binding, not a snapshot of the value. With <code>var</code>, there is one binding for the whole function, so every callback sees the final value. With <code>let</code>, each iteration gets a fresh binding.\n\nIf you must use <code>var</code>, create a new scope per iteration with an IIFE — or, better, switch to <code>let</code>.',
            code: {
              lang: 'javascript',
              text:
                'for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i)); // 3, 3, 3\n}\n\nfor (let i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i)); // 0, 1, 2\n}\n\n// ES5 workaround\nfor (var j = 0; j < 3; j++) {\n  (function (n) {\n    setTimeout(() => console.log(n));\n  })(j);\n}'
            },
            callout: {
              kind: 'tip',
              label: 'Mental model',
              text: 'Ask “which binding does this function close over?”, not “what was the value when I wrote it?”.'
            }
          },
          {
            kind: 'Concept',
            title: 'Currying and partial application',
            body:
              'A curried function takes one argument at a time and returns a function until it has enough. Partial application fixes some arguments now and supplies the rest later. Both are built from closures and both make small reusable functions out of general ones.\n\nClosures keep captured values alive, so avoid capturing huge structures in long-lived callbacks.',
            code: {
              lang: 'javascript',
              text:
                'const curry = (fn) =>\n  function curried(...args) {\n    if (args.length >= fn.length) return fn(...args);\n    return (...more) => curried(...args, ...more);\n  };\n\nconst add = curry((a, b, c) => a + b + c);\nadd(1)(2)(3);   // 6\nadd(1, 2)(3);   // 6\n\nconst multiplyBy = (factor) => (n) => n * factor;\nconst double = multiplyBy(2);\ndouble(21); // 42'
            }
          }
        ]
      },
      {
        id: 'functions-scope/this-and-binding',
        title: 'this, call, apply and bind',
        summary: 'The five ways this is set, how to borrow methods, and why callbacks lose their object.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Method call', 'this = receiver'],
            ['Plain call', 'undefined in strict'],
            ['Arrow', 'lexical this'],
            ['bind', 'returns a copy']
          ],
          note: 'this is decided by how a function is called, not where it is defined — except for arrows.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The call site decides',
            body:
              'When you call <code>obj.method()</code>, <code>this</code> is <code>obj</code>. When you call a plain function, <code>this</code> is <code>undefined</code> in strict mode (the global object in sloppy mode). With <code>new</code>, it is the fresh object. With <code>call</code>, <code>apply</code> or <code>bind</code>, you choose it explicitly.\n\nArrow functions ignore all of that and use the <code>this</code> of the enclosing scope.',
            viz: {
              type: 'table',
              head: ['Call form', 'this'],
              rows: [
                ['obj.method()', 'obj'],
                ['fn()', 'undefined (strict)'],
                ['new Fn()', 'the new instance'],
                ['fn.call(x)', 'x'],
                ['fn.bind(x)()', 'x'],
                ['arrow()', 'enclosing this']
              ],
              caption: 'Same function, different call, different this.'
            }
          },
          {
            kind: 'Concept',
            title: 'Losing this in a callback',
            body:
              'Passing a method as a callback detaches it from its object. The function is the same, but the call site is now plain, so <code>this</code> is lost.\n\nFix it with <code>bind</code>, an arrow wrapper, or by passing a function that calls the method on the object. Binding once in the constructor is the classic class solution.',
            code: {
              lang: 'javascript',
              text:
                'const timer = {\n  seconds: 0,\n  start() {\n    setInterval(this.tick, 1000); // this is lost\n  },\n  tick() { this.seconds++; }\n};\n\n// fixes\nsetInterval(() => this.tick(), 1000);\nsetInterval(this.tick.bind(this), 1000);\n\nclass Clock {\n  seconds = 0;\n  tick = () => { this.seconds++; }; // bound by the arrow field\n}'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: '<code>setTimeout(obj.method, 0)</code> does not keep <code>obj</code>. The method is called with <code>this === undefined</code>.'
            }
          },
          {
            kind: 'Concept',
            title: 'call, apply and bind',
            body:
              '<code>call</code> invokes immediately with arguments listed. <code>apply</code> invokes immediately with an array of arguments. <code>bind</code> returns a new function with <code>this</code> fixed and optionally some arguments pre-filled.\n\nThey are also how you borrow a method from another object — for example, using an array method on an array-like value.',
            code: {
              lang: 'javascript',
              text:
                'function introduce(greeting, punctuation) {\n  return greeting + ", " + this.name + punctuation;\n}\n\nconst ada = { name: "Ada" };\n\nintroduce.call(ada, "Hello", "!"); // "Hello, Ada!"\nintroduce.apply(ada, ["Hi", "."]);  // "Hi, Ada."\n\nconst helloAda = introduce.bind(ada, "Hello");\nhelloAda("?"); // "Hello, Ada?"\n\nconst max = Math.max.apply(null, [3, 9, 4]); // 9'
            }
          },
          {
            kind: 'Concept',
            title: 'Methods, classes and borrowing',
            body:
              'In a class, methods live on the prototype and get <code>this</code> from the instance that calls them. Extracting one still loses the instance. Arrow class fields are per-instance functions bound at construction — convenient for handlers, slightly more memory per object.\n\nPrefer clarity: bind once where the handler is registered, or wrap the call in an arrow at the call site.',
            code: {
              lang: 'javascript',
              text:
                'class Button {\n  label = "Save";\n\n  handle() {\n    console.log(this.label);\n  }\n}\n\nconst b = new Button();\nb.handle();                 // "Save"\nconst fn = b.handle;\nfn();                       // TypeError: this is undefined\n\nconst bound = b.handle.bind(b);\nbound();                    // "Save"'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'objects-prototypes',
    track: 'JavaScript',
    num: '05',
    title: 'Objects & Prototypes',
    tier: 'Intermediate',
    blurb: 'Property access, descriptors, getters, symbols, the prototype chain and classes done properly.',
    lessons: [
      {
        id: 'objects-prototypes/objects',
        title: 'Objects and property access',
        summary: 'Literals, computed keys, copying, optional access, and the difference between a reference and a clone.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['obj.key', 'O(1)'],
            ['in / delete', 'O(1) average'],
            ['Spread clone', 'shallow, O(keys)'],
            ['structuredClone', 'deep, O(size)']
          ],
          note: 'Object keys are strings or symbols. Everything else is converted to a string.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Literals and access',
            body:
              'An object literal is a set of key–value pairs. Use dot access when the key is a fixed identifier and bracket access when it is computed or contains unusual characters. Missing properties return <code>undefined</code>; they do not throw.\n\nShorthand and computed keys keep object construction readable.',
            code: {
              lang: 'javascript',
              text:
                'const name = "Ada";\nconst key = "role";\n\nconst user = {\n  name,                 // shorthand\n  [key]: "engineer",    // computed\n  greet() { return "hi"; }\n};\n\nuser.name;      // "Ada"\nuser["role"];   // "engineer"\nuser.missing;   // undefined\n"name" in user; // true\n\nconst field = "name";\nuser[field];    // "Ada"'
            }
          },
          {
            kind: 'Concept',
            title: 'References, copies and clones',
            body:
              'Assigning an object copies the reference. To copy the top level, use spread or <code>Object.assign</code> — but nested objects are still shared. For a real deep copy, use <code>structuredClone</code>.\n\n<code>structuredClone</code> handles arrays, Maps, Sets, Dates and typed arrays, but not functions, class prototypes or DOM nodes.',
            code: {
              lang: 'javascript',
              text:
                'const original = { name: "Ada", tags: ["math"] };\nconst shallow = { ...original };\nshallow.tags.push("code");\noriginal.tags; // ["math", "code"] — shared!\n\nconst deep = structuredClone(original);\ndeep.tags.push("art");\noriginal.tags; // ["math", "code"]\n\nJSON.parse(JSON.stringify(original)); // loses Dates, Maps, undefined'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'JSON cloning silently drops <code>undefined</code>, functions and symbols, and turns Dates into strings.'
            }
          },
          {
            kind: 'Concept',
            title: 'Checking and removing keys',
            body:
              '<code>"key" in obj</code> checks the object and its prototype chain. <code>Object.hasOwn(obj, "key")</code> checks only the object itself, which is usually what you want. Reading a missing key gives <code>undefined</code>, so use <code>in</code> or <code>hasOwn</code> when <code>undefined</code> is a valid value.\n\n<code>delete</code> removes a property. It is slower than setting it to <code>undefined</code> because it changes the object’s shape, and engines optimise for stable shapes.',
            code: {
              lang: 'javascript',
              text:
                'const obj = { a: undefined };\n\n"a" in obj;              // true\nobj.a === undefined;     // true\nObject.hasOwn(obj, "a"); // true\nObject.hasOwn(obj, "toString"); // false (inherited)\n\ndelete obj.a;\n"a" in obj; // false\n\n// prefer a new object over delete in hot code\nconst { a, ...rest } = obj;'
            }
          },
          {
            kind: 'Concept',
            title: 'Optional access and defaults',
            body:
              '<code>obj?.key</code> returns <code>undefined</code> instead of throwing when <code>obj</code> is nullish. Combine it with <code>??</code> to supply a default only when the value is truly missing.\n\nDo not chain <code>?.</code> everywhere by reflex. If a value is required by your design, a thrown error is the correct feedback.',
            code: {
              lang: 'javascript',
              text:
                'const config = { server: { port: 8080 } };\n\nconfig.server?.port;      // 8080\nconfig.client?.port;      // undefined\nconfig.client?.port ?? 3000; // 3000\n\nconst users = [{ name: "Ada" }];\nusers[0]?.name;           // "Ada"\nusers[5]?.name;           // undefined'
            }
          }
        ]
      },
      {
        id: 'objects-prototypes/descriptors',
        title: 'Descriptors, getters and symbols',
        summary: 'Property flags, computed accessors, immutability, and the keys most people never see.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['defineProperty', 'O(1)'],
            ['Getter call', 'O(1) + body'],
            ['freeze', 'shallow'],
            ['Symbol key', 'unique, hidden-ish']
          ],
          note: 'A getter is a function that looks like a property. It runs on every read — keep it cheap.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Every property has flags',
            body:
              'A property is more than a value. It has <code>writable</code> (can it change), <code>enumerable</code> (does it show up in loops and <code>Object.keys</code>) and <code>configurable</code> (can it be deleted or redefined). Normal assignment creates all three as true.\n\n<code>Object.defineProperty</code> lets you control them, which is how libraries build read-only and hidden properties.',
            code: {
              lang: 'javascript',
              text:
                'const obj = {};\n\nObject.defineProperty(obj, "id", {\n  value: 42,\n  writable: false,\n  enumerable: false,\n  configurable: false\n});\n\nobj.id = 99;        // silently ignored (throws in strict)\nObject.keys(obj);   // [] — not enumerable\n\nObject.getOwnPropertyDescriptor(obj, "id");\n// { value: 42, writable: false, enumerable: false, configurable: false }'
            }
          },
          {
            kind: 'Concept',
            title: 'Getters and setters',
            body:
              'Accessors run code on read or write while looking like a plain property. Use them for derived values, validation, or lazy computation. Do not use them to hide expensive work or surprising side effects.\n\nA setter that silently ignores invalid input is a debugging trap; throw or normalise instead.',
            code: {
              lang: 'javascript',
              text:
                'const person = {\n  first: "Ada",\n  last: "Lovelace",\n\n  get fullName() {\n    return this.first + " " + this.last;\n  },\n\n  set fullName(value) {\n    const [first, last] = value.split(" ");\n    this.first = first;\n    this.last = last;\n  }\n};\n\nperson.fullName;          // "Ada Lovelace"\nperson.fullName = "Alan Turing";\nperson.first;             // "Alan"'
            }
          },
          {
            kind: 'Concept',
            title: 'Freezing and sealing',
            body:
              '<code>Object.freeze</code> makes an object’s properties non-writable and non-configurable. <code>Object.seal</code> prevents adding or removing properties but allows changing existing values. Both are <strong>shallow</strong>: nested objects remain mutable.\n\nFreezing is useful for constants and configuration. It is not a security boundary, and it can deoptimise code that mutates hot objects.',
            code: {
              lang: 'javascript',
              text:
                'const config = Object.freeze({ port: 8080 });\nconfig.port = 3000; // ignored (throws in strict)\n\nconst sealed = Object.seal({ count: 0 });\nsealed.count = 1;    // allowed\nsealed.extra = 2;    // ignored\n\ndelete sealed.count; // ignored\n\nObject.isFrozen(config); // true\n\n// deep freeze needs a walk\nfunction deepFreeze(obj) {\n  for (const value of Object.values(obj)) {\n    if (value && typeof value === "object") deepFreeze(value);\n  }\n  return Object.freeze(obj);\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Symbols and well-known keys',
            body:
              'A symbol is a unique primitive, often used as a property key that cannot collide with string keys. Symbols are skipped by <code>JSON.stringify</code> and by <code>for…in</code>, though <code>Object.getOwnPropertySymbols</code> can find them.\n\nJavaScript uses well-known symbols to hook into language behaviour: <code>Symbol.iterator</code> for iteration, <code>Symbol.toPrimitive</code> for conversion, <code>Symbol.toStringTag</code> for the label in <code>Object.prototype.toString</code>.',
            code: {
              lang: 'javascript',
              text:
                'const id = Symbol("id");\nconst user = { name: "Ada", [id]: 1 };\n\nuser[id];        // 1\nObject.keys(user); // ["name"]\n\nconst range = {\n  from: 1,\n  to: 3,\n  [Symbol.iterator]() {\n    let current = this.from;\n    const last = this.to;\n    return {\n      next: () => current <= last\n        ? { value: current++, done: false }\n        : { value: undefined, done: true }\n    };\n  }\n};\n\n[...range]; // [1, 2, 3]'
            }
          }
        ]
      },
      {
        id: 'objects-prototypes/prototypes-and-classes',
        title: 'Prototypes and classes',
        summary: 'How inheritance really works, what class syntax adds, and when a factory is the better tool.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Property lookup', 'walks the chain'],
            ['Method sharing', 'one copy'],
            ['instanceof', 'walks the chain'],
            ['Class fields', 'per instance']
          ],
          note: 'Classes are syntax over prototypes. Methods are shared; fields are created per instance.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The prototype chain',
            body:
              'Every object has an internal link to a prototype. Reading a missing property walks that link until it finds the key or reaches <code>null</code>. That is how arrays share <code>map</code> and objects share <code>toString</code>: one method on a shared prototype, not a copy per object.\n\n<code>Object.getPrototypeOf(obj)</code> reads the link. <code>Object.create(proto)</code> creates an object with a chosen prototype.',
            code: {
              lang: 'javascript',
              text:
                'const animal = {\n  speak() { return this.name + " makes a sound"; }\n};\n\nconst dog = Object.create(animal);\ndog.name = "Rex";\ndog.speak(); // "Rex makes a sound"\n\nObject.getPrototypeOf(dog) === animal; // true\nObject.getPrototypeOf(animal) === Object.prototype; // true\nObject.getPrototypeOf(Object.prototype); // null'
            },
            viz: {
              type: 'table',
              head: ['Object', 'Own properties', 'Inherited'],
              rows: [
                ['dog', 'name', 'speak'],
                ['animal', 'speak', 'toString, hasOwnProperty'],
                ['Object.prototype', 'toString, ...', '—']
              ],
              caption: 'Lookup stops at the first match.'
            }
          },
          {
            kind: 'Concept',
            title: 'Constructors before classes',
            body:
              'A constructor function sets properties on <code>this</code> and puts shared methods on its <code>prototype</code>. <code>new</code> creates an object, links it to that prototype, runs the function and returns the object.\n\nYou will meet this pattern in older code and in interview questions. The class syntax in the next step does exactly the same thing with clearer rules.',
            code: {
              lang: 'javascript',
              text:
                'function User(name) {\n  this.name = name;\n}\n\nUser.prototype.greet = function () {\n  return "hi " + this.name;\n};\n\nconst ada = new User("Ada");\nada.greet(); // "hi Ada"\nada instanceof User; // true\n\n// forgetting new:\n// User("Bob") sets a global name in sloppy mode'
            }
          },
          {
            kind: 'Concept',
            title: 'Classes: inheritance, static, private',
            body:
              '<code>class</code> is strict by default and cannot be called without <code>new</code>. <code>extends</code> sets up the prototype chain; <code>super()</code> calls the parent constructor and must run before <code>this</code>. Methods go on the prototype, static members on the class itself.\n\n<code>#field</code> is truly private: not accessible outside the class body, not even with bracket access. That is stronger than the old underscore convention.',
            code: {
              lang: 'javascript',
              text:
                'class Shape {\n  #name;\n\n  constructor(name) {\n    this.#name = name;\n  }\n\n  get name() { return this.#name; }\n\n  area() { return 0; }\n\n  static create(name) {\n    return new Shape(name);\n  }\n}\n\nclass Circle extends Shape {\n  constructor(radius) {\n    super("circle");\n    this.radius = radius;\n  }\n\n  area() { return Math.PI * this.radius ** 2; }\n}\n\nconst c = new Circle(2);\nc.name;        // "circle"\nc.area();      // 12.566...\nc instanceof Shape; // true'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Class methods are not bound. Passing <code>c.area</code> as a callback loses <code>this</code> unless you bind it or wrap it in an arrow.'
            }
          },
          {
            kind: 'Concept',
            title: 'Classes or factories?',
            body:
              'Use a class when you need many instances with shared behaviour, <code>instanceof</code>, or a clear inheritance relationship. Use a factory function when you only need an object, when you want private state without <code>#</code>, or when composition is a better fit than inheritance.\n\nPrefer composition: “has a” usually ages better than “is a”. Deep hierarchies are hard to change.',
            viz: {
              type: 'table',
              head: ['Need', 'Prefer'],
              rows: [
                ['Many similar objects', 'class'],
                ['Private state + simple API', 'factory closure'],
                ['Shared methods, no inheritance', 'Object.create or class'],
                ['Mix behaviours', 'composition'],
                ['One-off config object', 'plain literal']
              ],
              caption: 'Both are objects. Pick the shape that matches the problem.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'builtins',
    track: 'JavaScript',
    num: '06',
    title: 'Built-in Data Types',
    tier: 'Intermediate',
    blurb: 'Numbers and precision, strings and Unicode, regular expressions, arrays, Map/Set, dates, JSON and destructuring.',
    lessons: [
      {
        id: 'builtins/numbers',
        title: 'Numbers, Math and BigInt',
        summary: 'Why 0.1 + 0.2 is not 0.3, how to compare floats, and when to reach for BigInt.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Number', '64-bit float'],
            ['Safe integers', '±2⁵³ − 1'],
            ['BigInt', 'arbitrary precision'],
            ['Math.*', 'O(1)']
          ],
          note: 'JavaScript has one number type for integers and decimals. It is a 64-bit floating-point value.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'One number type, binary fractions',
            body:
              'Every <code>number</code> is an IEEE-754 double. Integers are exact up to 2⁵³ − 1. Fractions are stored in binary, and most decimal fractions cannot be represented exactly, so tiny errors appear.\n\nThat is not a JavaScript bug; every language using doubles behaves the same way.',
            code: {
              lang: 'javascript',
              text:
                '0.1 + 0.2;            // 0.30000000000000004\n0.1 + 0.2 === 0.3;    // false\n\nNumber.MAX_SAFE_INTEGER; // 9007199254740991\n2 ** 53 === 2 ** 53 + 1; // true — precision lost\n\n// compare floats with a tolerance\nMath.abs(a - b) < Number.EPSILON;'
            },
            callout: {
              kind: 'tip',
              label: 'Money',
              text: 'Store cents as integers, not dollars as floats. It removes the entire class of rounding surprises.'
            }
          },
          {
            kind: 'Concept',
            title: 'Math and rounding',
            body:
              '<code>Math.round</code> rounds half up, <code>Math.floor</code> down, <code>Math.ceil</code> up and <code>Math.trunc</code> toward zero. For negative numbers they differ, so pick deliberately.\n\n<code>Math.random()</code> returns a value in [0, 1). For an integer from 0 to n−1, floor it after multiplying. For a random integer in a range, shift and add.',
            code: {
              lang: 'javascript',
              text:
                'Math.floor(2.9);  // 2\nMath.ceil(2.1);   // 3\nMath.round(2.5);  // 3\nMath.trunc(-2.9); // -2\nMath.floor(-2.9); // -3\n\nMath.max(1, 9, 4); // 9\nMath.min(...values);\nMath.abs(-5);      // 5\nMath.pow(2, 10);   // 1024\n\nconst dice = Math.floor(Math.random() * 6) + 1;\nconst between = (min, max) =>\n  Math.floor(Math.random() * (max - min + 1)) + min;'
            }
          },
          {
            kind: 'Concept',
            title: 'Parsing and formatting',
            body:
              '<code>parseInt</code> reads until the first invalid character and always needs a radix. <code>Number</code> is stricter: it rejects trailing junk. <code>toFixed</code> returns a string with a fixed number of decimals.\n\nFor display, <code>Intl.NumberFormat</code> handles thousands separators, currency and locale rules without hand-rolled string code.',
            code: {
              lang: 'javascript',
              text:
                'parseInt("42px", 10);   // 42\nparseInt("0x10", 16);   // 16\nNumber("42px");         // NaN\nNumber("42");           // 42\n(3.14159).toFixed(2);   // "3.14"\n\nnew Intl.NumberFormat("en-US", {\n  style: "currency",\n  currency: "USD"\n}).format(1234.5); // "$1,234.50"\n\n(1234567).toLocaleString("en-US"); // "1,234,567"'
            }
          },
          {
            kind: 'Concept',
            title: 'BigInt when 64 bits is not enough',
            body:
              'A BigInt is written with an <code>n</code> suffix and has arbitrary precision. It is exact for huge integers, but it is slower and cannot be mixed with regular numbers in arithmetic.\n\nUse BigInt for IDs, cryptography, large counters and exact integer math. Keep Number for measurements, graphics and anything involving fractions.',
            code: {
              lang: 'javascript',
              text:
                'const big = 9007199254740993n;\nbig + 1n;        // 9007199254740994n\nbig * 2n;\n\n// big + 1;      // TypeError: cannot mix BigInt and Number\nbig + BigInt(1);\nNumber(big);     // may lose precision\n\n10n / 3n;        // 3n — integer division\n10n % 3n;        // 1n'
            }
          }
        ]
      },
      {
        id: 'builtins/strings-and-regex',
        title: 'Strings, Unicode and regex',
        summary: 'Immutable text, code points versus code units, and regular expressions that do not fight you.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Index / length', 'O(1)'],
            ['slice / concat', 'O(n)'],
            ['Regex search', 'pattern dependent'],
            ['Split + join', 'O(n)']
          ],
          note: 'Strings are immutable and indexed by UTF-16 code units, not by user-perceived characters.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The string toolbox',
            body:
              'The methods you will use daily: <code>slice</code>, <code>substring</code>, <code>includes</code>, <code>startsWith</code>, <code>endsWith</code>, <code>indexOf</code>, <code>toUpperCase</code>, <code>trim</code>, <code>split</code>, <code>replace</code>, <code>padStart</code> and <code>repeat</code>.\n\nAll of them return new strings. None of them mutate. Negative indexes work in <code>slice</code> and <code>at</code>, not in <code>substring</code>.',
            code: {
              lang: 'javascript',
              text:
                '"  Ada Lovelace  ".trim();       // "Ada Lovelace"\n"algorithm".slice(0, 5);        // "algor"\n"algorithm".slice(-4);          // "rithm"\n"abc".includes("b");            // true\n"a,b,c".split(",");             // ["a", "b", "c"]\n"abc".at(-1);                   // "c"\n"7".padStart(3, "0");           // "007"\n"ab".repeat(3);                 // "ababab"\n"Hello".replace("H", "J");      // "Jello"'
            }
          },
          {
            kind: 'Concept',
            title: 'Template literals',
            body:
              'Template literals use backticks and interpolate expressions with <code>${...}</code>. They can span lines, which removes most string concatenation.\n\nTagged templates pass the literal parts and the interpolated values to a function separately — the mechanism behind many styling and SQL helpers. Treat interpolated values as data, never as trusted code.',
            code: {
              lang: 'javascript',
              text:
                'const user = { name: "Ada", score: 9 };\n\nconst line = user.name + " scored " + user.score;\nconst better = user.name + " scored " + user.score + "/10";\n\n// multi-line\nconst html =\n  "<article>\n" +\n  "  <h2>" + user.name + "</h2>\n" +\n  "</article>";\n\n// interpolation (in a real file, backticks)\n// const html = `<h2>${user.name}</h2>`;'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Never build HTML by interpolating user input. Use <code>textContent</code> or a sanitizer to avoid injection.'
            }
          },
          {
            kind: 'Concept',
            title: 'Code units, code points and graphemes',
            body:
              "<code>length</code> counts UTF-16 code units. An emoji outside the basic plane takes two units, so <code>\"😀\".length</code> is 2. Iterating with <code>for…of</code> or spreading gives code points instead.\n\nEven code points are not user-perceived characters: an emoji with a skin tone or a family is a sequence of code points joined by zero-width joiners. For careful text work, use <code>Intl.Segmenter</code>.",
            code: {
              lang: 'javascript',
              text:
                "\"😀\".length;        // 2\n[...\"😀\"].length;   // 1\n\n\"A\".codePointAt(0);          // 65\nString.fromCodePoint(128512); // \"😀\"\n\n\"é\" === \"e\\u0301\";  // false — composed vs decomposed\n\"é\".normalize(\"NFC\") === \"e\\u0301\".normalize(\"NFC\"); // true\n\nconst segmenter = new Intl.Segmenter(\"en\", { granularity: \"grapheme\" });\n[...segmenter.segment(\"👨‍👩‍👧\")].length; // 1"
            }
          },
          {
            kind: 'Concept',
            title: 'Regular expressions without pain',
            body:
              'A regex is a pattern for matching text. Flags matter: <code>g</code> finds all matches, <code>i</code> ignores case, <code>m</code> makes <code>^</code> and <code>$</code> match per line, <code>u</code> enables Unicode mode, <code>s</code> lets <code>.</code> match newlines.\n\nUse <code>test</code> for a boolean, <code>match</code>/<code>matchAll</code> for results, <code>replace</code> for substitution, <code>split</code> for tokenising. Prefer string methods when you do not need a pattern.',
            code: {
              lang: 'javascript',
              text:
                "const re = /(\\d{4})-(\\d{2})-(\\d{2})/;\nre.test(\"2027-01-01\");        // true\n\"2027-01-01\".match(re);       // [\"2027-01-01\", \"2027\", \"01\", \"01\"]\n\nconst date = /(?<year>\\d{4})-(?<month>\\d{2})/;\n\"2027-05-09\".match(date).groups.year; // \"2027\"\n\n\"a1 b2 c3\".replace(/\\d/g, \"#\"); // \"a# b# c#\"\n\"a1 b2\".matchAll(/([a-z])(\\d)/g);\n\n// escaping user input before building a pattern\nconst escaped = input.replace(/[.*+?^${}()|[\\]\\\\]/g, \"\\\\$&\");"
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A global regex keeps <code>lastIndex</code> between <code>test</code> calls. Reusing one can make alternating calls return true and false.'
            }
          }
        ]
      },
      {
        id: 'builtins/arrays-collections',
        title: 'Arrays, Map and Set',
        summary: 'The array methods worth knowing cold, and the collections that beat plain objects.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['map / filter', 'O(n)'],
            ['sort', 'O(n log n)'],
            ['Map get / set', 'O(1) average'],
            ['Set has', 'O(1) average']
          ],
          note: 'Mutating methods change the array; copying methods return a new one. Know which is which.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The methods you should not have to look up',
            body:
              'Transform with <code>map</code>, keep with <code>filter</code>, collapse with <code>reduce</code>, find with <code>find</code>/<code>findIndex</code>/<code>findLast</code>, test with <code>some</code>/<code>every</code>. Add <code>flat</code>, <code>flatMap</code>, <code>at</code>, <code>fill</code> and <code>Array.from</code>.\n\n<code>sort</code>, <code>reverse</code>, <code>splice</code>, <code>push</code>, <code>pop</code>, <code>shift</code> and <code>unshift</code> mutate. <code>slice</code>, <code>concat</code>, <code>map</code>, <code>filter</code> and <code>toSorted</code> return new arrays.',
            code: {
              lang: 'javascript',
              text:
                'const nums = [3, 1, 4, 1, 5];\n\nnums.map((n) => n * 2);\nnums.filter((n) => n > 2);\nnums.reduce((sum, n) => sum + n, 0);\nnums.find((n) => n > 3);       // 4\nnums.some((n) => n === 5);     // true\nnums.every((n) => n > 0);      // true\nnums.at(-1);                   // 5\n\n[[1], [2, 3]].flat();          // [1, 2, 3]\nnums.toSorted((a, b) => a - b); // copy, sorted\nnums.slice(1, 3);              // copy of a range'
            }
          },
          {
            kind: 'Concept',
            title: 'Map beats object for dynamic keys',
            body:
              'A <code>Map</code> keeps insertion order, allows any key type (objects, functions, numbers without string conversion), has a <code>size</code> property, and is safe from prototype pollution. Use a plain object for fixed, known fields or when you need JSON.\n\n<code>Object.fromEntries</code> and <code>[...map]</code> convert between the two.',
            code: {
              lang: 'javascript',
              text:
                'const counts = new Map();\ncounts.set("a", 1);\ncounts.get("a");     // 1\ncounts.has("a");     // true\ncounts.size;         // 1\n\nfor (const [key, value] of counts) {\n  console.log(key, value);\n}\n\nconst keyed = new Map();\nconst objKey = {};\nkeyed.set(objKey, "metadata"); // works — objects as keys\n\nObject.fromEntries(counts); // { a: 1 }'
            },
            viz: {
              type: 'table',
              head: ['Need', 'Object', 'Map'],
              rows: [
                ['String keys only', 'fine', 'fine'],
                ['Any key type', 'coerced', 'yes'],
                ['Frequent add/delete', 'slower', 'designed for it'],
                ['Insertion order', 'mostly', 'guaranteed'],
                ['JSON', 'direct', 'convert first']
              ],
              caption: 'If keys are dynamic, a Map is usually the better fit.'
            }
          },
          {
            kind: 'Concept',
            title: 'Set: membership without scanning',
            body:
              'A <code>Set</code> stores unique values and answers <code>has</code> in constant time. It is the standard fix for duplicate checks and the “scan inside a scan” O(n²) pattern.\n\nSets are iterable in insertion order. Use spread to turn one back into an array, or <code>new Set(array)</code> to deduplicate.',
            code: {
              lang: 'javascript',
              text:
                'const seen = new Set();\nseen.add("a");\nseen.has("a");  // true\nseen.delete("a");\n\nconst unique = [...new Set([1, 2, 2, 3])]; // [1, 2, 3]\n\n// O(n) intersection\nconst a = new Set([1, 2, 3]);\nconst b = new Set([2, 3, 4]);\nconst common = [...a].filter((x) => b.has(x)); // [2, 3]\n\n// O(n) duplicate detection\nconst hasDup = (arr) => new Set(arr).size !== arr.length;'
            }
          },
          {
            kind: 'Concept',
            title: 'Weak collections',
            body:
              '<code>WeakMap</code> and <code>WeakSet</code> hold object keys weakly. When nothing else references the key, the entry disappears. They are not iterable and have no size, which is exactly why they do not leak.\n\nUse a WeakMap for per-object metadata and caches you do not want to own. Use a Map when you need to enumerate the entries.',
            code: {
              lang: 'javascript',
              text:
                'const visited = new WeakSet();\n\nfunction walk(node) {\n  if (visited.has(node)) return;\n  visited.add(node);\n  for (const child of node.children) walk(child);\n}\n\nconst cache = new WeakMap();\nfunction expensive(obj) {\n  if (!cache.has(obj)) cache.set(obj, compute(obj));\n  return cache.get(obj);\n}'
            }
          }
        ]
      },
      {
        id: 'builtins/dates-json-destructuring',
        title: 'Dates, JSON and destructuring',
        summary: 'Time zones, safe serialisation, and the binding syntax that makes data access readable.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Date.now()', 'O(1)'],
            ['JSON parse/stringify', 'O(size)'],
            ['Destructuring', 'O(1) per field'],
            ['Intl format', 'locale data']
          ],
          note: 'A Date is a timestamp plus a time zone interpretation. Store ISO strings or epoch milliseconds, not local strings.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Dates are timestamps',
            body:
              'A <code>Date</code> stores milliseconds since 1970-01-01 UTC. The getters you call decide whether you see UTC or local time. Month numbers are zero-based, which is a permanent source of off-by-one bugs.\n\nFor “now”, use <code>Date.now()</code>. For arithmetic, add milliseconds. For display, use <code>Intl.DateTimeFormat</code>.',
            code: {
              lang: 'javascript',
              text:
                'Date.now();                 // epoch ms\nnew Date("2027-01-01T00:00:00Z"); // UTC ISO\nnew Date(2027, 0, 1);       // local, month 0 = January\n\nconst d = new Date("2027-05-09T12:30:00Z");\nd.getUTCFullYear(); // 2027\nd.getUTCMonth();    // 4 (May)\nd.toISOString();    // "2027-05-09T12:30:00.000Z"\n\nconst later = new Date(d.getTime() + 86_400_000); // +1 day\n\nnew Intl.DateTimeFormat("en-GB", {\n  dateStyle: "medium",\n  timeStyle: "short"\n}).format(d);'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: '<code>new Date("2027-01-01")</code> is parsed as UTC, while <code>new Date("2027-1-1")</code> is local. Prefer the ISO form with an explicit time zone.'
            }
          },
          {
            kind: 'Concept',
            title: 'JSON is not JavaScript',
            body:
              'JSON supports objects, arrays, strings, numbers, booleans and <code>null</code>. It does not support functions, <code>undefined</code>, symbols, BigInt, Dates or circular references.\n\n<code>JSON.stringify</code> accepts a replacer and an indent; <code>JSON.parse</code> accepts a reviver. Use them to handle Dates and to validate shape before trusting data.',
            code: {
              lang: 'javascript',
              text:
                'const user = { name: "Ada", joined: new Date("2027-01-01") };\n\nJSON.stringify(user);\n// {"name":"Ada","joined":"2027-01-01T00:00:00.000Z"}\n\nJSON.stringify(user, ["name"]); // only selected keys\nJSON.stringify(user, null, 2);  // pretty\n\nconst parsed = JSON.parse(\n  "{\"name\":\"Ada\"}",\n  (key, value) => key === "name" ? value.toUpperCase() : value\n);\n\n// circular reference throws\nconst a = {};\na.self = a;\n// JSON.stringify(a); // TypeError'
            }
          },
          {
            kind: 'Concept',
            title: 'Destructuring',
            body:
              'Destructuring binds names from arrays by position and from objects by key. Defaults apply when the value is <code>undefined</code>. Rename with <code>key: newName</code>. Nested patterns work, and rest collects the remainder.\n\nUse it in function parameters to make call sites self-documenting, and to avoid repeating <code>options.x</code> five times.',
            code: {
              lang: 'javascript',
              text:
                'const [first, second = 10, ...rest] = [1, undefined, 3, 4];\n// first 1, second 10, rest [3, 4]\n\nconst { name, age = 0 } = user;\nconst { name: userName } = user; // rename\n\nconst { address: { city } } = user;\n\nfunction draw({ x = 0, y = 0, color = "black" }) {\n  // ...\n}\ndraw({ x: 10 });\n\n// swap\nlet a = 1;\nlet b = 2;\n[a, b] = [b, a];'
            }
          },
          {
            kind: 'Concept',
            title: 'Spread and rest, one syntax two jobs',
            body:
              'In a function parameter list, <code>...args</code> collects. In an array or object literal, <code>...value</code> expands. Object spread copies own enumerable properties, later keys win, and the result is always a new object.\n\nSpread is shallow and only works on iterables in array position. A string spreads into characters; a plain object does not spread into an array.',
            code: {
              lang: 'javascript',
              text:
                'const defaults = { theme: "light", size: "m" };\nconst options = { ...defaults, size: "l" };\n// { theme: "light", size: "l" }\n\nconst nums = [1, 2, 3];\nMath.max(...nums);\nconst copy = [...nums];\nconst merged = [...nums, 4, 5];\n\nfunction log(level, ...messages) {\n  console.log("[" + level + "]", ...messages);\n}\nlog("info", "a", "b");\n\n[..."abc"]; // ["a", "b", "c"]'
            }
          }
        ]
      }
    ]
  }
);
