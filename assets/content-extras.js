/* Practice quizzes, cheatsheets and coding challenges. */

window.QUIZZES = [
  {
    module: 'start',
    title: 'Start here',
    questions: [
      {
        q: 'What does this print? <code>const a = [1, 2]; const b = a; b.push(3); console.log(a);</code>',
        options: ['[1, 2]', '[1, 2, 3]', 'undefined', 'It throws'],
        answer: 1,
        why: 'b holds the same reference as a, so mutating through b changes the one array.'
      },
      {
        q: 'What is <code>[1, 2] === [1, 2]</code>?',
        options: ['true', 'false', 'NaN', 'It throws'],
        answer: 1,
        why: 'Objects compare by reference. These are two different arrays with equal contents.'
      }
    ]
  },
  {
    module: 'how-js-runs',
    title: 'How JavaScript runs',
    questions: [
      {
        q: 'What order do these log? <code>console.log("1"); setTimeout(() => console.log("2"), 0); Promise.resolve().then(() => console.log("3")); console.log("4");</code>',
        options: ['1, 2, 3, 4', '1, 4, 3, 2', '1, 3, 4, 2', '1, 4, 2, 3'],
        answer: 1,
        why: 'Synchronous code runs first (1, 4), then microtasks (3), then timer tasks (2).'
      },
      {
        q: 'What does <code>defer</code> do on a classic script?',
        options: [
          'Runs it as soon as it downloads',
          'Downloads in parallel and runs after parsing, in order',
          'Prevents it from running at all',
          'Makes it a module'
        ],
        answer: 1,
        why: 'defer keeps document order and waits for parsing, so the DOM is ready when it runs.'
      }
    ]
  },
  {
    module: 'variables-types',
    title: 'Variables, types & operators',
    questions: [
      {
        q: 'What happens? <code>console.log(x); let x = 1;</code>',
        options: ['Prints undefined', 'Prints 1', 'ReferenceError (temporal dead zone)', 'SyntaxError'],
        answer: 2,
        why: 'let is hoisted but uninitialised until its declaration runs. Reading it earlier is a ReferenceError.'
      },
      {
        q: 'What is <code>typeof null</code>?',
        options: ['"null"', '"undefined"', '"object"', '"boolean"'],
        answer: 2,
        why: 'A historical bug in the language. Use <code>value === null</code> to test for null.'
      }
    ]
  },
  {
    module: 'control-flow',
    title: 'Control flow',
    questions: [
      {
        q: 'Which loop walks the values of an array, a Set and a generator with the same syntax?',
        options: ['for...in', 'for...of', 'forEach', 'while'],
        answer: 1,
        why: 'for...of uses the iterator protocol, which all of those implement. for...in walks keys.'
      },
      {
        q: 'What comparison does <code>switch</code> use?',
        options: ['==', '===', 'Object.is', 'It coerces like +'],
        answer: 1,
        why: 'switch uses strict equality, so case "1" will not match the number 1.'
      }
    ]
  },
  {
    module: 'functions-scope',
    title: 'Functions, scope & this',
    questions: [
      {
        q: 'What does this return? <code>function make() { let n = 0; return () => ++n; } const c = make(); c(); c();</code>',
        options: ['0', '1', '2', 'undefined'],
        answer: 2,
        why: 'The returned arrow closes over n. Both calls share the same binding, so the second returns 2.'
      },
      {
        q: 'Where does an arrow function get <code>this</code>?',
        options: ['From the call site', 'From the object it is defined in', 'From the enclosing lexical scope', 'It is always undefined'],
        answer: 2,
        why: 'Arrows have no own this. They capture the this of the scope where they were created.'
      }
    ]
  },
  {
    module: 'objects-prototypes',
    title: 'Objects & prototypes',
    questions: [
      {
        q: 'What is <code>a.x.n</code>? <code>const a = { x: { n: 1 } }; const b = { ...a }; b.x.n = 2;</code>',
        options: ['1', '2', 'undefined', 'It throws'],
        answer: 1,
        why: 'Spread is shallow. Both objects point at the same nested x object.'
      },
      {
        q: 'What happens if you read a <code>#private</code> field from outside its class?',
        options: ['undefined', 'null', 'A SyntaxError', 'The value'],
        answer: 2,
        why: 'Private fields are enforced by the language. Access outside the class body is a syntax error.'
      }
    ]
  },
  {
    module: 'builtins',
    title: 'Built-in data types',
    questions: [
      {
        q: 'What is <code>0.1 + 0.2 === 0.3</code>?',
        options: ['true', 'false', 'NaN', 'It throws'],
        answer: 1,
        why: 'Binary floating point cannot represent 0.1 or 0.2 exactly, so the sum is 0.30000000000000004.'
      },
      {
        q: 'Which key works in a Map but becomes a string in a plain object?',
        options: ['A string', 'A number', 'An object', 'A symbol'],
        answer: 2,
        why: 'Object keys are strings or symbols. Map keys keep their type, including object identity.'
      }
    ]
  },
  {
    module: 'iterables',
    title: 'Iterables & generators',
    questions: [
      {
        q: 'What is the second <code>[...g]</code>? <code>function* gen() { yield 1; } const g = gen(); [...g]; [...g];</code>',
        options: ['[1]', '[]', 'undefined', 'It throws'],
        answer: 1,
        why: 'A generator is its own iterator. Once it is done, it stays done. Call gen() again for a new one.'
      },
      {
        q: 'When does a generator function body start running?',
        options: ['When it is defined', 'When it is called', 'On the first next()', 'When it is spread'],
        answer: 2,
        why: 'Calling a generator only creates the iterator. The body runs up to the first yield on next().'
      }
    ]
  },
  {
    module: 'errors-debugging',
    title: 'Errors & debugging',
    questions: [
      {
        q: 'Which block always runs, whether the try succeeds, throws or returns?',
        options: ['catch', 'finally', 'else', 'default'],
        answer: 1,
        why: 'finally runs on every path. Avoid returning from it, because that overrides the try result.'
      },
      {
        q: 'Does <code>try { fetchData(); } catch (e) {}</code> catch a rejected promise from fetchData?',
        options: ['Yes, always', 'Only in strict mode', 'No, the promise is not awaited', 'Only in Node'],
        answer: 2,
        why: 'A rejection that is not awaited or returned happens outside the try block. Use await or .catch.'
      }
    ]
  },
  {
    module: 'async',
    title: 'Asynchronous JavaScript',
    questions: [
      {
        q: 'What does <code>Promise.all([a, b])</code> do when a rejects?',
        options: ['Waits for b, then rejects', 'Rejects immediately', 'Resolves with undefined', 'Never settles'],
        answer: 1,
        why: 'Promise.all fails fast. Use allSettled if you need every outcome.'
      },
      {
        q: 'What does <code>await</code> pause?',
        options: ['The whole program', 'Only the async function it is in', 'The event loop', 'Nothing'],
        answer: 1,
        why: 'Other tasks keep running. await suspends the async function until the promise settles.'
      }
    ]
  },
  {
    module: 'modules-tooling',
    title: 'Modules & tooling',
    questions: [
      {
        q: 'What happens if you assign to an imported binding?',
        options: ['It changes for every importer', 'It is ignored', 'SyntaxError', 'It creates a local copy'],
        answer: 2,
        why: 'Imports are live read-only views. The exporting module owns the binding.'
      },
      {
        q: 'What does <code>fetch</code> do when the server returns 404?',
        options: ['Rejects the promise', 'Resolves with response.ok false', 'Throws a SyntaxError', 'Retries automatically'],
        answer: 1,
        why: 'fetch only rejects on network failure. Check response.ok for HTTP errors.'
      }
    ]
  },
  {
    module: 'browser-dom',
    title: 'Browser, DOM & events',
    questions: [
      {
        q: 'Event delegation works because events:',
        options: ['Are asynchronous', 'Bubble from the target to ancestors', 'Are cloned for each listener', 'Only fire on the document'],
        answer: 1,
        why: 'One listener on a container can handle events from current and future children as they bubble.'
      },
      {
        q: 'What is the safe way to insert untrusted text?',
        options: ['innerHTML', 'document.write', 'textContent', 'insertAdjacentHTML'],
        answer: 2,
        why: 'textContent treats the value as text. innerHTML parses it as markup, which enables XSS.'
      }
    ]
  },
  {
    module: 'modern-js',
    title: 'Modern JavaScript patterns',
    questions: [
      {
        q: 'When is memoization safe?',
        options: ['For any function', 'Only for pure functions', 'Only for async functions', 'Only for methods'],
        answer: 1,
        why: 'Caching assumes the same input always produces the same output. Impure functions break that assumption.'
      },
      {
        q: 'Which one waits for a pause in events before running?',
        options: ['throttle', 'debounce', 'requestAnimationFrame', 'setInterval'],
        answer: 1,
        why: 'Debounce resets its timer on every event and runs once after the events stop. Throttle runs at a fixed rate.'
      }
    ]
  },
  {
    module: 'big-o',
    title: 'Big-O',
    questions: [
      {
        q: 'Two separate loops, each over n items, is:',
        options: ['O(n²)', 'O(n)', 'O(log n)', 'O(2ⁿ)'],
        answer: 1,
        why: 'Sequential loops add: n + n = 2n, and constants are dropped.'
      },
      {
        q: 'Which of these grows slowest as n gets large?',
        options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'],
        answer: 2,
        why: 'Halving the input each step is logarithmic — the slowest growth of the four.'
      }
    ]
  },
  {
    module: 'arrays',
    title: 'Arrays & strings',
    questions: [
      {
        q: 'Which operation is O(n) on a JavaScript array?',
        options: ['a.push(x)', 'a.pop()', 'a.unshift(x)', 'a[i]'],
        answer: 2,
        why: 'unshift moves every existing element one slot to the right.'
      },
      {
        q: 'The two-pointer pair-sum trick requires the array to be:',
        options: ['sorted', 'unique', 'non-empty', 'of even length'],
        answer: 0,
        why: 'Without order, moving a pointer tells you nothing about whether the sum can improve.'
      }
    ]
  },
  {
    module: 'searching',
    title: 'Searching',
    questions: [
      {
        q: 'Binary search on 1,000,000 sorted items takes about:',
        options: ['1,000,000 steps', '1,000 steps', '20 steps', '2 steps'],
        answer: 2,
        why: 'log₂(1,000,000) ≈ 20. Each comparison halves the range.'
      },
      {
        q: 'What happens if you run binary search on an unsorted array?',
        options: ['It is slower', 'It throws', 'It may return a wrong answer', 'It sorts first'],
        answer: 2,
        why: 'Binary search assumes order. On unsorted data it discards the half that might contain the target.'
      }
    ]
  },
  {
    module: 'sorting',
    title: 'Sorting',
    questions: [
      {
        q: 'What is <code>[10, 9, 1].sort()</code>?',
        options: ['[1, 9, 10]', '[1, 10, 9]', '[10, 9, 1]', 'It throws'],
        answer: 1,
        why: 'No comparator means string comparison: "1" < "10" < "9". Pass (a, b) => a - b.'
      },
      {
        q: 'Merge sort’s extra space cost is:',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 2,
        why: 'Merging builds new arrays holding all n elements.'
      }
    ]
  },
  {
    module: 'hash-maps',
    title: 'Hash maps & sets',
    questions: [
      {
        q: 'In a plain object, do <code>obj[1]</code> and <code>obj["1"]</code> share a key?',
        options: ['Yes, keys become strings', 'No, they are different', 'Only in strict mode', 'Only for numbers above 10'],
        answer: 0,
        why: 'Object keys are strings (or symbols), so the number 1 is stored as "1".'
      },
      {
        q: 'The hash-map two-sum solution costs:',
        options: ['O(n) time, O(1) space', 'O(n) time, O(n) space', 'O(n log n) time, O(1) space', 'O(n²) time, O(n) space'],
        answer: 1,
        why: 'One pass with a map of seen values: linear time, linear memory.'
      }
    ]
  },
  {
    module: 'stacks-queues',
    title: 'Stacks & queues',
    questions: [
      {
        q: 'Which structure does an undo history use?',
        options: ['Queue', 'Stack', 'Heap', 'Trie'],
        answer: 1,
        why: 'The most recent action is undone first — last in, first out.'
      },
      {
        q: 'Calling <code>shift()</code> n times on an array is:',
        options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(1)'],
        answer: 2,
        why: 'Each shift moves the remaining elements, so n shifts cost about n²/2 moves.'
      }
    ]
  },
  {
    module: 'linked-lists',
    title: 'Linked lists',
    questions: [
      {
        q: 'Reading the 500th node of a singly linked list costs:',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 2,
        why: 'There is no indexing. You must follow next from the head.'
      },
      {
        q: 'Floyd’s slow/fast pointer algorithm detects:',
        options: ['Duplicates', 'A cycle', 'The largest value', 'The length in O(1)'],
        answer: 1,
        why: 'If a loop exists, the faster pointer eventually laps the slower one.'
      }
    ]
  },
  {
    module: 'recursion',
    title: 'Recursion & backtracking',
    questions: [
      {
        q: 'A recursive function with no base case will:',
        options: ['Return undefined', 'Loop forever silently', 'Overflow the call stack', 'Be optimised by the engine'],
        answer: 2,
        why: 'Every call adds a frame and nothing ever returns, until the stack limit is hit.'
      },
      {
        q: 'Naive recursive Fibonacci is:',
        options: ['O(n)', 'O(n log n)', 'O(2ⁿ)', 'O(n²)'],
        answer: 2,
        why: 'The same subproblems are recomputed across an exponentially growing call tree.'
      }
    ]
  },
  {
    module: 'trees',
    title: 'Trees',
    questions: [
      {
        q: 'Which traversal of a binary search tree yields sorted values?',
        options: ['Preorder', 'Inorder', 'Postorder', 'Level order'],
        answer: 1,
        why: 'Inorder visits left subtree, node, right subtree — ascending for a BST.'
      },
      {
        q: 'Breadth-first traversal uses a:',
        options: ['Stack', 'Queue', 'Heap', 'Set'],
        answer: 1,
        why: 'A queue keeps the frontier in arrival order, which produces level-by-level output.'
      }
    ]
  },
  {
    module: 'heaps',
    title: 'Heaps',
    questions: [
      {
        q: 'Finding the minimum in a min-heap is:',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 0,
        why: 'The minimum is always at the root, index 0.'
      },
      {
        q: 'To track the k largest values, you keep a:',
        options: ['max-heap of size k', 'min-heap of size k', 'sorted array of size n', 'Set of size k'],
        answer: 1,
        why: 'The min-heap root is the weakest of the current top k, so it is the one to evict.'
      }
    ]
  },
  {
    module: 'graphs',
    title: 'Graphs',
    questions: [
      {
        q: 'Shortest path in an unweighted graph is found with:',
        options: ['DFS', 'BFS', 'Dijkstra', 'Union-find'],
        answer: 1,
        why: 'BFS visits nodes in order of edge count, so the first arrival is the shortest.'
      },
      {
        q: 'Dijkstra’s algorithm fails when the graph has:',
        options: ['Cycles', 'Negative edge weights', 'More than 1,000 nodes', 'Disconnected parts'],
        answer: 1,
        why: 'A negative edge can improve an already-finalised node, breaking the greedy assumption.'
      }
    ]
  },
  {
    module: 'dp',
    title: 'Dynamic programming',
    questions: [
      {
        q: 'DP applies when a problem has overlapping subproblems and:',
        options: ['A sorted input', 'Optimal substructure', 'No recursion', 'Unique values'],
        answer: 1,
        why: 'The optimal answer must be buildable from optimal answers to smaller subproblems.'
      },
      {
        q: 'In 0/1 knapsack with a one-row table, capacity is iterated:',
        options: ['Upward', 'Downward', 'In random order', 'Twice'],
        answer: 1,
        why: 'Descending prevents an item from being reused within the same pass.'
      }
    ]
  },
  {
    module: 'tries',
    title: 'Tries',
    questions: [
      {
        q: 'The difference between <code>search</code> and <code>startsWith</code> is:',
        options: ['Speed', 'The isWord flag', 'The data type', 'Nothing'],
        answer: 1,
        why: 'Both walk the same path; search also requires that a word ends there.'
      },
      {
        q: 'Searching a word of length L in a trie costs:',
        options: ['O(1)', 'O(L)', 'O(n)', 'O(n log n)'],
        answer: 1,
        why: 'One step per character, independent of how many words are stored.'
      }
    ]
  },
  {
    module: 'js-patterns',
    title: 'JS patterns',
    questions: [
      {
        q: 'XOR-ing every value in an array where all but one appear twice leaves:',
        options: ['0', 'The lonely value', 'The largest value', 'NaN'],
        answer: 1,
        why: 'Pairs cancel (x ^ x = 0) and 0 ^ lonely = lonely.'
      },
      {
        q: 'Why is <code>1 &lt;&lt; 31</code> negative in JavaScript?',
        options: ['A bug', 'Bitwise ops use 32-bit signed integers', 'It is a BigInt', 'Because of strict mode'],
        answer: 1,
        why: 'The sign bit is set. Use >>> 0 for an unsigned result, or BigInt for wide values.'
      }
    ]
  },
  {
    module: 'sd-foundations',
    title: 'System design foundations',
    questions: [
      {
        q: 'On a fresh HTTPS request, what happens first?',
        options: ['TLS handshake', 'DNS lookup', 'HTTP request', 'Database query'],
        answer: 1,
        why: 'The browser must resolve the hostname before it can open a TCP connection and negotiate TLS.'
      },
      {
        q: 'Two services in series are each 99.9% available. Roughly what is the combined availability?',
        options: ['99.99%', '99.9%', '99.8%', '100%'],
        answer: 2,
        why: 'Availability multiplies: 0.999 × 0.999 ≈ 0.998, or 99.8%.'
      }
    ]
  },
  {
    module: 'sd-scaling',
    title: 'Load balancing & caching',
    questions: [
      {
        q: 'After a database write, what is the safest cache step?',
        options: ['Update the cache before the write', 'Delete the cached key after the write commits', 'Never expire the key', 'Cache per request'],
        answer: 1,
        why: 'Invalidating after the commit avoids publishing a value the database never accepted. A TTL is the safety net.'
      },
      {
        q: 'What does consistent hashing protect?',
        options: ['TLS certificates', 'The number of keys that move when a node is added', 'Database transactions', 'DNS TTLs'],
        answer: 1,
        why: 'Only the new node’s share of keys moves, instead of reshuffling every key across the fleet.'
      }
    ]
  },
  {
    module: 'sd-data',
    title: 'Data & storage',
    questions: [
      {
        q: 'An index on <code>(user_id, created_at)</code> best supports which query?',
        options: ['Filter by created_at only', 'Filter by user_id and sort by created_at', 'Sort the whole table by id', 'Search text inside a column'],
        answer: 1,
        why: 'Composite indexes follow the leftmost-prefix rule: the first column must be used to use the index efficiently.'
      },
      {
        q: 'What is the main risk of reading from an asynchronous replica?',
        options: ['It cannot serve reads', 'It may return stale data', 'It rejects all writes', 'It loses indexes'],
        answer: 1,
        why: 'Replication lag means a replica may not have seen the latest committed write yet.'
      }
    ]
  },
  {
    module: 'sd-reliability',
    title: 'Async communication & reliability',
    questions: [
      {
        q: 'Why add jitter to retry backoff?',
        options: ['To make retries faster', 'To stop clients retrying in sync', 'To avoid TLS', 'To increase timeouts'],
        answer: 1,
        why: 'Without jitter, every client retries at the same moment and creates a second, synchronized wave of load.'
      },
      {
        q: 'Where should a message go after repeated failures?',
        options: ['Back to the front of the queue', 'A dead-letter queue', 'The database primary', 'Nowhere — drop it silently'],
        answer: 1,
        why: 'A DLQ isolates poison messages so they stop blocking the partition, and keeps them for inspection.'
      }
    ]
  },
  {
    module: 'sd-systems',
    title: 'Designing whole systems',
    questions: [
      {
        q: 'For a URL shortener with click analytics, which redirect status is usually better?',
        options: ['301, so browsers cache forever', '302, so every click reaches the service', '404, to hide links', '500, to retry later'],
        answer: 1,
        why: 'A 302 keeps control with the service and lets every click be counted. A 301 is cached by browsers and hides later clicks.'
      },
      {
        q: 'What problem does hybrid feed fan-out solve?',
        options: ['TLS handshakes', 'Celebrities with millions of followers', 'DNS caching', 'Database indexes'],
        answer: 1,
        why: 'Pure write fan-out would write a celebrity post into millions of timelines, so those accounts are pulled at read time instead.'
      }
    ]
  },
  {
    module: 'net-foundations',
    title: 'Network foundations',
    questions: [
      {
        q: 'A link has high bandwidth but a very high RTT. What is most affected?',
        options: ['Bulk download speed only', 'Interactive request latency', 'Disk space', 'DNS record types'],
        answer: 1,
        why: 'Every round trip costs the RTT. Chatty protocols and connection setup suffer even when the pipe is wide.'
      },
      {
        q: 'Which layer is responsible for host-to-host delivery across networks?',
        options: ['Application', 'Transport', 'Internet (IP)', 'Link'],
        answer: 2,
        why: 'IP addresses and routes move packets between hosts on different networks. TCP/UDP then reach the right process.'
      }
    ]
  },
  {
    module: 'net-addressing',
    title: 'Addressing & local networks',
    questions: [
      {
        q: 'How many usable host addresses are in a /26 subnet?',
        options: ['64', '62', '30', '126'],
        answer: 1,
        why: 'A /26 has 64 addresses. Subtract the network and broadcast addresses to get 62 usable hosts.'
      },
      {
        q: 'What does ARP resolve?',
        options: ['Domain name → IP', 'IP → MAC address', 'Port → process', 'MAC → domain'],
        answer: 1,
        why: 'ARP finds the link-layer address for an IP on the local network so Ethernet can deliver the frame.'
      }
    ]
  },
  {
    module: 'net-routing',
    title: 'Routing & DNS',
    questions: [
      {
        q: 'When several routes match, which one does a router use?',
        options: ['The first one configured', 'The shortest prefix', 'The longest matching prefix', 'A random match'],
        answer: 2,
        why: 'Longest prefix match chooses the most specific route, which is why a /24 beats the default route.'
      },
      {
        q: 'Which DNS record maps a name to an IPv6 address?',
        options: ['A', 'AAAA', 'CNAME', 'MX'],
        answer: 1,
        why: 'A is IPv4; AAAA is IPv6. CNAME aliases names and MX names mail servers.'
      }
    ]
  },
  {
    module: 'net-transport',
    title: 'Transport: TCP, UDP & QUIC',
    questions: [
      {
        q: 'What is the TCP three-way handshake?',
        options: ['GET, POST, PUT', 'SYN, SYN-ACK, ACK', 'DNS, TCP, TLS', 'OPEN, SEND, CLOSE'],
        answer: 1,
        why: 'The client sends SYN, the server replies SYN-ACK, and the client acknowledges. One round trip before data.'
      },
      {
        q: 'QUIC runs on top of which transport?',
        options: ['TCP', 'UDP', 'IP directly', 'TLS records'],
        answer: 1,
        why: 'QUIC uses UDP and implements its own streams, reliability and congestion control, with TLS 1.3 built in.'
      }
    ]
  },
  {
    module: 'net-web',
    title: 'Application layer & web',
    questions: [
      {
        q: 'What does <code>Cache-Control: no-store</code> mean?',
        options: ['Cache but revalidate', 'Do not store the response at all', 'Cache for one year', 'Only cache on the server'],
        answer: 1,
        why: 'no-store forbids storing the response. no-cache allows storage but requires revalidation before use.'
      },
      {
        q: 'Which technique streams events from server to browser only?',
        options: ['WebSocket', 'Server-Sent Events', 'Short polling', 'gRPC streaming'],
        answer: 1,
        why: 'SSE keeps one HTTP response open and pushes text events one way. WebSockets are bidirectional.'
      }
    ]
  },
  {
    module: 'net-security',
    title: 'Security, cloud & operations',
    questions: [
      {
        q: 'Which is stateful: a cloud security group or a network ACL?',
        options: ['Both are stateful', 'Security group', 'Network ACL', 'Neither'],
        answer: 1,
        why: 'Security groups remember established connections and allow return traffic. Network ACLs are usually stateless.'
      },
      {
        q: 'Which is the first question in layered network troubleshooting?',
        options: ['Is the database slow?', 'Does the name resolve?', 'Is the CDN warm?', 'Is TLS 1.3 enabled?'],
        answer: 1,
        why: 'Everything else assumes name resolution worked. Check DNS, then reachability, port, TLS and the application.'
      }
    ]
  }
];

window.CHEATSHEETS = [
  {
    title: 'Operation costs',
    blurb: 'Average-case costs you should be able to quote without thinking.',
    head: ['Structure', 'Access', 'Search', 'Insert', 'Delete'],
    rows: [
      ['Array', 'O(1)', 'O(n)', 'O(1) at end', 'O(n)'],
      ['Hash map', '—', 'O(1)', 'O(1)', 'O(1)'],
      ['Set', '—', 'O(1)', 'O(1)', 'O(1)'],
      ['Stack', 'O(1) top', 'O(n)', 'O(1)', 'O(1)'],
      ['Queue', 'O(1) front', 'O(n)', 'O(1)', 'O(1)'],
      ['Linked list', 'O(n)', 'O(n)', 'O(1) at head', 'O(1) with node'],
      ['BST (balanced)', 'O(log n)', 'O(log n)', 'O(log n)', 'O(log n)'],
      ['Heap', 'O(1) extreme', 'O(n)', 'O(log n)', 'O(log n)'],
      ['Trie', 'O(L)', 'O(L)', 'O(L)', 'O(L)']
    ]
  },
  {
    title: 'Array methods',
    blurb: 'What each one costs and whether it mutates.',
    head: ['Method', 'Does', 'Returns', 'Mutates'],
    rows: [
      ['push / pop', 'add or remove at end', 'length / value', 'yes'],
      ['shift / unshift', 'add or remove at front', 'value / length', 'yes (O(n))'],
      ['slice(a, b)', 'copy a range', 'new array', 'no'],
      ['splice(i, n)', 'remove n at i', 'removed items', 'yes'],
      ['map / filter', 'transform or keep', 'new array', 'no'],
      ['reduce', 'collapse to one value', 'accumulator', 'no'],
      ['find / findIndex', 'first match', 'item / index', 'no'],
      ['sort(cmp)', 'order in place', 'same array', 'yes'],
      ['reverse', 'flip in place', 'same array', 'yes'],
      ['includes / indexOf', 'linear search', 'boolean / index', 'no'],
      ['flat / flatMap', 'flatten nesting', 'new array', 'no']
    ]
  },
  {
    title: 'Strings',
    blurb: 'Strings are immutable — every “change” allocates.',
    head: ['Expression', 'Result', 'Cost'],
    rows: [
      ['s[i]', 'character at i', 'O(1)'],
      ['s.length', 'length in code units', 'O(1)'],
      ['s.slice(a, b)', 'substring copy', 'O(b−a)'],
      ['s.split("")', 'array of characters', 'O(n)'],
      ['[...s]', 'array of code points', 'O(n)'],
      ['parts.join("")', 'one new string', 'O(n)'],
      ['s + t', 'new concatenated string', 'O(n+m)'],
      ['s.charCodeAt(i)', 'UTF-16 code unit', 'O(1)'],
      ['s.indexOf(t)', 'first position of t', 'O(n·m) worst'],
      ['s.toLowerCase()', 'new lowercased string', 'O(n)']
    ]
  },
  {
    title: 'Map & Set',
    blurb: 'The two structures that turn O(n²) scans into O(n) passes.',
    head: ['Call', 'Meaning', 'Notes'],
    rows: [
      ['map.set(k, v)', 'insert or overwrite', 'any key type'],
      ['map.get(k)', 'read or undefined', 'check has() first'],
      ['map.has(k)', 'membership', 'O(1) average'],
      ['map.delete(k)', 'remove', 'returns boolean'],
      ['map.size', 'number of entries', 'a property, not a method'],
      ['[...map]', 'array of [k, v]', 'insertion order'],
      ['Object.fromEntries(map)', 'plain object', 'string keys only'],
      ['set.add(v)', 'insert unique', 'duplicates ignored'],
      ['set.has(v)', 'membership', 'O(1) average'],
      ['[...set]', 'unique values', 'insertion order']
    ]
  },
  {
    title: 'Pattern recognition',
    blurb: 'The phrase in the question tells you the technique.',
    head: ['If the question says…', 'Reach for', 'Typical cost'],
    rows: [
      ['“pair that sums to”', 'hash map or two pointers', 'O(n)'],
      ['“longest / shortest subarray”', 'sliding window', 'O(n)'],
      ['“sorted array, find…”', 'binary search', 'O(log n)'],
      ['“top k / kth largest”', 'heap of size k', 'O(n log k)'],
      ['“all combinations / permutations”', 'backtracking', 'O(2ⁿ) or O(n!)'],
      ['“minimum / maximum ways”', 'dynamic programming', 'O(states)'],
      ['“shortest path, unweighted”', 'BFS', 'O(V+E)'],
      ['“shortest path, weighted”', 'Dijkstra', 'O((V+E) log V)'],
      ['“order with dependencies”', 'topological sort', 'O(V+E)'],
      ['“are these connected”', 'union-find or DFS', '≈O(1) / O(V+E)'],
      ['“prefix / autocomplete”', 'trie', 'O(L)'],
      ['“next greater element”', 'monotonic stack', 'O(n)']
    ]
  },
  {
    title: 'JavaScript gotchas',
    blurb: 'The details that silently break otherwise correct algorithms.',
    head: ['Trap', 'What happens', 'Fix'],
    rows: [
      ['[10, 9].sort()', 'string order → [10, 9]', 'sort((a, b) => a - b)'],
      ['obj[1] and obj["1"]', 'same key', 'use a Map'],
      ['Comparing arrays with ===', 'always false', 'compare length + items'],
      ['a + b with BigInt and Number', 'TypeError', 'convert deliberately'],
      ['1 << 31', 'negative number', '(1 << 31) >>> 0'],
      ['shift() in a loop', 'O(n²)', 'head index or deque'],
      ['delete a[i]', 'leaves a hole', 'splice or filter'],
      ['Sorting mutates', 'original changes', '[...arr].sort()'],
      ['forEach cannot break', 'runs to the end', 'use for...of'],
      ['NaN === NaN', 'false', 'Number.isNaN(x)'],
      ['Recursion depth ~10k', 'stack overflow', 'loop or explicit stack'],
      ['parseInt("08")', 'radix surprises', 'parseInt(s, 10)']
    ]
  },
  {
    title: 'JavaScript essentials',
    blurb: 'The syntax you reach for every day, with the gotcha attached.',
    head: ['Topic', 'Syntax', 'Remember'],
    rows: [
      ['Declare', 'const / let', 'block scoped; no var in new code'],
      ['Default', 'value ?? fallback', 'only null and undefined'],
      ['Optional', 'obj?.key', 'stops on nullish'],
      ['Strict equal', 'a === b', 'no coercion'],
      ['NaN check', 'Number.isNaN(x)', 'NaN !== NaN'],
      ['Template', '`hi ${name}`', 'escapes nothing'],
      ['Destructure', 'const { a, b = 1 } = obj', 'defaults on undefined'],
      ['Spread', '[...arr] / { ...obj }', 'shallow'],
      ['Rest', '(...args)', 'a real array'],
      ['Closure', 'function outer() { let n; return () => n; }', 'shared binding'],
      ['Class', 'class A extends B', 'call super() first'],
      ['Private', '#field', 'enforced by the language'],
      ['Error', 'throw new Error(msg)', 'throw objects, not strings'],
      ['Async', 'await promise', 'inside async functions']
    ]
  },
  {
    title: 'Async & browser',
    blurb: 'The APIs that connect JavaScript to time, the network and the page.',
    head: ['Call', 'Meaning', 'Note'],
    rows: [
      ['setTimeout(fn, ms)', 'run once later', 'ms is a minimum'],
      ['setInterval(fn, ms)', 'run repeatedly', 'drifts; clear it'],
      ['queueMicrotask(fn)', 'before next task', 'same queue as promises'],
      ['Promise.all', 'wait for all', 'fails fast'],
      ['Promise.allSettled', 'wait for all', 'never rejects'],
      ['Promise.race', 'first to settle', 'rejection can win'],
      ['Promise.any', 'first to fulfil', 'AggregateError if all fail'],
      ['fetch(url)', 'HTTP request', 'check response.ok'],
      ['AbortController', 'cancel a request', 'pass signal'],
      ['localStorage', 'persist strings', 'sync, per origin'],
      ['addEventListener', 'listen', 'same fn to remove'],
      ['closest(sel)', 'nearest ancestor', 'delegation'],
      ['preventDefault()', 'cancel browser action', 'not stopPropagation'],
      ['textContent', 'safe text write', 'prefer over innerHTML']
    ]
  },
  {
    title: 'System design building blocks',
    blurb: 'The vocabulary to reach for when a design question starts with “design X”.',
    head: ['Need', 'Reach for', 'Watch out for'],
    rows: [
      ['Spread traffic', 'load balancer', 'health checks, sticky sessions'],
      ['Repeat reads', 'cache-aside + TTL', 'invalidation, stampedes'],
      ['Scale reads', 'read replicas', 'replication lag'],
      ['Scale writes', 'sharding', 'shard key, cross-shard queries'],
      ['Absorb bursts', 'queue', 'consumer capacity, backlog'],
      ['Multiple subscribers', 'pub/sub or log', 'delivery semantics'],
      ['Retry safely', 'backoff + jitter', 'retry storms'],
      ['Prevent duplicates', 'idempotency key', 'storage + expiry'],
      ['Protect a service', 'rate limit', 'shared counter at the edge'],
      ['Stop cascading failure', 'timeout + circuit breaker', 'threshold tuning'],
      ['Know it is healthy', 'logs, metrics, traces, SLO', 'alert fatigue'],
      ['Choose consistency', 'CAP / PACELC', '“CA” is not a real option']
    ]
  },
  {
    title: 'Network ports & commands',
    blurb: 'The numbers and terminal tools that answer most “is it the network?” questions.',
    head: ['Item', 'Value / command', 'Use'],
    rows: [
      ['DNS', '53 UDP/TCP', 'name resolution'],
      ['DHCP', '67/68 UDP', 'address assignment'],
      ['HTTP / HTTPS', '80 / 443', 'web traffic'],
      ['SSH', '22 TCP', 'remote shell'],
      ['SMTP / IMAP', '25, 587 / 143', 'mail'],
      ['NTP', '123 UDP', 'time sync'],
      ['Private IPv4', '10/8, 172.16/12, 192.168/16', 'not internet routable'],
      ['Resolve a name', 'dig host / nslookup', 'DNS records, TTL'],
      ['Test reachability', 'ping host', 'ICMP round trip'],
      ['Trace a path', 'traceroute host', 'hops and latency'],
      ['Check a port', 'nc -vz host 443', 'open, refused, timeout'],
      ['Inspect HTTP', 'curl -v', 'status, headers, TLS'],
      ['List sockets', 'ss -tulpn', 'listening processes'],
      ['Capture packets', 'tcpdump -i any port 443', 'retransmits, resets']
    ]
  }
];

window.CHALLENGES = [
  {
    title: 'Two Sum',
    difficulty: 'Easy',
    prompt:
      'Given an array of integers and a target, return the indexes of the two numbers that add up to the target. Assume exactly one solution and do not use the same element twice.\n\n<code>twoSum([2, 7, 11, 15], 9)</code> → <code>[0, 1]</code>',
    hints: [
      'The brute force checks every pair — O(n²).',
      'While scanning, ask whether you have already seen target - current.',
      'Store value → index in a Map as you go.'
    ],
    solution:
      'function twoSum(nums, target) {\n  const seen = new Map();\n\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}',
    complexity: 'O(n) time · O(n) space'
  },
  {
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    prompt:
      'Given a string containing only the characters <code>()[]{}</code>, decide whether the brackets are correctly closed and nested.\n\n<code>isValid("{[()]}")</code> → <code>true</code><br /><code>isValid("([)]")</code> → <code>false</code>',
    hints: [
      'Every closing bracket must match the most recent unmatched opener.',
      'That is exactly a stack.',
      'At the end the stack must be empty.'
    ],
    solution:
      'function isValid(s) {\n  const pairs = { ")": "(", "]": "[", "}": "{" };\n  const stack = [];\n\n  for (const ch of s) {\n    if (ch === "(" || ch === "[" || ch === "{") {\n      stack.push(ch);\n    } else if (ch in pairs) {\n      if (stack.pop() !== pairs[ch]) return false;\n    }\n  }\n  return stack.length === 0;\n}',
    complexity: 'O(n) time · O(n) space'
  },
  {
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    prompt:
      'Prices are given in order. Buy once, sell once, and return the maximum profit. If no profit is possible, return 0.\n\n<code>maxProfit([7, 1, 5, 3, 6, 4])</code> → <code>5</code> (buy at 1, sell at 6)',
    hints: [
      'You only need the cheapest price seen so far.',
      'At each day, the best sale today is today’s price minus that minimum.',
      'One pass is enough.'
    ],
    solution:
      'function maxProfit(prices) {\n  let cheapest = Infinity;\n  let best = 0;\n\n  for (const price of prices) {\n    if (price < cheapest) cheapest = price;\n    else best = Math.max(best, price - cheapest);\n  }\n  return best;\n}',
    complexity: 'O(n) time · O(1) space'
  },
  {
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    prompt:
      'Return the largest sum of any contiguous subarray.\n\n<code>maxSubarray([-2, 1, -3, 4, -1, 2, 1, -5, 4])</code> → <code>6</code> (from <code>[4, -1, 2, 1]</code>)',
    hints: [
      'At each element, decide whether to extend the previous run or start fresh.',
      'A negative running sum can never help a later subarray.',
      'Kadane’s algorithm is a one-line recurrence.'
    ],
    solution:
      'function maxSubarray(nums) {\n  let current = nums[0];\n  let best = nums[0];\n\n  for (let i = 1; i < nums.length; i++) {\n    current = Math.max(nums[i], current + nums[i]);\n    best = Math.max(best, current);\n  }\n  return best;\n}',
    complexity: 'O(n) time · O(1) space'
  },
  {
    title: 'Group Anagrams',
    difficulty: 'Medium',
    prompt:
      'Group words that are anagrams of each other. Return an array of groups; the order does not matter.\n\n<code>groupAnagrams(["eat","tea","tan","ate","nat"])</code> → <code>[["eat","tea","ate"],["tan","nat"]]</code>',
    hints: [
      'Anagrams share a fingerprint.',
      'Sorting the letters gives a stable key.',
      'A Map from key to list of words does the grouping.'
    ],
    solution:
      'function groupAnagrams(words) {\n  const groups = new Map();\n\n  for (const word of words) {\n    const key = [...word].sort().join("");\n    if (!groups.has(key)) groups.set(key, []);\n    groups.get(key).push(word);\n  }\n  return [...groups.values()];\n}',
    complexity: 'O(n · k log k) time · O(n · k) space'
  },
  {
    title: 'Product of Array Except Self',
    difficulty: 'Medium',
    prompt:
      'Return an array where each position holds the product of every other value. Do not use division, and aim for O(n).\n\n<code>productExceptSelf([1, 2, 3, 4])</code> → <code>[24, 12, 8, 6]</code>',
    hints: [
      'For index i you need the product of everything left of i times everything right of i.',
      'Build prefix products left to right, then multiply by suffix products right to left.',
      'You can write the answer array in place and reuse it for the suffix pass.'
    ],
    solution:
      'function productExceptSelf(nums) {\n  const out = new Array(nums.length).fill(1);\n\n  let prefix = 1;\n  for (let i = 0; i < nums.length; i++) {\n    out[i] = prefix;\n    prefix *= nums[i];\n  }\n\n  let suffix = 1;\n  for (let i = nums.length - 1; i >= 0; i--) {\n    out[i] *= suffix;\n    suffix *= nums[i];\n  }\n  return out;\n}',
    complexity: 'O(n) time · O(1) extra space'
  },
  {
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    prompt:
      'Return the length of the longest substring with no repeated character.\n\n<code>longestUnique("abcabcbb")</code> → <code>3</code> ("abc")',
    hints: [
      'Use a sliding window with two indexes.',
      'When you see a repeat, move the left edge past the previous occurrence.',
      'A Map from character to last index gives O(1) jumps.'
    ],
    solution:
      'function longestUnique(s) {\n  const lastSeen = new Map();\n  let start = 0;\n  let best = 0;\n\n  for (let end = 0; end < s.length; end++) {\n    const ch = s[end];\n    if (lastSeen.has(ch) && lastSeen.get(ch) >= start) {\n      start = lastSeen.get(ch) + 1;\n    }\n    lastSeen.set(ch, end);\n    best = Math.max(best, end - start + 1);\n  }\n  return best;\n}',
    complexity: 'O(n) time · O(k) space'
  },
  {
    title: 'Merge Intervals',
    difficulty: 'Medium',
    prompt:
      'Given intervals <code>[start, end]</code>, merge every overlapping pair and return the result.\n\n<code>merge([[1,3],[2,6],[8,10],[15,18]])</code> → <code>[[1,6],[8,10],[15,18]]</code>',
    hints: [
      'Sort by start first.',
      'Walk through and compare each start with the last merged end.',
      'Overlap means start <= lastEnd.'
    ],
    solution:
      'function merge(intervals) {\n  if (intervals.length < 2) return intervals;\n\n  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);\n  const out = [sorted[0]];\n\n  for (let i = 1; i < sorted.length; i++) {\n    const [start, end] = sorted[i];\n    const last = out[out.length - 1];\n\n    if (start <= last[1]) {\n      last[1] = Math.max(last[1], end);\n    } else {\n      out.push([start, end]);\n    }\n  }\n  return out;\n}',
    complexity: 'O(n log n) time · O(n) space'
  },
  {
    title: 'Number of Islands',
    difficulty: 'Medium',
    prompt:
      'A grid of "1" (land) and "0" (water) is given. Count the connected groups of land, where connections are horizontal or vertical.\n\n<code>countIslands([["1","1","0"],["0","1","0"],["0","0","1"]])</code> → <code>2</code>',
    hints: [
      'Every unvisited land cell starts a new island.',
      'From it, flood fill all reachable land.',
      'Mark cells as water as you visit them to avoid revisits.'
    ],
    solution:
      'function countIslands(grid) {\n  const rows = grid.length;\n  const cols = grid[0].length;\n  let count = 0;\n\n  function sink(r, c) {\n    if (r < 0 || c < 0 || r >= rows || c >= cols) return;\n    if (grid[r][c] !== "1") return;\n    grid[r][c] = "0";\n    sink(r + 1, c);\n    sink(r - 1, c);\n    sink(r, c + 1);\n    sink(r, c - 1);\n  }\n\n  for (let r = 0; r < rows; r++) {\n    for (let c = 0; c < cols; c++) {\n      if (grid[r][c] === "1") {\n        count++;\n        sink(r, c);\n      }\n    }\n  }\n  return count;\n}',
    complexity: 'O(rows × cols) time · O(rows × cols) stack worst case'
  },
  {
    title: 'Kth Largest Element',
    difficulty: 'Medium',
    prompt:
      'Return the kth largest value in an unsorted array.\n\n<code>findKthLargest([3, 2, 1, 5, 6, 4], 2)</code> → <code>5</code>',
    hints: [
      'Sorting works but costs O(n log n).',
      'Keep a min-heap of at most k values.',
      'The heap root is the smallest of the current top k.'
    ],
    solution:
      'function findKthLargest(nums, k) {\n  const heap = new MinHeap();\n\n  for (const n of nums) {\n    heap.push(n);\n    if (heap.size > k) heap.pop();\n  }\n  return heap.peek();\n}\n\n// MinHeap is the array-backed heap from the heaps module.',
    complexity: 'O(n log k) time · O(k) space'
  },
  {
    title: 'Coin Change',
    difficulty: 'Medium',
    prompt:
      'Given coin denominations and an amount, return the fewest coins needed to make that amount, or -1 if impossible. You have an unlimited supply of each coin.\n\n<code>coinChange([1, 2, 5], 11)</code> → <code>3</code>',
    hints: [
      'Build the answer for every amount from 0 up.',
      'For each amount, try every coin and take the best.',
      'Unreachable amounts stay at Infinity.'
    ],
    solution:
      'function coinChange(coins, amount) {\n  const dp = new Array(amount + 1).fill(Infinity);\n  dp[0] = 0;\n\n  for (let a = 1; a <= amount; a++) {\n    for (const coin of coins) {\n      if (coin <= a && dp[a - coin] + 1 < dp[a]) {\n        dp[a] = dp[a - coin] + 1;\n      }\n    }\n  }\n  return dp[amount] === Infinity ? -1 : dp[amount];\n}',
    complexity: 'O(amount × coins) time · O(amount) space'
  },
  {
    title: 'LRU Cache',
    difficulty: 'Hard',
    prompt:
      'Design a cache with a fixed capacity. <code>get(key)</code> returns the value or -1, and <code>put(key, value)</code> inserts or updates. When full, evict the least recently used entry. Both operations must be O(1).\n\nJavaScript’s Map preserves insertion order, which makes it a natural fit.',
    hints: [
      'A Map keeps keys in insertion order.',
      'On access, delete and re-insert the key to move it to the “most recent” end.',
      'On overflow, delete the first key in the Map.'
    ],
    solution:
      'class LRUCache {\n  #capacity;\n  #map = new Map();\n\n  constructor(capacity) {\n    this.#capacity = capacity;\n  }\n\n  get(key) {\n    if (!this.#map.has(key)) return -1;\n    const value = this.#map.get(key);\n    this.#map.delete(key);\n    this.#map.set(key, value);\n    return value;\n  }\n\n  put(key, value) {\n    if (this.#map.has(key)) this.#map.delete(key);\n    this.#map.set(key, value);\n\n    if (this.#map.size > this.#capacity) {\n      const oldest = this.#map.keys().next().value;\n      this.#map.delete(oldest);\n    }\n  }\n}',
    complexity: 'O(1) per operation · O(capacity) space'
  },
  {
    title: 'Flatten Deeply Nested Arrays',
    difficulty: 'Easy',
    prompt:
      'Flatten an arbitrarily nested array of numbers into a single flat array. Do not use <code>Array.prototype.flat</code>.\n\n<code>flatten([1, [2, [3, [4]], 5]])</code> → <code>[1, 2, 3, 4, 5]</code>',
    hints: [
      'If an item is an array, recurse into it; otherwise keep it.',
      'Build the result in an outer array passed down, or concatenate returned arrays.',
      'An explicit stack avoids deep recursion on very nested input.'
    ],
    solution:
      'function flatten(input) {\n  const out = [];\n\n  function walk(items) {\n    for (const item of items) {\n      if (Array.isArray(item)) walk(item);\n      else out.push(item);\n    }\n  }\n\n  walk(input);\n  return out;\n}',
    complexity: 'O(n) time · O(depth) stack space'
  },
  {
    title: 'Deep Clone',
    difficulty: 'Medium',
    prompt:
      'Write a deep clone for plain objects and arrays. It must copy nested values instead of sharing them, and it should handle cycles.\n\n<code>const copy = deepClone(obj); copy.a.b = 2;</code> must not change <code>obj.a.b</code>.',
    hints: [
      'A WeakMap from original to clone handles cycles and repeated references.',
      'Recurse only into plain objects and arrays; return primitives and other objects as they are.',
      'Alternatively, use <code>structuredClone</code> in modern environments — but know how to write it.'
    ],
    solution:
      'function deepClone(value, seen = new WeakMap()) {\n  if (value === null || typeof value !== "object") return value;\n  if (seen.has(value)) return seen.get(value);\n\n  const copy = Array.isArray(value) ? [] : {};\n  seen.set(value, copy);\n\n  for (const key of Object.keys(value)) {\n    copy[key] = deepClone(value[key], seen);\n  }\n  return copy;\n}',
    complexity: 'O(n) time · O(n) space'
  },
  {
    title: 'Curry a Function',
    difficulty: 'Medium',
    prompt:
      'Implement <code>curry(fn)</code> so a function of any arity can be called one argument at a time, or in groups.\n\n<code>const add = curry((a, b, c) => a + b + c); add(1)(2)(3)</code> and <code>add(1, 2)(3)</code> both return 6.',
    hints: [
      'Compare collected arguments with <code>fn.length</code>.',
      'If you have enough, call fn. Otherwise return a function that collects more.',
      'Use rest and spread to avoid caring about the exact count.'
    ],
    solution:
      'function curry(fn) {\n  return function curried(...args) {\n    if (args.length >= fn.length) {\n      return fn.apply(this, args);\n    }\n    return (...more) => curried.apply(this, [...args, ...more]);\n  };\n}',
    complexity: 'O(1) per call · O(args) space'
  },
  {
    title: 'Memoize',
    difficulty: 'Medium',
    prompt:
      'Write <code>memoize(fn)</code> that caches results by arguments and returns the cached value on repeat calls. It must work for the recursive Fibonacci case.\n\n<code>const fib = memoize(n => n < 2 ? n : fib(n - 1) + fib(n - 2)); fib(40)</code> should be fast.',
    hints: [
      'A Map keyed by the serialised arguments is enough for primitives.',
      'Call the original with the same <code>this</code> and arguments.',
      'Only memoize pure functions — otherwise you cache stale answers.'
    ],
    solution:
      'function memoize(fn) {\n  const cache = new Map();\n\n  return function memoized(...args) {\n    const key = JSON.stringify(args);\n    if (cache.has(key)) return cache.get(key);\n\n    const value = fn.apply(this, args);\n    cache.set(key, value);\n    return value;\n  };\n}\n\nconst fib = memoize(function fib(n) {\n  return n < 2 ? n : fib(n - 1) + fib(n - 2);\n});',
    complexity: 'O(1) cache hit · O(n) first call'
  },
  {
    title: 'Debounce',
    difficulty: 'Medium',
    prompt:
      'Implement <code>debounce(fn, delay)</code>: the returned function should call <code>fn</code> once, after <code>delay</code> ms have passed since the last call. Include a <code>cancel()</code> method.\n\nTypical use: a search box that queries after the user stops typing.',
    hints: [
      'Keep the timer id in a closure.',
      'Every call clears the previous timer and starts a new one.',
      'Forward <code>this</code> and the latest arguments to fn.'
    ],
    solution:
      'function debounce(fn, delay = 300) {\n  let timer = null;\n\n  function debounced(...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => {\n      timer = null;\n      fn.apply(this, args);\n    }, delay);\n  }\n\n  debounced.cancel = () => {\n    clearTimeout(timer);\n    timer = null;\n  };\n\n  return debounced;\n}',
    complexity: 'O(1) per call · one timer'
  },
  {
    title: 'Retry with Backoff',
    difficulty: 'Medium',
    prompt:
      'Write <code>retry(fn, attempts, baseDelay)</code> that calls an async function and retries on failure with exponential backoff. It should stop after the given number of attempts and rethrow the last error.\n\nDelay sequence for base 100: 100, 200, 400, …',
    hints: [
      'Wrap the call in try/catch inside a loop.',
      'Await a delay between attempts, doubling it each time.',
      'Rethrow the final error so the caller can handle it.'
    ],
    solution:
      'function wait(ms) {\n  return new Promise((resolve) => setTimeout(resolve, ms));\n}\n\nasync function retry(fn, attempts = 3, baseDelay = 100) {\n  let lastError;\n\n  for (let attempt = 0; attempt < attempts; attempt++) {\n    try {\n      return await fn();\n    } catch (error) {\n      lastError = error;\n      if (attempt < attempts - 1) {\n        await wait(baseDelay * 2 ** attempt);\n      }\n    }\n  }\n  throw lastError;\n}',
    complexity: 'O(attempts) calls · O(1) space'
  }
];
