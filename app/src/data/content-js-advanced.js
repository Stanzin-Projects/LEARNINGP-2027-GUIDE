/* JavaScript advanced track — iterables, errors, async, modules, the browser, and modern patterns. */
window.COURSE = window.COURSE || { modules: [] };

COURSE.modules.push(
  {
    id: 'iterables',
    track: 'JavaScript',
    num: '07',
    title: 'Iterables & Generators',
    tier: 'Advanced',
    blurb: 'The iterator protocol behind for…of, lazy sequences that never materialise, and async generators.',
    lessons: [
      {
        id: 'iterables/protocol',
        title: 'The iterator protocol',
        summary: 'What for…of actually calls, how to make any object iterable, and why iterators are single-use.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['next()', 'O(1) per step'],
            ['for...of', 'O(n) steps'],
            ['Spread', 'materialises all'],
            ['Iterator reuse', 'single pass']
          ],
          note: 'An iterable produces an iterator. The iterator produces values one at a time.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'One method, one shape',
            body:
              '<code>for…of</code> does not know about arrays. It calls <code>obj[Symbol.iterator]()</code>, gets an iterator, and repeatedly calls <code>next()</code> until <code>done</code> is true. Each result is <code>{ value, done }</code>.\n\nArrays, strings, Maps, Sets, NodeLists and generators all implement this. That is why one loop syntax works across all of them.',
            code: {
              lang: 'javascript',
              text:
                'const arr = [10, 20];\nconst it = arr[Symbol.iterator]();\n\nit.next(); // { value: 10, done: false }\nit.next(); // { value: 20, done: false }\nit.next(); // { value: undefined, done: true }\n\nfor (const value of arr) {\n  console.log(value);\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Make your own iterable',
            body:
              'Any object with a <code>Symbol.iterator</code> method is iterable. Return an object with <code>next()</code>, keep your own state in a closure, and you have a sequence that works with <code>for…of</code>, spread, destructuring and <code>Array.from</code>.\n\nThis is the cleanest way to model a range, a tree walk or a paginated source without building an array first.',
            code: {
              lang: 'javascript',
              text:
                'function range(start, end, step = 1) {\n  return {\n    [Symbol.iterator]() {\n      let current = start;\n      return {\n        next() {\n          if (current >= end) return { done: true };\n          const value = current;\n          current += step;\n          return { value, done: false };\n        }\n      };\n    }\n  };\n}\n\n[...range(1, 5)]; // [1, 2, 3, 4]\nfor (const n of range(0, 10, 2)) console.log(n);'
            }
          },
          {
            kind: 'Concept',
            title: 'Iterators are consumed',
            body:
              'An iterator is a cursor, not a collection. Once it reaches <code>done</code>, it stays done. Calling <code>for…of</code> twice on the same iterator gives you nothing the second time — but calling it twice on the same iterable creates two fresh iterators.\n\nArrays are iterable, not iterators. Generators are both, which is a common source of confusion.',
            code: {
              lang: 'javascript',
              text:
                'const arr = [1, 2, 3];\n[...arr]; // [1, 2, 3]\n[...arr]; // [1, 2, 3] — a new iterator each time\n\nfunction* gen() { yield 1; yield 2; }\nconst g = gen();\n[...g]; // [1, 2]\n[...g]; // [] — already finished\n\nconst it = arr[Symbol.iterator]();\nit.next();\n[...it]; // [2, 3] — continues from where it was'
            }
          },
          {
            kind: 'Concept',
            title: 'Array-like is not iterable',
            body:
              'An array-like object has <code>length</code> and indexed elements but no iterator — the classic example is <code>arguments</code> or an old DOM collection. <code>Array.from</code> handles both iterables and array-likes. Spread only handles iterables.\n\nUse <code>Array.from</code> when you want a real array with array methods. Keep the live collection when you need it to update with the DOM.',
            code: {
              lang: 'javascript',
              text:
                'const arrayLike = { 0: "a", 1: "b", length: 2 };\n\nArray.from(arrayLike);       // ["a", "b"]\nArray.from(arrayLike, (x) => x.toUpperCase());\n\nArray.from({ length: 5 }, (_, i) => i); // [0, 1, 2, 3, 4]\n\n// a NodeList is iterable in modern browsers\n// [...document.querySelectorAll("p")]'
            }
          }
        ]
      },
      {
        id: 'iterables/generators',
        title: 'Generators and lazy pipelines',
        summary: 'Pause a function mid-run, produce infinite sequences, and compose lazy steps without arrays.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['yield', 'O(1) per value'],
            ['Memory', 'one value at a time'],
            ['Delegation', 'yield* nested'],
            ['Async generator', 'awaits between yields']
          ],
          note: 'A generator is a resumable function. Nothing runs until you ask for the next value.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'function* and yield',
            body:
              'Calling a generator function does not run its body. It returns an iterator. Each <code>next()</code> runs until the next <code>yield</code>, returns that value, and pauses with all local state intact.\n\nThat pause-and-resume is why generators can express infinite sequences: the function never needs to finish.',
            code: {
              lang: 'javascript',
              text:
                'function* counter() {\n  let n = 0;\n  while (true) {\n    yield n++;\n  }\n}\n\nconst c = counter();\nc.next(); // { value: 0, done: false }\nc.next(); // { value: 1, done: false }\n\nfunction* take(iterable, n) {\n  let count = 0;\n  for (const value of iterable) {\n    if (count++ >= n) return;\n    yield value;\n  }\n}\n\n[...take(counter(), 5)]; // [0, 1, 2, 3, 4]'
            }
          },
          {
            kind: 'Concept',
            title: 'Sending values in',
            body:
              '<code>next(value)</code> becomes the result of the paused <code>yield</code> expression. That turns a generator into a two-way channel: it can receive data as well as produce it.\n\nThis is niche, but it explains how libraries implement coroutine-style flows and how <code>yield</code> composes with async code.',
            code: {
              lang: 'javascript',
              text:
                'function* dialog() {\n  const name = yield "What is your name?";\n  const age = yield "Hello " + name + ". Age?";\n  return name + " is " + age;\n}\n\nconst d = dialog();\nd.next();          // asks for the name\nd.next("Ada");     // asks for the age\nd.next(36);        // { value: "Ada is 36", done: true }'
            }
          },
          {
            kind: 'Concept',
            title: 'Delegation with yield*',
            body:
              '<code>yield*</code> hands control to another iterable and forwards every value it produces. It is the generator version of composition, and it works with arrays, strings, sets and other generators.\n\nIt also forwards <code>return</code> and <code>throw</code>, so cleanup and error handling behave as if the code were inline.',
            code: {
              lang: 'javascript',
              text:
                'function* head() {\n  yield "a";\n  yield "b";\n}\n\nfunction* tail() {\n  yield "c";\n  yield "d";\n}\n\nfunction* all() {\n  yield* head();\n  yield* tail();\n}\n\n[...all()]; // ["a", "b", "c", "d"]\n\nfunction* walk(node) {\n  yield node.value;\n  for (const child of node.children) yield* walk(child);\n}'
            },
            viz: {
              type: 'cells',
              items: [
                { value: 'a', label: 'head' },
                { value: 'b', label: 'head' },
                { value: 'c', label: 'tail' },
                { value: 'd', label: 'tail', state: 'active' }
              ],
              caption: 'Delegation produces one flat sequence.'
            }
          },
          {
            kind: 'Concept',
            title: 'Lazy pipelines and async generators',
            body:
              'Generators let you chain transformations without allocating an intermediate array for each step. A source yields, a filter yields some, a map yields transformed values — and only the final consumer pulls.\n\nAn async generator combines <code>async function*</code> with <code>for await…of</code>, which is how you consume paginated APIs or streams without buffering everything.',
            code: {
              lang: 'javascript',
              text:
                'function* naturals() {\n  let n = 1;\n  while (true) yield n++;\n}\n\nfunction* filter(iterable, test) {\n  for (const value of iterable) {\n    if (test(value)) yield value;\n  }\n}\n\nfunction* map(iterable, fn) {\n  for (const value of iterable) yield fn(value);\n}\n\nconst pipeline = map(\n  filter(naturals(), (n) => n % 2 === 0),\n  (n) => n * n\n);\n[...take(pipeline, 4)]; // [4, 16, 36, 64]'
            },
            callout: {
              kind: 'tip',
              label: 'Async version',
              text: '<code>async function* pages() { ... }</code> plus <code>for await (const page of pages())</code> streams results as they arrive.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'errors-debugging',
    track: 'JavaScript',
    num: '08',
    title: 'Errors & Debugging',
    tier: 'Intermediate',
    blurb: 'Throw deliberately, catch narrowly, read a stack trace, and use strict mode and the console like a tool.',
    lessons: [
      {
        id: 'errors-debugging/handling',
        title: 'Throwing and catching',
        summary: 'Error objects, try/catch/finally, custom errors, and the async cases that slip past try/catch.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['throw / catch', 'unwinds the stack'],
            ['finally', 'always runs'],
            ['Custom error', 'extends Error'],
            ['Async rejection', 'needs await/catch']
          ],
          note: 'Catch only what you can handle. Swallowing an error is worse than letting it crash.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Error objects carry context',
            body:
              'Throwing a string loses the stack trace. Throw an <code>Error</code> — or a subclass — so you get a message, a stack, and a type. The built-ins are <code>TypeError</code>, <code>RangeError</code>, <code>ReferenceError</code>, <code>SyntaxError</code>, <code>EvalError</code> and <code>URIError</code>.\n\nUse the type that describes the failure, and write a message that says what was expected and what arrived.',
            code: {
              lang: 'javascript',
              text:
                'throw new Error("Payment failed");\nthrow new TypeError("Expected a number");\nthrow new RangeError("Index out of bounds");\n\n// add context instead of hiding it\nfunction divide(a, b) {\n  if (b === 0) throw new RangeError("divide: b must not be 0");\n  return a / b;\n}\n\ntry {\n  divide(1, 0);\n} catch (error) {\n  console.error(error.name, error.message);\n  console.error(error.stack);\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'try, catch, finally',
            body:
              '<code>try</code> runs the risky code. <code>catch</code> receives the thrown value. <code>finally</code> runs on every path — success, failure, or an early <code>return</code> — which makes it the right place to release resources.\n\nDo not use exceptions for ordinary control flow. They are for unexpected states, not for “not found”.',
            code: {
              lang: 'javascript',
              text:
                'function load() {\n  let resource;\n  try {\n    resource = open();\n    return parse(resource);\n  } catch (error) {\n    console.error("load failed", error);\n    return null;\n  } finally {\n    if (resource) resource.close(); // always\n  }\n}\n\n// rethrow when you cannot handle it\ncatch (error) {\n  log(error);\n  throw error;\n}'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A <code>return</code> inside <code>finally</code> overrides the value from <code>try</code> and swallows errors. Do not return from <code>finally</code>.'
            }
          },
          {
            kind: 'Concept',
            title: 'Custom errors and cause',
            body:
              'Extend <code>Error</code> to create a type your callers can distinguish with <code>instanceof</code>. Pass the original error as <code>cause</code> to preserve the chain when you wrap it.\n\nGive each class a stable <code>name</code> so logs and stack traces stay readable after minification.',
            code: {
              lang: 'javascript',
              text:
                'class ValidationError extends Error {\n  constructor(message, options) {\n    super(message, options);\n    this.name = "ValidationError";\n  }\n}\n\nclass NetworkError extends Error {\n  constructor(message, options) {\n    super(message, options);\n    this.name = "NetworkError";\n  }\n}\n\ntry {\n  await save(data);\n} catch (error) {\n  throw new NetworkError("Could not save", { cause: error });\n}\n\n// later\nif (error instanceof ValidationError) { /* ... */ }'
            }
          },
          {
            kind: 'Concept',
            title: 'Asynchronous errors escape try/catch',
            body:
              'A rejection that is not awaited or returned is not caught by the surrounding <code>try</code>. The same is true for an exception thrown inside a <code>setTimeout</code> callback — it runs in a later task, outside your stack.\n\nAlways <code>await</code> or <code>return</code> a promise inside <code>try</code>, attach <code>.catch</code> at the boundary, and add a global handler as a last resort.',
            code: {
              lang: 'javascript',
              text:
                'try {\n  fetchData(); // returns a rejected promise, not awaited\n} catch (error) {\n  // never runs\n}\n\ntry {\n  await fetchData();\n} catch (error) {\n  // runs\n}\n\nwindow.addEventListener("unhandledrejection", (event) => {\n  console.error("unhandled", event.reason);\n});\n\nwindow.addEventListener("error", (event) => {\n  console.error(event.error);\n});'
            }
          }
        ]
      },
      {
        id: 'errors-debugging/debugging',
        title: 'Debugging like a professional',
        summary: 'Strict mode, the console beyond log, breakpoints, and how to read the errors you will actually see.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['console.log', 'dev only'],
            ['debugger', 'pauses execution'],
            ['Stack trace', 'call path'],
            ['Assertions', 'fail fast']
          ],
          note: 'Reproduce first, then inspect state. Guessing without a reproduction is how afternoons disappear.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Strict mode is your first debugger',
            body:
              '<code>"use strict"</code> turns silent mistakes into errors: assignment to undeclared variables, duplicate parameter names, writes to read-only properties, and <code>this</code> being the global object in plain calls.\n\nModules and classes are strict automatically. For classic scripts, add the directive at the top of the file.',
            code: {
              lang: 'javascript',
              text:
                '"use strict";\n\nfunction f() {\n  // leaked = 1;  // ReferenceError instead of a global\n}\n\nconst obj = Object.freeze({ a: 1 });\n// obj.a = 2;     // TypeError in strict mode\n\n// octal-looking literals and with() are rejected too'
            }
          },
          {
            kind: 'Concept',
            title: 'The console is more than log',
            body:
              '<code>console.table</code> renders arrays of objects as a table. <code>console.dir</code> shows the object structure. <code>console.group</code> nests output. <code>console.time</code> measures a block. <code>console.trace</code> prints the current stack.\n\nUse <code>console.assert</code> for assumptions that should never be false — it only prints when the condition fails.',
            code: {
              lang: 'javascript',
              text:
                'console.table(users);\nconsole.dir(element, { depth: 2 });\n\nconsole.group("request");\nconsole.log("url", url);\nconsole.log("status", status);\nconsole.groupEnd();\n\nconsole.time("sort");\nitems.sort(compare);\nconsole.timeEnd("sort");\n\nconsole.assert(items.length > 0, "expected items");\nconsole.trace("how did we get here?");'
            }
          },
          {
            kind: 'Concept',
            title: 'Breakpoints beat console spam',
            body:
              'A <code>debugger</code> statement pauses execution when dev tools are open. From there you can inspect every scope, step over or into calls, and watch expressions. Conditional breakpoints stop only when an expression is true, which is invaluable inside a loop.\n\nIn the Sources panel you can also break on DOM mutations, events and caught exceptions. Learn one of these and you will delete a hundred logs.',
            code: {
              lang: 'javascript',
              text:
                'function findBug(items) {\n  for (const item of items) {\n    debugger; // pauses here with item in scope\n    process(item);\n  }\n}\n\n// dev tools: Sources → Breakpoints\n// - conditional: item.id === 42\n// - logpoint: prints without pausing\n// - break on subtree modifications'
            },
            callout: {
              kind: 'tip',
              label: 'Technique',
              text: 'When a value is wrong, walk backwards: find the last place it was correct, then inspect every write between there and the failure.'
            }
          },
          {
            kind: 'Concept',
            title: 'Reading the errors you will meet',
            body:
              '<code>TypeError: Cannot read properties of undefined (reading "x")</code> means something before the dot was <code>undefined</code>. <code>ReferenceError: x is not defined</code> means the name does not exist in scope. <code>RangeError: Maximum call stack size exceeded</code> means runaway recursion.\n\nA <code>SyntaxError</code> points at the first place the parser gave up, which is often just after the real mistake. Check the line before it too.',
            viz: {
              type: 'table',
              head: ['Message', 'Usual cause', 'First fix'],
              rows: [
                ['Cannot read properties of undefined', 'missing data or wrong chain', 'optional access or guard'],
                ['x is not defined', 'typo or scope', 'declare or import it'],
                ['x is not a function', 'wrong type or lost this', 'check the value'],
                ['Maximum call stack', 'no base case', 'add/repair the base case'],
                ['Unexpected token', 'syntax just before the pointer', 'read the previous line']
              ],
              caption: 'The message names the symptom. The stack names the path.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'async',
    track: 'JavaScript',
    num: '09',
    title: 'Asynchronous JavaScript',
    tier: 'Intermediate',
    blurb: 'Callbacks, timers, promises, async/await and fetch — plus how to run work in parallel without racing yourself.',
    lessons: [
      {
        id: 'async/callbacks-and-timers',
        title: 'Callbacks and timers',
        summary: 'Schedule work, pass continuations, and recognise callback hell before it becomes your architecture.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['setTimeout(fn, 0)', 'next task'],
            ['setInterval', 'repeats, drifts'],
            ['Nested callbacks', 'hard to read'],
            ['rAF', 'before paint']
          ],
          note: 'A callback is just a function passed to be called later. The later part is where the complexity lives.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Scheduling work',
            body:
              '<code>setTimeout</code> runs a function once after a delay. <code>setInterval</code> repeats. Both return an id you can pass to <code>clearTimeout</code> or <code>clearInterval</code>.\n\nDelays are minimums, not promises. A busy main thread delays every timer, and background tabs are throttled. For visual updates, <code>requestAnimationFrame</code> is the correct scheduler.',
            code: {
              lang: 'javascript',
              text:
                'const id = setTimeout(() => {\n  console.log("after 500ms");\n}, 500);\nclearTimeout(id);\n\nconst tick = setInterval(() => {\n  console.log("tick");\n}, 1000);\nclearInterval(tick);\n\nlet frame = requestAnimationFrame(function paint(time) {\n  // runs before the next repaint\n  frame = requestAnimationFrame(paint);\n});\ncancelAnimationFrame(frame);'
            }
          },
          {
            kind: 'Concept',
            title: 'Continuations and error-first callbacks',
            body:
              'Before promises, asynchronous APIs took a callback and reported failure as its first argument: <code>(error, result) =&gt; {}</code>. Node still uses this shape in many core modules.\n\nThe convention is simple: check the error first, return early, then use the result. Never ignore the error argument.',
            code: {
              lang: 'javascript',
              text:
                'function readUser(id, callback) {\n  setTimeout(() => {\n    if (!id) return callback(new Error("id required"));\n    callback(null, { id, name: "Ada" });\n  }, 100);\n}\n\nreadUser(1, (error, user) => {\n  if (error) return console.error(error);\n  console.log(user.name);\n});'
            }
          },
          {
            kind: 'Concept',
            title: 'Callback hell',
            body:
              'When each step depends on the previous result, callbacks nest. Error handling is repeated at every level, and the happy path drifts rightwards. This is not a style problem; it is a structure problem.\n\nPromises flatten the nesting, and async/await makes dependent steps read like synchronous code. Convert early.',
            code: {
              lang: 'javascript',
              text:
                'getUser(id, (error, user) => {\n  if (error) return fail(error);\n  getOrders(user.id, (error, orders) => {\n    if (error) return fail(error);\n    getItems(orders[0].id, (error, items) => {\n      if (error) return fail(error);\n      render(items);\n    });\n  });\n});\n\n// later in this module:\n// const user = await getUser(id);\n// const orders = await getOrders(user.id);'
            }
          },
          {
            kind: 'Concept',
            title: 'Timers do not make code concurrent',
            body:
              'JavaScript has one thread. A timer schedules a future task; it does not run work in parallel. Two timers with the same delay run one after the other.\n\nReal parallelism needs Web Workers (browser) or worker threads (Node). For I/O, the host handles waiting off-thread and returns via the event loop, which is why async I/O scales without many threads.',
            code: {
              lang: 'javascript',
              text:
                'setTimeout(() => console.log("a"), 0);\nsetTimeout(() => console.log("b"), 0);\n// a then b — same thread, queued in order\n\n// CPU-heavy work blocks everything\nfunction crunch() {\n  for (let i = 0; i < 1e10; i++) {}\n}\n\n// browser: move it to a worker\n// const worker = new Worker("crunch.js");'
            }
          }
        ]
      },
      {
        id: 'async/promises',
        title: 'Promises',
        summary: 'States, chaining, combinators, and the microtask rules that decide when your callback runs.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['then / catch', 'microtask'],
            ['Promise.all', 'waits for all'],
            ['allSettled', 'never rejects'],
            ['race', 'first to settle']
          ],
          note: 'A promise is a placeholder for a future value. It settles exactly once and cannot be reset.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Three states, one settlement',
            body:
              'A promise is <strong>pending</strong>, then either <strong>fulfilled</strong> with a value or <strong>rejected</strong> with a reason. Once settled it never changes.\n\n<code>then</code> handles fulfilment, <code>catch</code> handles rejection, <code>finally</code> runs for both and passes the result through. A <code>catch</code> at the end of a chain catches anything above it.',
            code: {
              lang: 'javascript',
              text:
                'const p = new Promise((resolve, reject) => {\n  const ok = Math.random() > 0.5;\n  setTimeout(() => {\n    ok ? resolve("done") : reject(new Error("failed"));\n  }, 100);\n});\n\np.then((value) => console.log(value))\n .catch((error) => console.error(error.message))\n .finally(() => console.log("settled"));'
            }
          },
          {
            kind: 'Concept',
            title: 'Chaining returns new promises',
            body:
              'Whatever you return from <code>then</code> becomes the next value. If you return a promise, the chain waits for it. If you throw, the chain rejects. That is why you should return promises instead of nesting <code>then</code> calls.\n\nA missing <code>return</code> is the most common promise bug: the next step runs before the async work finishes.',
            code: {
              lang: 'javascript',
              text:
                'fetchUser(id)\n  .then((user) => fetchOrders(user.id))\n  .then((orders) => orders.map((o) => o.total))\n  .then((totals) => totals.reduce((a, b) => a + b, 0))\n  .then(console.log)\n  .catch(console.error);\n\n// equivalent, flatter\nasync function total(id) {\n  const user = await fetchUser(id);\n  const orders = await fetchOrders(user.id);\n  return orders.reduce((sum, o) => sum + o.total, 0);\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Combinators',
            body:
              '<code>Promise.all</code> waits for every promise and rejects on the first failure. <code>allSettled</code> waits for all and reports each outcome. <code>race</code> settles with the first to finish, success or failure. <code>any</code> resolves with the first success and rejects only if all fail.\n\nChoose by what “done” means for your feature.',
            viz: {
              type: 'table',
              head: ['Combinator', 'Resolves when', 'On failure'],
              rows: [
                ['all', 'all fulfil', 'rejects immediately'],
                ['allSettled', 'all settle', 'never rejects'],
                ['race', 'first settles', 'first rejection wins'],
                ['any', 'first fulfils', 'AggregateError if all fail']
              ],
              caption: 'Parallelism is the easy part. Deciding what counts as success is the design work.'
            },
            code: {
              lang: 'javascript',
              text:
                'const [user, orders] = await Promise.all([\n  fetchUser(id),\n  fetchOrders(id)\n]);\n\nconst results = await Promise.allSettled(tasks);\nfor (const result of results) {\n  if (result.status === "fulfilled") use(result.value);\n  else log(result.reason);\n}\n\nconst first = await Promise.race([\n  fetch(url),\n  timeout(3000)\n]);'
            }
          },
          {
            kind: 'Concept',
            title: 'Unhandled rejections',
            body:
              'A rejected promise with no handler is reported as an unhandled rejection. It does not throw at the point of the failure; it surfaces later, which makes it easy to miss.\n\nAttach a <code>catch</code> at the boundary where you can actually respond, and add a process or window handler to catch what slips through during development.',
            code: {
              lang: 'javascript',
              text:
                '// fire-and-forget with no handler\nfetchData(); // rejection is unhandled\n\n// handled at the boundary\nfetchData().catch(reportError);\n\n// wrapping a callback API\nfunction loadJSON(url) {\n  return fetch(url).then((res) => {\n    if (!res.ok) throw new Error("HTTP " + res.status);\n    return res.json();\n  });\n}\n\nprocess.on("unhandledRejection", (reason) => {\n  console.error(reason);\n});'
            }
          }
        ]
      },
      {
        id: 'async/async-await',
        title: 'async / await and fetch',
        summary: 'Write asynchronous code that reads top to bottom, run independent work in parallel, and cancel requests.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['await', 'suspends the function'],
            ['Sequential awaits', 'adds latency'],
            ['Promise.all', 'parallel'],
            ['AbortController', 'cancels fetch']
          ],
          note: 'await pauses only the async function. The rest of the program keeps running.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'async makes a promise',
            body:
              'An <code>async</code> function always returns a promise. A returned value fulfils it; a thrown error rejects it. <code>await</code> pauses the function until the promise settles, then continues with the value or throws the reason.\n\nThis is syntax over promises, not a different mechanism. The event loop is still free while the function waits.',
            code: {
              lang: 'javascript',
              text:
                'async function load(id) {\n  const user = await fetchUser(id);\n  return user.name; // wrapped in a promise\n}\n\nload(1).then(console.log);\n\nasync function safe(id) {\n  try {\n    return await load(id);\n  } catch (error) {\n    console.error(error);\n    return null;\n  }\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Sequential versus parallel',
            body:
              'Independent awaits written one after another run sequentially, adding their delays. Start them together and await the combined promise when neither depends on the other.\n\nDo not parallelise dependent work: the second request needs the first result. Draw the dependency graph before optimising.',
            code: {
              lang: 'javascript',
              text:
                '// sequential: 300ms + 300ms\nconst user = await fetchUser(id);\nconst posts = await fetchPosts(id);\n\n// parallel: about 300ms total\nconst [user2, posts2] = await Promise.all([\n  fetchUser(id),\n  fetchPosts(id)\n]);\n\n// start early, await late\nconst userPromise = fetchUser(id);\nconst postsPromise = fetchPosts(id);\nconst user3 = await userPromise;\nconst posts3 = await postsPromise;'
            },
            viz: {
              type: 'bars',
              items: [
                { label: 'sequential', value: 600, state: 'active' },
                { label: 'parallel', value: 300 },
                { label: 'one request', value: 300 }
              ],
              caption: 'Independent requests should overlap.'
            }
          },
          {
            kind: 'Concept',
            title: 'fetch, status codes and JSON',
            body:
              '<code>fetch</code> resolves even for 404 and 500. You must check <code>response.ok</code> yourself. The body is a stream, so read it once with <code>json</code>, <code>text</code> or <code>blob</code>.\n\nSet headers deliberately, send JSON with <code>JSON.stringify</code>, and never assume the response shape without validating it.',
            code: {
              lang: 'javascript',
              text:
                'async function getJSON(url) {\n  const response = await fetch(url, {\n    headers: { Accept: "application/json" }\n  });\n\n  if (!response.ok) {\n    throw new Error("HTTP " + response.status);\n  }\n  return response.json();\n}\n\nawait fetch("/api/users", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify({ name: "Ada" })\n});'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: '<code>fetch</code> does not reject on HTTP errors, and it does not send cookies cross-origin unless you set <code>credentials</code>.'
            }
          },
          {
            kind: 'Concept',
            title: 'Cancellation and async iteration',
            body:
              '<code>AbortController</code> gives you a signal to cancel a request. Pass <code>signal</code> to <code>fetch</code>, and abort when the user navigates away or a timeout fires.\n\nFor streams of results, <code>for await…of</code> consumes an async iterable one item at a time. That is how you read paginated APIs or a response body without buffering everything.',
            code: {
              lang: 'javascript',
              text:
                'const controller = new AbortController();\nconst timer = setTimeout(() => controller.abort(), 5000);\n\ntry {\n  const response = await fetch(url, { signal: controller.signal });\n  return await response.json();\n} finally {\n  clearTimeout(timer);\n}\n\nasync function* pages(url) {\n  let next = url;\n  while (next) {\n    const page = await getJSON(next);\n    yield page.items;\n    next = page.next;\n  }\n}\n\nfor await (const items of pages("/api/items")) {\n  render(items);\n}'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'modules-tooling',
    track: 'JavaScript',
    num: '10',
    title: 'Modules & Tooling',
    tier: 'Intermediate',
    blurb: 'import/export, dynamic loading, npm, bundlers and the small set of tools every JavaScript project needs.',
    lessons: [
      {
        id: 'modules-tooling/es-modules',
        title: 'ES modules',
        summary: 'Named and default exports, live bindings, module scope, and loading code on demand.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Static imports', 'resolved early'],
            ['Dynamic import', 'runtime'],
            ['Live bindings', 'shared state'],
            ['Module scope', 'not global']
          ],
          note: 'A module is evaluated once. Every importer shares the same instance.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Two kinds of export',
            body:
              'Named exports are the default choice: they are explicit, renameable at import, and give better tooling. A default export is convenient for a single main value, but it can be renamed arbitrarily and hides what is available.\n\nYou can mix them, but consistency matters more than the choice.',
            code: {
              lang: 'javascript',
              text:
                '// math.js\nexport const PI = 3.14159;\nexport function add(a, b) { return a + b; }\nexport default function multiply(a, b) { return a * b; }\n\n// app.js\nimport multiply, { PI, add as plus } from "./math.js";\nimport * as math from "./math.js";\n\nplus(1, 2);\nmath.PI;'
            }
          },
          {
            kind: 'Concept',
            title: 'Modules have their own scope',
            body:
              'Top-level variables in a module are not global. Modules are strict by default, are deferred, and are evaluated once even if imported from several places.\n\nImports are live bindings: if the exporting module changes a variable, importers see the new value. You cannot reassign an imported binding from the importer side.',
            code: {
              lang: 'javascript',
              text:
                '// counter.js\nexport let count = 0;\nexport function increment() { count++; }\n\n// view.js\nimport { count, increment } from "./counter.js";\nincrement();\nconsole.log(count); // 1 — a live binding\n\n// count = 5; // SyntaxError: assignment to import'
            }
          },
          {
            kind: 'Concept',
            title: 'Dynamic import and top-level await',
            body:
              '<code>import()</code> returns a promise and loads a module at runtime. Use it for code splitting, optional features, or modules that only exist in some environments.\n\nModules also support top-level <code>await</code>, which lets you initialise from an async source before the module’s exports are used.',
            code: {
              lang: 'javascript',
              text:
                'button.addEventListener("click", async () => {\n  const { openEditor } = await import("./editor.js");\n  openEditor();\n});\n\n// conditional loading\nconst lang = navigator.language.startsWith("fr")\n  ? await import("./fr.js")\n  : await import("./en.js");\n\n// top-level await (module only)\nconst config = await fetch("/config.json").then((r) => r.json());\nexport default config;'
            }
          },
          {
            kind: 'Concept',
            title: 'Circular imports and boundaries',
            body:
              'Two modules that import each other can work, but one of them will see a partially initialised module. The fix is architectural: move the shared value into a third module, or pass it as a parameter instead of importing it.\n\nKeep boundaries clear: a module should expose a small API and hide its internals. Deep import chains are a sign the structure needs a pass.',
            code: {
              lang: 'javascript',
              text:
                '// a.js\nimport { b } from "./b.js";\nexport const a = "a";\nexport function useB() { return b; }\n\n// b.js\nimport { a } from "./a.js";\nexport const b = "b";\n// depending on evaluation order, a may be uninitialised here\n\n// better: shared.js\nexport const shared = "value";'
            },
            callout: {
              kind: 'tip',
              label: 'Rule',
              text: 'If two modules need each other, the shared piece belongs in a third module that neither owns.'
            }
          }
        ]
      },
      {
        id: 'modules-tooling/npm-and-build',
        title: 'npm, bundlers and the build step',
        summary: 'package.json, semver, scripts, and what a bundler or transpiler is actually doing for you.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['npm install', 'resolves the tree'],
            ['Lockfile', 'reproducible'],
            ['Bundler', 'graph → files'],
            ['Transpiler', 'syntax down-level']
          ],
          note: 'The lockfile is part of the project. Commit it so every machine installs the same tree.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'package.json is the project contract',
            body:
              '<code>name</code>, <code>version</code>, <code>type</code>, <code>scripts</code>, <code>dependencies</code> and <code>devDependencies</code> are the fields that matter most. <code>"type": "module"</code> makes <code>.js</code> files ES modules in Node.\n\nDependencies are needed at runtime; devDependencies are tools used to build and test. Keeping that split honest keeps production installs small.',
            code: {
              lang: 'json',
              text:
                '{\n  "name": "my-app",\n  "version": "1.0.0",\n  "type": "module",\n  "scripts": {\n    "dev": "vite",\n    "build": "vite build",\n    "test": "vitest run",\n    "lint": "eslint ."\n  },\n  "dependencies": { "date-fns": "^3.0.0" },\n  "devDependencies": { "vite": "^5.0.0" }\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Semantic versioning',
            body:
              'A version is <code>major.minor.patch</code>. Major means breaking changes, minor means new features, patch means fixes. In a range, <code>^1.2.3</code> allows minor and patch updates, <code>~1.2.3</code> allows patches only, and an exact version allows nothing.\n\nThe lockfile pins the full tree. Without it, two installs of the same package.json can produce different results.',
            viz: {
              type: 'table',
              head: ['Range', 'Allows', 'Use when'],
              rows: [
                ['1.2.3', 'exactly 1.2.3', 'strict reproducibility'],
                ['~1.2.3', '1.2.x', 'patch fixes only'],
                ['^1.2.3', '1.x.x', 'normal application'],
                ['*', 'anything', 'almost never']
              ],
              caption: 'Ranges express intent. The lockfile guarantees the result.'
            }
          },
          {
            kind: 'Concept',
            title: 'What bundlers do',
            body:
              'A bundler starts from an entry file, follows imports to build a module graph, then emits one or more files the browser can load efficiently. Along the way it can split code, hash filenames for caching, and remove unused exports.\n\nVite, esbuild, Rollup and webpack differ in speed and configuration, but the job is the same. For a small static site you may not need one at all.',
            code: {
              lang: 'bash',
              text:
                'npm create vite@latest my-app\ncd my-app\nnpm install\nnpm run dev\nnpm run build\n\n# build output: dist/\n# index.html + hashed js/css assets'
            }
          },
          {
            kind: 'Concept',
            title: 'Transpiling, linting, formatting',
            body:
              'A transpiler rewrites newer syntax for older targets. A linter finds likely bugs and enforces conventions. A formatter makes layout consistent so reviews can focus on behaviour. These are three different jobs and three different tools.\n\nTypeScript adds static types and compiles to JavaScript. It is optional, but it catches a large class of the errors this course warns about.',
            code: {
              lang: 'bash',
              text:
                'npx tsc --init          # typescript\nnpx eslint --init       # linting\nnpx prettier --write .  # formatting\n\n# typical scripts\n# "typecheck": "tsc --noEmit"\n# "lint": "eslint ."\n# "format": "prettier --write ."'
            },
            callout: {
              kind: 'tip',
              label: 'Minimum viable toolchain',
              text: 'A dev server, a formatter, a linter and a test runner. Add a bundler only when the browser needs one.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'browser-dom',
    track: 'JavaScript',
    num: '11',
    title: 'Browser, DOM & Events',
    tier: 'Intermediate',
    blurb: 'Select and change the page, handle events without leaks, store data, and talk to a server with fetch.',
    lessons: [
      {
        id: 'browser-dom/dom-basics',
        title: 'The DOM tree',
        summary: 'Select, walk, create and remove nodes — and the difference between text and HTML.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['querySelector', 'O(n) worst'],
            ['append / remove', 'O(1) per node'],
            ['innerHTML', 'parses HTML'],
            ['Layout read', 'can force reflow']
          ],
          note: 'The DOM is a live tree of objects. Reading layout after writing it can force a synchronous reflow.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The page is a tree of nodes',
            body:
              'The browser parses HTML into a tree of nodes: elements, text, comments and the document itself. <code>document</code> is the root; <code>document.documentElement</code> is the <code>&lt;html&gt;</code> element.\n\nCSS selectors are the standard way to find nodes: <code>querySelector</code> returns the first match, <code>querySelectorAll</code> returns a static NodeList. Both take any valid selector.',
            code: {
              lang: 'javascript',
              text:
                'const title = document.querySelector("h1");\nconst items = document.querySelectorAll(".item");\nconst form = document.getElementById("signup");\n\nitems.length;             // static list\n[...items].forEach((el) => el.classList.add("ready"));\n\ntitle.parentElement;\ntitle.children;\ntitle.nextElementSibling;\ntitle.closest("section");'
            }
          },
          {
            kind: 'Concept',
            title: 'Create, insert, remove',
            body:
              '<code>document.createElement</code> makes an element; <code>append</code> inserts it. <code>remove</code> detaches it. Build a fragment when adding many nodes, so the document is touched once.\n\n<code>textContent</code> sets text safely. <code>innerHTML</code> parses a string as HTML, which is convenient and dangerous: any user input becomes markup and script. Use it only with trusted, sanitised content.',
            code: {
              lang: 'javascript',
              text:
                'const list = document.querySelector("ul");\nconst fragment = document.createDocumentFragment();\n\nfor (const name of names) {\n  const li = document.createElement("li");\n  li.textContent = name; // safe\n  li.dataset.id = name;\n  fragment.append(li);\n}\n\nlist.append(fragment);\n\nconst first = list.querySelector("li");\nfirst.remove();\n\n// dangerous with user input\n// list.innerHTML = "<li>" + name + "</li>";'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Assigning <code>innerHTML</code> destroys and rebuilds the subtree, which removes listeners and resets form state.'
            }
          },
          {
            kind: 'Concept',
            title: 'Attributes, data and classes',
            body:
              'HTML attributes and DOM properties are related but not identical. <code>getAttribute</code> reads the markup value; the property reflects the current state. <code>dataset</code> exposes <code>data-*</code> attributes.\n\n<code>classList</code> is the safe way to change classes. Setting <code>className</code> replaces all of them.',
            code: {
              lang: 'javascript',
              text:
                'const button = document.querySelector("button");\n\nbutton.dataset.action;       // data-action\nbutton.dataset.action = "save";\nbutton.classList.add("active");\nbutton.classList.toggle("hidden", true);\nbutton.classList.remove("active");\n\ninput.getAttribute("value"); // markup default\ninput.value;                 // current value\n\nbutton.style.setProperty("--accent", "coral");\nbutton.style.backgroundColor = "tomato";'
            }
          },
          {
            kind: 'Concept',
            title: 'Reading and writing efficiently',
            body:
              'Changing the DOM can trigger layout and paint. Reading <code>offsetHeight</code> after a write forces the browser to recalculate immediately — a layout thrash. Batch reads, then batch writes.\n\nFor animations, change <code>transform</code> and <code>opacity</code>, which the compositor can handle without a full layout. For lists, prefer building a fragment off-document.',
            code: {
              lang: 'javascript',
              text:
                '// thrash: read, write, read, write\nfor (const el of items) {\n  const h = el.offsetHeight; // read\n  el.style.height = h + 10 + "px"; // write\n}\n\n// better: read all, then write all\nconst heights = [...items].map((el) => el.offsetHeight);\nitems.forEach((el, i) => {\n  el.style.height = heights[i] + 10 + "px";\n});\n\npanel.style.transform = "translateX(20px)";\npanel.style.opacity = "0.8";'
            }
          }
        ]
      },
      {
        id: 'browser-dom/events',
        title: 'Events and delegation',
        summary: 'Bubbling, capturing, preventDefault, and one listener instead of a hundred.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['addEventListener', 'one per handler'],
            ['Bubbling', 'target → root'],
            ['Delegation', 'one listener for many'],
            ['removeEventListener', 'same reference']
          ],
          note: 'A delegated listener on a container handles current and future children.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Listening and the event object',
            body:
              '<code>addEventListener(type, handler)</code> registers a handler without overwriting existing ones. The event object carries <code>target</code> (what was clicked), <code>currentTarget</code> (where the listener is), coordinates, keys and more.\n\nPass <code>{ once: true }</code> for a one-shot listener, or <code>{ capture: true }</code> to run during the capture phase.',
            code: {
              lang: 'javascript',
              text:
                'const button = document.querySelector("button");\n\nfunction onClick(event) {\n  console.log(event.target);\n  console.log(event.currentTarget);\n  console.log(event.clientX, event.clientY);\n}\n\nbutton.addEventListener("click", onClick);\nbutton.removeEventListener("click", onClick); // same reference\n\nwindow.addEventListener("scroll", onScroll, { passive: true });\nbutton.addEventListener("click", once, { once: true });'
            }
          },
          {
            kind: 'Concept',
            title: 'Capture, target, bubble',
            body:
              'An event travels down from the window to the target (capture), then back up (bubble). Most listeners run during bubbling. <code>stopPropagation</code> halts the journey; <code>preventDefault</code> cancels the browser’s default action, such as following a link or submitting a form.\n\nThey are different: stopping propagation does not prevent the default, and preventing the default does not stop other listeners.',
            viz: {
              type: 'table',
              head: ['Phase', 'Direction', 'Typical use'],
              rows: [
                ['capture', 'window → target', 'intercept early'],
                ['target', 'at the element', 'the actual handler'],
                ['bubble', 'target → window', 'delegation, analytics']
              ],
              caption: 'Delegation works because events bubble.'
            }
          },
          {
            kind: 'Concept',
            title: 'Delegation: one listener, many children',
            body:
              'Put one listener on a container and use <code>event.target.closest(selector)</code> to find the relevant child. This works for elements added later, uses less memory, and survives re-renders.\n\nGuard against clicks outside the selector, and do not assume <code>target</code> is the element you want — it may be a child icon or span.',
            code: {
              lang: 'javascript',
              text:
                'list.addEventListener("click", (event) => {\n  const item = event.target.closest("[data-id]");\n  if (!item || !list.contains(item)) return;\n\n  select(item.dataset.id);\n});\n\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n  const data = new FormData(form);\n  save(Object.fromEntries(data));\n});'
            },
            callout: {
              kind: 'tip',
              label: 'Why it matters',
              text: 'A list with 1,000 rows needs one listener, not 1,000. Deleting rows no longer leaves listeners behind.'
            }
          },
          {
            kind: 'Concept',
            title: 'Custom events and cleanup',
            body:
              '<code>new CustomEvent(name, { detail })</code> lets components communicate without tight coupling. Dispatch on an element and listen where it makes sense.\n\nEvery listener holds a reference to its function and its scope. Remove listeners when a component is destroyed, especially those on <code>window</code> or <code>document</code>, and clear timers and observers too.',
            code: {
              lang: 'javascript',
              text:
                'const cart = document.querySelector("#cart");\n\ncart.dispatchEvent(new CustomEvent("item:add", {\n  bubbles: true,\n  detail: { id: 42, qty: 1 }\n}));\n\ndocument.addEventListener("item:add", (event) => {\n  console.log(event.detail.id);\n});\n\n// cleanup\nfunction mount() {\n  const onResize = () => layout();\n  window.addEventListener("resize", onResize);\n  return () => window.removeEventListener("resize", onResize);\n}\nconst unmount = mount();\n// unmount();'
            }
          }
        ]
      },
      {
        id: 'browser-dom/storage-and-network',
        title: 'Storage, forms and the network',
        summary: 'localStorage, cookies, fetch with JSON, validation, and the URL APIs that make navigation explicit.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['localStorage', 'sync, string only'],
            ['Cookie', 'sent with requests'],
            ['fetch', 'async, streaming'],
            ['URLSearchParams', 'query parsing']
          ],
          note: 'Never store tokens or secrets in localStorage. It is readable by any script on the page.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Web storage',
            body:
              '<code>localStorage</code> persists until cleared. <code>sessionStorage</code> lasts for the tab session. Both store strings only and are synchronous, so keep values small and serialise objects with JSON.\n\nThey are per origin and accessible to any script on the page, which makes them unsuitable for sensitive tokens. Use an httpOnly cookie set by the server for auth.',
            code: {
              lang: 'javascript',
              text:
                'localStorage.setItem("theme", "dark");\nlocalStorage.getItem("theme"); // "dark"\nlocalStorage.removeItem("theme");\nlocalStorage.clear();\n\nconst progress = { done: ["arrays"], last: "big-o" };\nlocalStorage.setItem("progress", JSON.stringify(progress));\n\nconst loaded = JSON.parse(localStorage.getItem("progress") || "{}");\n\ntry {\n  localStorage.setItem("big", largeString);\n} catch (error) {\n  // quota exceeded\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Cookies and the document',
            body:
              'Cookies are small key–value pairs sent with matching HTTP requests. <code>document.cookie</code> reads and writes them, but the API is awkward and limited. Server-set cookies can be <code>HttpOnly</code> (hidden from JavaScript), <code>Secure</code> (HTTPS only) and <code>SameSite</code> (cross-site policy).\n\nFor client-side preferences, use storage. For authentication, use server-set cookies.',
            code: {
              lang: 'javascript',
              text:
                'document.cookie = "theme=dark; path=/; max-age=31536000; SameSite=Lax";\ndocument.cookie; // "theme=dark; other=value"\n\n// parse into an object\nconst cookies = Object.fromEntries(\n  document.cookie.split("; ").map((part) => part.split("="))\n);\n\n// server (Node/Express style):\n// res.setHeader("Set-Cookie",\n//   "session=...; HttpOnly; Secure; SameSite=Strict; Path=/");'
            }
          },
          {
            kind: 'Concept',
            title: 'Fetching data',
            body:
              'Use <code>fetch</code> with an explicit method, headers and body. Check <code>response.ok</code>, then read the body once. JSON is the default for APIs; <code>FormData</code> is for file uploads and HTML forms.\n\nHandle three states in the UI: loading, error and empty. A spinner that never resolves is usually a missing error branch.',
            code: {
              lang: 'javascript',
              text:
                'async function loadUsers() {\n  const response = await fetch("/api/users");\n  if (!response.ok) throw new Error("HTTP " + response.status);\n  return response.json();\n}\n\nasync function createUser(user) {\n  const response = await fetch("/api/users", {\n    method: "POST",\n    headers: { "Content-Type": "application/json" },\n    body: JSON.stringify(user)\n  });\n  return response.json();\n}\n\nconst form = new FormData(formElement);\nawait fetch("/upload", { method: "POST", body: form });'
            }
          },
          {
            kind: 'Concept',
            title: 'Forms, validation and the URL',
            body:
              'Use the platform: <code>required</code>, <code>type="email"</code>, <code>minlength</code> and <code>pattern</code> give free validation. In JavaScript, call <code>form.checkValidity()</code> and read <code>validationMessage</code>. Always validate on the server too — client checks are for feedback, not security.\n\n<code>URL</code> and <code>URLSearchParams</code> make query strings and relative URLs explicit and safe.',
            code: {
              lang: 'javascript',
              text:
                'form.addEventListener("submit", (event) => {\n  event.preventDefault();\n  if (!form.checkValidity()) {\n    form.reportValidity();\n    return;\n  }\n  const data = Object.fromEntries(new FormData(form));\n  save(data);\n});\n\nconst url = new URL("/search", location.origin);\nurl.searchParams.set("q", "javascript");\nurl.searchParams.set("page", "2");\nurl.toString(); // https://host/search?q=javascript&page=2\n\nhistory.pushState({ page: 2 }, "", url);'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Setting <code>location.hash</code> fires <code>hashchange</code> but does not reload the page. <code>location.href</code> does reload.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'modern-js',
    track: 'JavaScript',
    num: '12',
    title: 'Modern JavaScript Patterns',
    tier: 'Advanced',
    blurb: 'Pure functions, composition, memoization, debouncing, Proxy and the meta-programming you should actually use.',
    lessons: [
      {
        id: 'modern-js/functional-patterns',
        title: 'Functional patterns',
        summary: 'Pure functions, immutable updates, composition, memoization and rate limiting.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Pure function', 'same in, same out'],
            ['Composition', 'one pass per step'],
            ['Memoize', 'O(1) cache hit'],
            ['Debounce', 'one call per pause']
          ],
          note: 'A pure function is easier to test, cache and parallelise because it depends only on its arguments.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Purity and immutability',
            body:
              'A pure function returns the same output for the same input and changes nothing outside itself. No globals, no DOM, no random, no time. Pure functions are the easiest unit to test and the easiest to reason about.\n\nImmutability means updating by creating a new value instead of mutating the old one. That makes change detection trivial and prevents a whole class of shared-reference bugs.',
            code: {
              lang: 'javascript',
              text:
                '// impure: depends on and changes outer state\nlet total = 0;\nfunction addImpure(n) { total += n; return total; }\n\n// pure\nfunction add(a, b) { return a + b; }\n\n// immutable update\nconst user = { name: "Ada", age: 36 };\nconst older = { ...user, age: 37 };\n\nconst list = [1, 2, 3];\nconst withoutTwo = list.filter((n) => n !== 2);\nlist; // unchanged'
            }
          },
          {
            kind: 'Concept',
            title: 'Composition over inheritance',
            body:
              'Small functions compose: the output of one is the input of the next. <code>pipe</code> reads left to right, <code>compose</code> right to left. Either way, each step stays independently testable.\n\nThis is the same idea as chaining array methods, but it works for any value and any arity.',
            code: {
              lang: 'javascript',
              text:
                "const pipe = (...fns) => (value) =>\n  fns.reduce((acc, fn) => fn(acc), value);\n\nconst trim = (s) => s.trim();\nconst lower = (s) => s.toLowerCase();\nconst slug = (s) => s.replace(/\\s+/g, \"-\");\n\nconst toSlug = pipe(trim, lower, slug);\ntoSlug(\"  Hello World  \"); // \"hello-world\"\n\nconst double = (n) => n * 2;\nconst inc = (n) => n + 1;\npipe(double, inc)(5); // 11"
            }
          },
          {
            kind: 'Concept',
            title: 'Memoization',
            body:
              'Memoization caches a function’s result by its arguments. It only works for pure functions, and only pays when the function is expensive and called repeatedly with the same inputs.\n\nFor one argument that is an object, a <code>WeakMap</code> avoids leaks. For several arguments, build a stable key — but remember that object keys need identity, not structural equality.',
            code: {
              lang: 'javascript',
              text:
                'function memoize(fn) {\n  const cache = new Map();\n  return function memoized(...args) {\n    const key = JSON.stringify(args);\n    if (cache.has(key)) return cache.get(key);\n    const value = fn.apply(this, args);\n    cache.set(key, value);\n    return value;\n  };\n}\n\nconst slowFib = (n) => n < 2 ? n : slowFib(n - 1) + slowFib(n - 2);\nconst fib = memoize((n) => n < 2 ? n : fib(n - 1) + fib(n - 2));\nfib(40); // fast\n\nconst byObject = new WeakMap();'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Memoizing an impure function caches stale results. If the answer depends on time, random or external state, do not memoize it.'
            }
          },
          {
            kind: 'Concept',
            title: 'Debounce and throttle',
            body:
              'Debounce waits for a pause: the function runs once after the events stop. Throttle runs at most once per interval while events continue. Use debounce for search input and resize handlers; throttle for scroll and pointer tracking.\n\nBoth return a wrapper. Keep the timer in the closure and provide a cancel method for cleanup.',
            code: {
              lang: 'javascript',
              text:
                'function debounce(fn, delay = 300) {\n  let timer;\n  function debounced(...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), delay);\n  }\n  debounced.cancel = () => clearTimeout(timer);\n  return debounced;\n}\n\nfunction throttle(fn, interval = 100) {\n  let last = 0;\n  return function throttled(...args) {\n    const now = Date.now();\n    if (now - last >= interval) {\n      last = now;\n      fn.apply(this, args);\n    }\n  };\n}\n\nconst search = debounce((q) => fetchResults(q), 250);'
            }
          }
        ]
      },
      {
        id: 'modern-js/metaprogramming',
        title: 'Proxy, Reflect and meta-programming',
        summary: 'Intercept property access, tag templates safely, and know when this power is the wrong tool.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Proxy trap', 'per operation'],
            ['Reflect', 'default behaviour'],
            ['Tagged template', 'one call'],
            ['Overuse', 'hard to debug']
          ],
          note: 'Meta-programming is powerful and invisible. Use it in libraries, not in everyday application code.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Proxy intercepts operations',
            body:
              'A <code>Proxy</code> wraps an object and runs a trap for each operation: <code>get</code>, <code>set</code>, <code>has</code>, <code>deleteProperty</code>, <code>apply</code> and more. It enables validation, logging, defaults and reactive state.\n\nThe trap receives the target, the property and the receiver. Return the value you want the caller to see.',
            code: {
              lang: 'javascript',
              text:
                'const user = { name: "Ada" };\n\nconst strict = new Proxy(user, {\n  set(target, key, value) {\n    if (typeof value !== "string") {\n      throw new TypeError(key + " must be a string");\n    }\n    target[key] = value;\n    return true;\n  },\n  get(target, key) {\n    if (!(key in target)) return "missing: " + String(key);\n    return target[key];\n  }\n});\n\nstrict.name = "Grace";\nstrict.age; // "missing: age"'
            }
          },
          {
            kind: 'Concept',
            title: 'Reflect keeps the defaults',
            body:
              '<code>Reflect</code> provides the default behaviour for each trap. Calling <code>Reflect.get</code> or <code>Reflect.set</code> inside a trap forwards the operation correctly, including prototype behaviour.\n\nWithout it, reimplementing defaults by hand is easy to get subtly wrong.',
            code: {
              lang: 'javascript',
              text:
                'const logged = new Proxy({ a: 1 }, {\n  get(target, key, receiver) {\n    console.log("get", String(key));\n    return Reflect.get(target, key, receiver);\n  },\n  set(target, key, value, receiver) {\n    console.log("set", String(key));\n    return Reflect.set(target, key, value, receiver);\n  }\n});\n\nlogged.a;\nlogged.b = 2;\n\nReflect.has(logged, "a"); // true\nReflect.ownKeys(logged);   // ["a", "b"]'
            }
          },
          {
            kind: 'Concept',
            title: 'Tagged templates',
            body:
              'A tag function receives the literal strings and the evaluated values separately. That separation is what makes safe HTML escaping possible: the tag can escape every value while leaving the literal markup alone.\n\nThis is the pattern behind styled-components and many SQL helpers. It is not a licence to build HTML from untrusted input without care.',
            code: {
              lang: 'javascript',
              text:
                'function safeHtml(strings, ...values) {\n  const escaped = values.map((value) =>\n    String(value)\n      .replace(/&/g, "&amp;")\n      .replace(/</g, "&lt;")\n      .replace(/>/g, "&gt;")\n  );\n  return strings.reduce((out, part, i) =>\n    out + part + (escaped[i] || ""), "");\n}\n\nconst name = "<img src=x onerror=alert(1)>";\n// safeHtml`<p>Hello ${name}</p>`\n// "<p>Hello &lt;img ...&gt;</p>"'
            }
          },
          {
            kind: 'Concept',
            title: 'Use it sparingly',
            body:
              'Meta-programming hides behaviour. A Proxy that rewrites every property access makes stack traces and debugger inspection confusing, and it can break libraries that expect plain objects.\n\nReach for it when you are building a framework, a validation layer or a developer tool. In application code, an explicit function is almost always clearer. Prefer language features over clever interception.',
            viz: {
              type: 'table',
              head: ['Goal', 'Prefer', 'Avoid'],
              rows: [
                ['Validate input', 'explicit schema', 'Proxy on every object'],
                ['Defaults', '?? and destructuring', 'get trap magic'],
                ['Logging', 'a wrapper function', 'global Proxy'],
                ['Reactive state', 'a state library', 'hand-rolled traps'],
                ['Safe HTML', 'textContent / sanitiser', 'string concatenation']
              ],
              caption: 'Explicit beats clever when someone else has to debug it.'
            },
            callout: {
              kind: 'tip',
              label: 'Rule of thumb',
              text: 'If you cannot explain the behaviour by reading the call site, the abstraction is too clever.'
            }
          }
        ]
      }
    ]
  }
);
