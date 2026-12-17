/* Deep JavaScript pack — testing, workers and streams, security, Node.js,
   and the modern syntax and Intl features that interviews ask about. */
window.COURSE = window.COURSE || { modules: [] };

COURSE.modules.push(
  {
    id: 'testing',
    num: '46',
    track: 'JavaScript',
    title: 'Testing & Code Quality',
    tier: 'Intermediate',
    blurb: 'How to know your own code is correct: small tests, table-driven cases, edge cases first, and a review habit that catches what tests miss.',
    lessons: [
      {
        id: 'testing/first-tests',
        title: 'Write tests that find bugs',
        summary: 'Arrange–act–assert, table-driven cases, the edge cases worth writing first, and what makes a test worth keeping.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Unit test', 'one behaviour'],
            ['Integration test', 'real boundaries'],
            ['Edge cases', 'empty, one, max, duplicate'],
            ['Flaky test', 'worse than no test']
          ],
          note: 'A test that cannot fail is documentation. Make the failure possible, then make it meaningful.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Arrange, act, assert',
            body:
              `A test has three parts: build the input, run the thing once, and assert the output. Keep them visually separate. A test that arranges inside the assertion is a test you cannot debug when it fails.

Test behaviour, not implementation. If renaming a private helper breaks ten tests, the tests were describing the code instead of the contract. Assert the observable result, and let the internals change freely.`,
            code: {
              lang: 'javascript',
              text:
`import { test } from 'node:test';
import assert from 'node:assert/strict';

function parsePrice(text) {
  const value = Number(String(text).replace(/[^0-9.]/g, ''));
  if (Number.isNaN(value)) throw new TypeError('not a price');
  return Math.round(value * 100);
}

test('parsePrice reads a currency string', () => {
  // arrange
  const input = '$12.34';

  // act
  const cents = parsePrice(input);

  // assert
  assert.equal(cents, 1234);
});

test('parsePrice rejects junk', () => {
  assert.throws(() => parsePrice('free'), /not a price/);
});`
            }
          },
          {
            kind: 'Concept',
            title: 'Edge cases are the test suite',
            body:
              `Before writing more happy paths, write the boundaries: empty input, one element, duplicates, negative numbers, the maximum size, and invalid input. Those are the cases that break real code, and they are also the cases an interviewer will ask about.

A table of cases is easier to extend and to read than five near-identical tests. When one row fails, the row name tells you what broke.`,
            code: {
              lang: 'javascript',
              text:
`const cases = [
  { name: 'empty', input: [], expected: 0 },
  { name: 'one item', input: [7], expected: 7 },
  { name: 'duplicates', input: [2, 2, 2], expected: 6 },
  { name: 'negatives', input: [-1, -2, 3], expected: 0 },
  { name: 'max values', input: [Number.MAX_SAFE_INTEGER, 1], expected: Infinity }
];

for (const { name, input, expected } of cases) {
  test('sum: ' + name, () => {
    assert.equal(sum(input), expected);
  });
}`
            },
            callout: {
              kind: 'tip',
              label: 'Interview habit',
              text: 'Say the edge cases before you write the loop: “empty, one, duplicates, negatives, and the maximum size.” It shows the thinking even before the code exists.'
            }
          },
          {
            kind: 'Concept',
            title: 'The test you should delete',
            body:
              `Delete a test that cannot fail: a snapshot nobody reads, an assertion that repeats the implementation, or a test that sleeps and hopes. Those tests add time and confidence without adding information.

Keep tests fast, deterministic and independent. A flaky test trains the team to ignore red builds, which is worse than having no test at all. Mock the clock and the network, not the function under test.`,
            viz: {
              type: 'table',
              head: ['Test smell', 'What it hides', 'Fix'],
              rows: [
                ['Sleeps for timing', 'race conditions', 'fake timers, inject the clock'],
                ['Asserts internals', 'refactors become failures', 'assert the contract'],
                ['Depends on order', 'one failure cascades', 'build state in each test'],
                ['Hits the network', 'random failures', 'mock at the boundary'],
                ['No assertion', 'nothing at all', 'delete it or assert the result']
              ],
              caption: 'A test suite is a tool. A tool that cries wolf gets ignored.'
            }
          }
        ]
      },
      {
        id: 'testing/debugging-and-review',
        title: 'Debugging and reviewing your own code',
        summary: 'Reproduce before fixing, read the stack from your frame outward, bisect the change, and review with a checklist instead of a mood.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Reproduce', 'before you change anything'],
            ['Bisect', 'halve the suspect range'],
            ['Review', 'input, state, output, limits'],
            ['Log', 'facts, not feelings']
          ],
          note: 'A bug you cannot reproduce is a bug you do not understand yet.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Reproduce, then bisect',
            body:
              `First make the failure happen on demand, in the smallest input you can find. A bug you cannot reproduce is a bug you do not understand. Shrink the input until removing anything makes the failure disappear — that is the minimal case.

Then bisect: comment out half the recent change, or use <code>git bisect</code> across commits. Every check halves the suspect range, so ten checks cover a thousand candidates. Guessing is linear; bisecting is logarithmic.`,
            code: {
              lang: 'javascript',
              text:
`// step 1: reproduce it as a failing test
test('total is 0 for an empty cart', () => {
  assert.equal(total([]), 0);
});

// step 2: print the actual state, not a guess
function total(items) {
  const sum = items.reduce((acc, item) => acc + item.price, 0);
  console.log({ count: items.length, sum, items });
  return sum;
}

// step 3: shrink the failing input until nothing can be removed
// [] fails -> the bug is in the empty case, not in pricing.`
            }
          },
          {
            kind: 'Concept',
            title: 'Read a stack trace like a map',
            body:
              `Read the stack from the top: the exact line that threw, then the function that called it, and so on. Your frame is the first one you recognise; everything above it belongs to the library.

Distinguish the three error families: a syntax error means the file never ran, a type error means a value was not the shape you assumed, and a reference error means the name did not exist. Each one points at a different layer, so the first question is “which family is this?”.`,
            viz: {
              type: 'flow',
              nodes: [
                { id: 'a', label: 'TypeError: cannot read properties of undefined', kind: 'start' },
                { id: 'b', label: 'top frame: your function, line 42' },
                { id: 'c', label: 'who called it? the request handler' },
                { id: 'd', label: 'who called that? the framework' },
                { id: 'e', label: 'fix the missing value at its source', kind: 'end' }
              ],
              caption: 'The useful frame is usually the first one that is yours. The rest is context, not blame.'
            }
          },
          {
            kind: 'Concept',
            title: 'A review checklist beats a mood',
            body:
              `Review in four passes, one question each: inputs (null, empty, wrong type), state (what mutates, what is shared), output (shape, error path), and limits (size, time, memory). Four short passes catch more than one long stare.

Look for the same six things every time: an off-by-one boundary, a missing <code>await</code>, a mutated shared array, a swallowed error, an unhandled rejection, and a comparison of objects by value. Keep the list short enough to actually use.`,
            code: {
              lang: 'javascript',
              text:
`// the six review questions, as comments you can paste
async function loadUser(id) {
  if (typeof id !== 'string' || !id) throw new TypeError('id'); // input
  const response = await fetch('/api/users/' + id);              // await
  if (!response.ok) throw new Error('status ' + response.status); // error path
  const user = await response.json();                             // parse
  return { ...user, id };                                         // no mutation
}

// callers must handle rejection, or the process warns
loadUser('42').catch((error) => console.error(error));`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'An unhandled promise rejection can crash Node by default. Every <code>async</code> call needs an <code>await</code>, a <code>.catch</code>, or a documented reason it cannot fail.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'workers-streams',
    num: '47',
    track: 'JavaScript',
    title: 'Workers, Streams & Offline',
    tier: 'Advanced',
    blurb: 'Keep the main thread free, process data before it arrives, and make the app work when the network does not: workers, streams and service workers.',
    lessons: [
      {
        id: 'workers-streams/workers',
        title: 'Web Workers and the main thread',
        summary: 'Why a long loop freezes the page, how postMessage moves work off the main thread, and when a worker is the wrong answer.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Main thread', 'rendering + events'],
            ['Worker', 'separate thread, no DOM'],
            ['Message', 'structured clone'],
            ['Transferable', 'moves ownership']
          ],
          note: 'A worker removes blocking, not work. The same total CPU still has to happen somewhere.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'One thread means one queue',
            body:
              `The main thread runs your JavaScript, style calculation, layout and paint. A five-second loop blocks all of them, so the page stops responding even though the CPU is busy.

A worker has its own thread and its own event loop, but no DOM, no <code>window</code> and no direct access to page state. Move the heavy computation there and send the result back with <code>postMessage</code>.`,
            viz: {
              type: 'graph',
              width: 460,
              height: 190,
              nodes: [
                { id: 'main', label: 'main thread', x: 110, y: 95, state: 'active' },
                { id: 'worker', label: 'worker', x: 330, y: 95 },
                { id: 'ui', label: 'render + input', x: 110, y: 35 },
                { id: 'cpu', label: 'heavy compute', x: 330, y: 155 }
              ],
              edges: [['ui', 'main'], ['main', 'worker'], ['worker', 'cpu'], ['worker', 'main']],
              caption: 'The page stays responsive because the loop is no longer between input events.'
            },
            code: {
              lang: 'javascript',
              text:
`// main.js
const worker = new Worker('worker.js', { type: 'module' });

worker.postMessage({ numbers: largeArray });
worker.onmessage = (event) => {
  render(event.data.total);
};

// worker.js
self.onmessage = (event) => {
  const total = event.data.numbers.reduce((a, b) => a + b, 0);
  self.postMessage({ total });
};`
            }
          },
          {
            kind: 'Concept',
            title: 'Copying, transferring and pooling',
            body:
              `Messages are copied with structured clone. Copying a 100 MB array costs real time, which can erase the benefit of moving the work. Transfer the buffer instead: ownership moves without a copy, but the sender loses access.

Creating a worker per task is expensive. Keep a small pool and queue work onto it, exactly like a thread pool on a server. Terminate workers you no longer need, or they keep the page alive.`,
            code: {
              lang: 'javascript',
              text:
`// zero-copy handoff: the buffer moves, it is not cloned
const buffer = new Float64Array(10_000_000);
worker.postMessage({ buffer: buffer.buffer }, [buffer.buffer]);

// after transfer, the main thread can no longer read it
console.log(buffer.byteLength); // 0

// pool: reuse workers instead of creating one per job
class WorkerPool {
  #workers = [];
  #queue = [];

  constructor(url, size = navigator.hardwareConcurrency || 4) {
    for (let i = 0; i < size; i++) {
      const worker = new Worker(url, { type: 'module' });
      worker.onmessage = (event) => {
        const job = this.#queue.shift();
        job.resolve(event.data);
      };
      this.#workers.push(worker);
    }
  }
}`
            },
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'A worker cannot touch the DOM. If the computation needs layout, measure on the main thread, compute in the worker, then write the result back on the main thread.'
            }
          }
        ]
      },
      {
        id: 'workers-streams/streams-and-offline',
        title: 'Streams and offline-first apps',
        summary: 'Read a response before it finishes, and cache the shell so the app opens without a network — plus the update problem that follows.',
        minutes: 11,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Stream', 'chunks, not one buffer'],
            ['Backpressure', 'reader controls the pace'],
            ['Service worker', 'network proxy for the page'],
            ['Cache strategy', 'cache-first vs network-first']
          ],
          note: 'Streaming lowers time to first byte and memory. Offline caching lowers availability of failure — and raises the update problem.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Streams are an async iterable of chunks',
            body:
              `<code>fetch</code> resolves when the headers arrive, not when the body is complete. The body is a readable stream: read chunks as they come, decode them, and handle a partial line at the boundary between chunks.

Backpressure is the point. The reader controls the pace, so a fast producer cannot fill memory. For a large download, pipe through <code>TextDecoderStream</code> or write to a file instead of calling <code>text()</code> on the whole body.`,
            code: {
              lang: 'javascript',
              text:
`const response = await fetch('/api/export');
const decoder = new TextDecoderStream();
response.body.pipeTo(decoder.writable);

let buffer = '';
for await (const chunk of decoder.readable) {
  buffer += chunk;

  // a chunk can split a line: only consume complete lines
  let newline;
  while ((newline = buffer.indexOf('\\n')) !== -1) {
    const line = buffer.slice(0, newline);
    buffer = buffer.slice(newline + 1);
    handle(JSON.parse(line));
  }
}`
            }
          },
          {
            kind: 'Concept',
            title: 'Service workers and cache strategies',
            body:
              `A service worker sits between the page and the network. It can serve from a cache, fetch from the network, or both. Without one, “offline” means an error page.

Choose the strategy per asset. The app shell is cache-first: it must open instantly and is versioned by the build. API data is network-first with a cache fallback: fresh when online, useful when offline. Never cache everything by default, or you will serve stale code forever.`,
            code: {
              lang: 'javascript',
              text:
`self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(event.request));
    return;
  }
  event.respondWith(cacheFirst(event.request));
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  return cached || fetch(request);
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    const cache = await caches.open('api-v1');
    cache.put(request, response.clone());
    return response;
  } catch (error) {
    return (await caches.match(request)) || Response.error();
  }
}`
            },
            viz: {
              type: 'flow',
              nodes: [
                { id: 'a', label: 'page requests an asset', kind: 'start' },
                { id: 'b', label: 'service worker intercepts', kind: 'decision' },
                { id: 'c', label: 'cache-first: shell, images' },
                { id: 'd', label: 'network-first: API data' },
                { id: 'e', label: 'offline fallback: last good copy', kind: 'end' }
              ],
              caption: 'One worker, several strategies. Pick per request, not once for the whole app.'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A cache-first HTML strategy can pin users to an old version forever. Version the cache name, delete old caches on activate, and give the user a way to reload.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'js-security',
    num: '48',
    track: 'JavaScript',
    title: 'JavaScript Security',
    tier: 'Advanced',
    blurb: 'The four attacks every JavaScript developer should be able to name and stop: XSS, CSRF, prototype pollution and supply-chain risk.',
    lessons: [
      {
        id: 'js-security/xss-and-injection',
        title: 'XSS, injection and escaping',
        summary: 'How untrusted text becomes code, where the dangerous sinks are, and why escaping belongs at the output, not the input.',
        minutes: 11,
        ref: {
          title: 'Key facts',
          complexity: [
            ['textContent', 'safe text'],
            ['innerHTML', 'parses markup'],
            ['URL sink', 'javascript: is code'],
            ['CSP', 'second line of defence']
          ],
          note: 'Escape at the sink where the value is interpreted. Escaping at input breaks data and misses new sinks.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'XSS is data that becomes code',
            body:
              `Cross-site scripting happens when user text is placed somewhere the browser interprets as markup or script. A comment of <code>&lt;img src=x onerror=alert(1)&gt;</code> is harmless as text and executable as HTML.

The dangerous sinks are <code>innerHTML</code>, <code>insertAdjacentHTML</code>, <code>document.write</code>, an <code>href</code> starting with <code>javascript:</code>, and <code>eval</code>. Prefer <code>textContent</code>, <code>createElement</code> and <code>setAttribute</code> for values you do not control.`,
            code: {
              lang: 'javascript',
              text:
`// unsafe: the browser parses this string
list.innerHTML = '<li>' + user.name + '</li>';

// safe: a text node, never parsed
const item = document.createElement('li');
item.textContent = user.name;
list.append(item);

// unsafe URL: javascript:alert(1)
link.href = user.website;

// safe URL: allow only http and https
const url = new URL(user.website);
if (url.protocol === 'https:' || url.protocol === 'http:') {
  link.href = url.href;
} else {
  link.removeAttribute('href');
}`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Sanitising on input is not enough: the same value can be safe in one place and dangerous in another. Escape on output, at the exact sink.'
            }
          },
          {
            kind: 'Concept',
            title: 'Trusted Types and content security policy',
            body:
              `CSP is a response header that limits what the page can load and execute. <code>script-src 'self'</code> blocks inline scripts; a nonce allows exactly the scripts you emitted. It is a second line of defence, not a replacement for escaping.

Trusted Types go further: they make the dangerous sinks refuse plain strings, so <code>innerHTML = value</code> becomes a type error until the value passes a policy. That turns a class of XSS bugs into a build-time failure.`,
            code: {
              lang: 'javascript',
              text:
`// response header from the server
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'nonce-<random-per-request>';
  object-src 'none';
  base-uri 'none';

// in the page, only this script may run
<script nonce="<random-per-request>" src="/app.js"></script>

// Trusted Types policy, created once per page
const policy = trustedTypes.createPolicy('app', {
  createHTML: (input) => sanitize(input)
});

element.innerHTML = policy.createHTML(untrusted);`
            },
            viz: {
              type: 'table',
              head: ['Defence', 'Blocks', 'Does not block'],
              rows: [
                ['textContent', 'HTML injection', 'logic bugs in the data'],
                ['Escaping on output', 'the current sink', 'a new sink you forgot'],
                ['CSP', 'inline and foreign scripts', 'a bug in your own bundle'],
                ['Trusted Types', 'string-to-HTML sinks', 'server-side injection'],
                ['HttpOnly cookie', 'token theft by script', 'XSS that acts as the user']
              ],
              caption: 'Layers, not one silver bullet. Each row removes a different failure.'
            }
          }
        ]
      },
      {
        id: 'js-security/csrf-and-supply-chain',
        title: 'CSRF, storage and supply chain',
        summary: 'Why a cookie is sent by another site, how SameSite and CSRF tokens stop it, where tokens belong, and how a dependency becomes an attack.',
        minutes: 11,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Cookie', 'sent automatically'],
            ['SameSite=Lax', 'blocks cross-site POST'],
            ['CSRF token', 'proof of intent'],
            ['localStorage', 'readable by any script']
          ],
          note: 'A cookie authenticates the browser, not the user’s intent. CSRF is the gap between the two.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'CSRF is a request you did not intend',
            body:
              `A cookie is attached to every matching request, including a form on another site. So a page at evil.example can submit a POST to your bank and the browser will attach the session cookie. That is cross-site request forgery.

Defend in layers: set cookies <code>SameSite=Lax</code> or <code>Strict</code>, require a CSRF token that only your page can read, and check the <code>Origin</code> header. GET requests should never change state, because they are the easiest to trigger.`,
            code: {
              lang: 'javascript',
              text:
`// server: issue a token per session and check it on writes
app.use((req, res, next) => {
  res.cookie('session', sessionId, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/'
  });
  next();
});

app.post('/transfer', (req, res) => {
  const token = req.get('x-csrf-token');
  if (!token || !timingSafeEqual(token, req.session.csrfToken)) {
    return res.status(403).json({ error: 'csrf' });
  }
  if (req.get('origin') !== 'https://app.example') {
    return res.status(403).json({ error: 'origin' });
  }
  transfer(req.body);
});`
            }
          },
          {
            kind: 'Concept',
            title: 'Where a token belongs',
            body:
              `<code>HttpOnly</code> cookies cannot be read by JavaScript, so XSS cannot steal them directly. <code>localStorage</code> is readable by every script on the page, so one XSS bug leaks every token there.

Access tokens can live in memory with a refresh cookie. That gives you short-lived credentials and no readable long-lived secret. Whatever you choose, never put a secret in a URL, a log line, or client-side code.`,
            viz: {
              type: 'table',
              head: ['Storage', 'XSS can read it?', 'Good for'],
              rows: [
                ['HttpOnly cookie', 'no', 'session and refresh tokens'],
                ['Memory variable', 'yes, while running', 'short-lived access tokens'],
                ['sessionStorage', 'yes', 'per-tab UI state'],
                ['localStorage', 'yes', 'non-sensitive preferences'],
                ['URL query', 'yes, and in logs', 'nothing secret']
              ],
              caption: 'Any script on your page can read anything except an HttpOnly cookie.'
            },
            callout: {
              kind: 'tip',
              label: 'Interview line',
              text: '“The cookie authenticates the browser. The CSRF token proves the request came from my page.” Two sentences that explain the whole defence.'
            }
          },
          {
            kind: 'Concept',
            title: 'Supply chain and prototype pollution',
            body:
              `Your dependency tree runs with your privileges. A compromised package can read environment variables and tokens at build or run time. Lock the versions, review install scripts, and prefer fewer dependencies over clever ones.

Prototype pollution is the language-level version: merging untrusted JSON with a <code>__proto__</code> key can add properties to every object. Validate the shape of input, create objects with <code>Object.create(null)</code> when keys are arbitrary, and never deep-merge untrusted data into shared objects.`,
            code: {
              lang: 'javascript',
              text:
`// vulnerable: a key named __proto__ reaches the prototype
function merge(target, source) {
  for (const key in source) {
    if (typeof source[key] === 'object') {
      target[key] = target[key] || {};
      merge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

// safer: reject dangerous keys and use a null prototype
function safeMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    const value = source[key];
    if (value && typeof value === 'object') {
      const child = Object.prototype.hasOwnProperty.call(target, key) ? target[key] : Object.create(null);
      target[key] = safeMerge(child, value);
    } else {
      target[key] = value;
    }
  }
  return target;
}`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Assigning to <code>obj.__proto__</code> does not create a property; it changes the prototype. That is why the dangerous keys are called out by name, not filtered by “looks odd”.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'node-backend',
    num: '49',
    track: 'JavaScript',
    title: 'Node.js & Backend JavaScript',
    tier: 'Advanced',
    blurb: 'The same language on the server: a different event loop, real files, streams, environment variables, graceful shutdown and worker threads.',
    lessons: [
      {
        id: 'node-backend/node-runtime',
        title: 'Node: the other host',
        summary: 'What changes on the server, how to read and stream files, how to handle errors, and how to shut down without dropping requests.',
        minutes: 12,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Event loop', 'same shape, different phases'],
            ['fs', 'async by default'],
            ['env', 'strings, never secrets in code'],
            ['Shutdown', 'stop accepting, drain, exit']
          ],
          note: 'Node is single-threaded for JavaScript, but libuv runs the file system and DNS in a thread pool.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'What is different in Node',
            body:
              `The language is the same; the host is not. Node gives you <code>fs</code>, <code>http</code>, <code>process</code>, <code>Buffer</code> and timers with a different precision. There is no DOM, and <code>fetch</code> exists but is not tied to a page.

The event loop still runs one piece of JavaScript at a time. File system calls, DNS lookups and compression run on a libuv thread pool, which is why CPU-heavy JavaScript still blocks the server: it occupies the one thread that accepts and dispatches everything.`,
            viz: {
              type: 'table',
              head: ['Task', 'Where it runs', 'Blocks the server?'],
              rows: [
                ['JSON parse of 50 MB', 'the JS thread', 'yes'],
                ['fs.readFile', 'libuv thread pool', 'no'],
                ['bcrypt hash', 'libuv thread pool', 'no, if async'],
                ['image resize in JS', 'the JS thread', 'yes'],
                ['SQL query', 'the database', 'no, but the connection is limited'],
                ['large sort in JS', 'the JS thread', 'yes']
              ],
              caption: 'The single thread runs callbacks. Anything long on it delays every other request.'
            },
            code: {
              lang: 'javascript',
              text:
`import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const server = createServer(async (req, res) => {
  if (req.url !== '/health') {
    res.writeHead(404).end();
    return;
  }
  const packageJson = await readFile('./package.json', 'utf8');
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ name: JSON.parse(packageJson).name }));
});

server.listen(process.env.PORT || 3000, '127.0.0.1');`
            }
          },
          {
            kind: 'Concept',
            title: 'Streams, backpressure and pipes',
            body:
              `A file larger than memory must be streamed. <code>createReadStream</code> reads chunks and <code>pipe</code> respects backpressure: when the destination is full, the source pauses. That is the reason to pipe instead of buffering.

Errors do not travel through <code>pipe</code> automatically. Attach error handlers to both streams and handle the destination’s <code>finish</code> event, or a failed write looks like a successful request.`,
            code: {
              lang: 'javascript',
              text:
`import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

try {
  await pipeline(
    createReadStream('access.log'),
    createGzip(),
    createWriteStream('access.log.gz')
  );
  console.log('compressed');
} catch (error) {
  // pipeline forwards errors and closes every stream
  console.error('failed', error);
}`
            }
          },
          {
            kind: 'Concept',
            title: 'Environment, errors and graceful shutdown',
            body:
              `Configuration belongs in the environment, never in the repository. Validate it at startup and fail fast: a missing database URL should stop the process, not throw on the first request.

On SIGTERM, stop accepting new connections, finish in-flight requests, close the database pool, then exit. A process that dies instantly drops requests mid-write, and one that never exits makes deploys hang. Use a timeout so a stuck request cannot block a deploy forever.`,
            code: {
              lang: 'javascript',
              text:
`const config = {
  port: Number(process.env.PORT || 3000),
  database: process.env.DATABASE_URL
};

if (!config.database) {
  console.error('DATABASE_URL is required');
  process.exit(1);
}

let closing = false;

process.on('SIGTERM', async () => {
  closing = true;
  server.close(); // stop accepting new connections
  console.log('draining');

  const deadline = setTimeout(() => process.exit(1), 10_000);
  await pool.end(); // finish in-flight queries
  clearTimeout(deadline);
  process.exit(0);
});`
            },
            callout: {
              kind: 'tip',
              label: 'Interview line',
              text: '“Node runs JavaScript on one thread, but the file system and DNS use a thread pool. So I keep CPU work off the request path and stream large files.”'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'modern-syntax',
    num: '50',
    track: 'JavaScript',
    title: 'Modern Syntax & Intl',
    tier: 'Intermediate',
    blurb: 'Spread and rest, optional chaining, nullish defaults, the newer array methods, and Intl for dates, numbers and sorting that respect a locale.',
    lessons: [
      {
        id: 'modern-syntax/spread-and-chaining',
        title: 'Spread, rest and safe access',
        summary: 'Copy instead of mutate, collect arguments, default only when nullish, and stop writing nested existence checks.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Spread', 'shallow copy only'],
            ['Rest', 'collects remaining items'],
            ['?.', 'stops at null or undefined'],
            ['??', 'falls back only for null or undefined']
          ],
          note: 'Spread is one level deep. Nested objects are still shared, which is the source of most “copy” bugs.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Spread copies one level',
            body:
              `Spread builds a new array or object with the same values. For objects, those values are references, so a nested object is shared between the original and the copy. Mutating the copy mutates the nested original.

Use spread for updates that should not mutate shared state, and structuredClone for a truly deep copy of data that supports it. Functions, DOM nodes and class instances do not survive structured clone, so deep copying is a decision, not a default.`,
            code: {
              lang: 'javascript',
              text:
`const original = { name: 'Ada', address: { city: 'London' } };

const shallow = { ...original };
shallow.address.city = 'Paris';
console.log(original.address.city); // "Paris" — shared!

const deep = structuredClone(original);
deep.address.city = 'Berlin';
console.log(original.address.city); // "Paris" — independent

// updating without mutating
const updated = { ...original, name: 'Grace' };`
            }
          },
          {
            kind: 'Concept',
            title: 'Optional chaining and nullish defaults',
            body:
              `<code>?.</code> stops at <code>null</code> or <code>undefined</code> and returns <code>undefined</code>. It does not protect you from a missing function, a wrong type, or a getter that throws. Use it for genuinely optional data, not to silence a bug.

<code>??</code> falls back only for <code>null</code> and <code>undefined</code>. <code>||</code> also falls back for <code>0</code>, <code>''</code> and <code>false</code>, which is a real bug for counts, quantities and booleans. Pick the operator by the meaning of “missing”.`,
            code: {
              lang: 'javascript',
              text:
`const user = { profile: null, settings: { theme: '' } };

user.profile?.avatar?.url; // undefined, no throw
user.profile.avatar.url;   // TypeError: cannot read properties

const count = 0;
const a = count || 10; // 10, wrong for a real zero
const b = count ?? 10; // 0

const theme = user.settings?.theme ?? 'light'; // "", not "light"
const theme2 = user.settings?.theme || 'light'; // "light"

// calling an optional function safely
user.onSave?.(data);`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Optional chaining hides a broken data shape. If a value must exist, let the error happen — a TypeError at the boundary is easier to fix than undefined three layers later.'
            }
          },
          {
            kind: 'Concept',
            title: 'New array methods worth knowing',
            body:
              `Modern methods replace patterns that used to need loops: <code>at(-1)</code> reads from the end, <code>findLast</code> searches backwards, <code>toSorted</code> and <code>toReversed</code> return copies instead of mutating, and <code>Object.groupBy</code> groups without a reducer.

Know which ones mutate. <code>sort</code>, <code>reverse</code>, <code>splice</code>, <code>push</code> and <code>pop</code> change the original. The <code>to…</code> copies do not. Reaching for the copy version is the simplest way to stop sharing state by accident.`,
            code: {
              lang: 'javascript',
              text:
`const nums = [3, 1, 2];

nums.at(-1);              // 2
nums.toSorted((a, b) => a - b); // [1, 2, 3]
nums;                      // [3, 1, 2] unchanged

const users = [
  { name: 'Ada', role: 'admin' },
  { name: 'Alan', role: 'admin' },
  { name: 'Grace', role: 'user' }
];

Object.groupBy(users, (user) => user.role);
// { admin: [Ada, Alan], user: [Grace] }`
            }
          }
        ]
      },
      {
        id: 'modern-syntax/intl-and-sorting',
        title: 'Intl: dates, numbers and sorting',
        summary: 'Format dates and money per locale, compare strings correctly, and stop hard-coding time zones and separators.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Intl.DateTimeFormat', 'locale-aware dates'],
            ['Intl.NumberFormat', 'money, percent, units'],
            ['Intl.Collator', 'correct string order'],
            ['Time zones', 'store UTC, show local']
          ],
          note: 'Never build a date string by concatenation. Locale rules include order, separators and calendars you will get wrong.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Format dates and money with Intl',
            body:
              `Store timestamps as UTC or epoch milliseconds and format only at the edge. A date string without a zone is ambiguous, and “tomorrow” differs by up to a day across zones.

<code>Intl.DateTimeFormat</code> fixes the order and the separators per locale. <code>Intl.NumberFormat</code> handles currency symbols, grouping and decimals, including locales that group differently.`,
            code: {
              lang: 'javascript',
              text:
`const when = new Date('2027-01-01T00:00:00Z');

new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'Asia/Kolkata'
}).format(when); // "1 Jan 2027"

new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR'
}).format(1234567.5); // "₹12,34,567.50"

new Intl.NumberFormat('de-DE', {
  style: 'percent',
  maximumFractionDigits: 1
}).format(0.256); // "25,6 %"`
            },
            viz: {
              type: 'table',
              head: ['Locale', 'Number', 'Formatted'],
              rows: [
                ['en-US', '1234567.5', '1,234,567.5'],
                ['en-IN', '1234567.5', '12,34,567.5'],
                ['de-DE', '1234567.5', '1.234.567,5'],
                ['fr-FR', '1234567.5', '1 234 567,5']
              ],
              caption: 'Separators and grouping are locale decisions. Hand-rolled formatting is a bug in most of the world.'
            }
          },
          {
            kind: 'Concept',
            title: 'Compare strings with a collator',
            body:
              `The default comparison uses UTF-16 code units, so uppercase sorts before lowercase and accented letters land far from their base letters. <code>localeCompare</code> or <code>Intl.Collator</code> orders words the way readers of that language expect.

Create one collator and reuse it; constructing one per comparison is slow in a sort. Pass <code>sensitivity: 'base'</code> when case should not matter, and <code>numeric: true</code> so “file 2” comes before “file 10”.`,
            code: {
              lang: 'javascript',
              text:
`const collator = new Intl.Collator('en', {
  numeric: true,
  sensitivity: 'base'
});

['file10', 'file2', 'File1'].sort(collator.compare);
// ["File1", "file2", "file10"]

['zebra', 'Ápple', 'apple'].sort(collator.compare);
// ["apple", "Ápple", "zebra"]`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Subtracting two strings in a comparator gives <code>NaN</code>, which is treated as zero. Sort results become engine-dependent and silently unsorted.'
            }
          }
        ]
      }
    ]
  }
);
