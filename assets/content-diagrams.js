/* Extra diagrams for lessons that did not ship with one. */
(function () {
  'use strict';

  var DIAGRAMS = {
    'arrays/iterating-with-intent': {
      type: 'table',
      head: ['Operation', 'Returns', 'Reach for'],
      rows: [
        ['for...of', 'each value', 'Reading every item, with break and continue'],
        ['forEach', 'undefined', 'Side effects such as logging or DOM work'],
        ['map', 'a new array', 'Transforming every item one-to-one'],
        ['filter', 'a shorter array', 'Keeping only the items that pass a test'],
        ['reduce', 'one accumulated value', 'Summing, grouping or building an object']
      ],
      caption: 'Pick the operation by what you need back, not by habit.'
    },
    'iterables/protocol': {
      type: 'flow',
      nodes: [
        { id: 'a', label: 'iterable: array, string, Map, Set', kind: 'start' },
        { id: 'b', label: '[Symbol.iterator]() returns an iterator' },
        { id: 'c', label: 'iterator.next()' },
        { id: 'd', label: '{ value, done }', kind: 'decision' },
        { id: 'e', label: 'done: true, stop', kind: 'end' }
      ],
      caption: 'for...of is a loop around next(). Any object with this protocol works in it.'
    },
    'errors-debugging/handling': {
      type: 'flow',
      nodes: [
        { id: 'a', label: 'try { risky() }', kind: 'start' },
        { id: 'b', label: 'throw new Error(...)', kind: 'decision' },
        { id: 'c', label: 'catch (error) { handle it }' },
        { id: 'd', label: 'finally { clean up }' },
        { id: 'e', label: 'execution continues', kind: 'end' }
      ],
      caption: 'finally runs on both paths. Only catch what you can actually handle.'
    },
    'async/callbacks-and-timers': {
      type: 'flow',
      nodes: [
        { id: 'a', label: 'run synchronous code', kind: 'start' },
        { id: 'b', label: 'setTimeout registers a callback' },
        { id: 'c', label: 'the call stack empties' },
        { id: 'd', label: 'callback enters the task queued' },
        { id: 'e', label: 'the event loop runs it later', kind: 'end' }
      ],
      caption: 'A zero delay means "after the current work", not "immediately".'
    },
    'modules-tooling/es-modules': {
      type: 'graph',
      width: 460,
      height: 190,
      nodes: [
        { id: 'main', x: 230, y: 36, label: 'main.js' },
        { id: 'math', x: 110, y: 110, label: 'math.js' },
        { id: 'format', x: 350, y: 110, label: 'format.js' },
        { id: 'html', x: 230, y: 174, label: 'index.html' }
      ],
      edges: [['main', 'math'], ['main', 'format'], ['format', 'math'], ['html', 'main']],
      caption: 'Imports form a one-way graph. A module is evaluated once, no matter how many files import it.'
    },
    'browser-dom/dom-basics': {
      type: 'graph',
      width: 460,
      height: 220,
      nodes: [
        { id: 'doc', x: 230, y: 32, label: 'document' },
        { id: 'html', x: 230, y: 86, label: 'html' },
        { id: 'head', x: 120, y: 138, label: 'head' },
        { id: 'body', x: 340, y: 138, label: 'body' },
        { id: 'title', x: 110, y: 192, label: 'title' },
        { id: 'main', x: 290, y: 192, label: 'main' },
        { id: 'footer', x: 390, y: 192, label: 'footer' }
      ],
      edges: [['doc', 'html'], ['html', 'head'], ['html', 'body'], ['head', 'title'], ['body', 'main'], ['body', 'footer']],
      caption: 'Every element is a node. querySelector walks down this tree; events bubble up it.'
    },
    'browser-dom/storage-and-network': {
      type: 'table',
      head: ['API', 'Capacity', 'Lifetime', 'Sent to server'],
      rows: [
        ['localStorage', 'about 5 to 10 MB', 'Until cleared', 'No'],
        ['sessionStorage', 'about 5 to 10 MB', 'Until the tab closes', 'No'],
        ['Cookie', 'about 4 KB', 'Expiry or session', 'Yes, on every matching request'],
        ['IndexedDB', 'Large, quota-based', 'Until cleared', 'No']
      ],
      caption: 'Store tokens in cookies with HttpOnly when possible; never put secrets in local storage.'
    },
    'modern-js/functional-patterns': {
      type: 'flow',
      nodes: [
        { id: 'a', label: 'source array', kind: 'start' },
        { id: 'b', label: 'map: transform each item' },
        { id: 'c', label: 'filter: keep what passes' },
        { id: 'd', label: 'reduce: combine into one value' },
        { id: 'e', label: 'a new result, input untouched', kind: 'end' }
      ],
      caption: 'Small pure steps are easy to test and reorder. Mutation is what makes pipelines hard to read.'
    },
    'control-flow/conditionals': {
      type: 'graph',
      width: 460,
      height: 210,
      nodes: [
        { id: 'cond', x: 230, y: 34, label: 'if (ready)' },
        { id: 'yes', x: 110, y: 104, label: 'run the task' },
        { id: 'no', x: 350, y: 104, label: 'else branch' },
        { id: 'after', x: 230, y: 174, label: 'continue' }
      ],
      edges: [['cond', 'yes'], ['cond', 'no'], ['yes', 'after'], ['no', 'after']],
      caption: 'Both branches rejoin. Keep each one short enough to see at a glance.'
    },
    'control-flow/loops': {
      type: 'table',
      head: ['Loop', 'Checks', 'Best for'],
      rows: [
        ['for', 'Before each iteration', 'Counting with an index'],
        ['while', 'Before each iteration', 'Repeating until a condition changes'],
        ['do...while', 'After each iteration', 'Running the body at least once'],
        ['for...of', 'Per item', 'Arrays, strings, Maps and Sets']
      ],
      caption: 'All four can express the same thing. Choose the one that makes the stopping rule obvious.'
    },
    'functions-scope/declarations': {
      type: 'table',
      head: ['Form', 'Hoisted?', 'Own this?', 'Use when'],
      rows: [
        ['function declaration', 'Yes, callable early', 'Yes', 'Top-level helpers'],
        ['function expression', 'No', 'Yes', 'Callbacks and assignment'],
        ['arrow function', 'No', 'No, lexical', 'Short callbacks and array methods']
      ],
      caption: 'Arrow functions do not get their own this, arguments or prototype.'
    },
    'objects-prototypes/objects': {
      type: 'graph',
      width: 460,
      height: 240,
      nodes: [
        { id: 'obj', x: 230, y: 34, label: 'user object' },
        { id: 'proto', x: 230, y: 100, label: 'User.prototype' },
        { id: 'op', x: 230, y: 164, label: 'Object.prototype' },
        { id: 'nul', x: 230, y: 218, label: 'null' }
      ],
      edges: [['obj', 'proto'], ['proto', 'op'], ['op', 'nul']],
      caption: 'A missing property is looked up along this chain. The walk stops at null.'
    },
    'objects-prototypes/descriptors': {
      type: 'table',
      head: ['Flag', 'When false', 'Typical use'],
      rows: [
        ['writable', 'Reassignment fails or throws', 'Read-only fields'],
        ['enumerable', 'Hidden from for...in and Object.keys', 'Internal bookkeeping'],
        ['configurable', 'Cannot be deleted or redefined', 'Locking a shape']
      ],
      caption: 'Object.defineProperty lets you set all three at once. The defaults are all false.'
    },
    'builtins/numbers': {
      type: 'table',
      head: ['Value', 'typeof', 'Watch out for'],
      rows: [
        ['42', 'number', 'Safe up to 2^53 minus 1'],
        ['42n', 'bigint', 'Cannot mix with number without conversion'],
        ['NaN', 'number', 'NaN !== NaN, use Number.isNaN'],
        ['Infinity', 'number', 'Arithmetic silently produces it']
      ],
      caption: 'Floating point is binary. 0.1 + 0.2 is not 0.3, so compare money in integer cents.'
    },
    'builtins/strings-and-regex': {
      type: 'table',
      head: ['Method', 'Returns', 'Mutates?'],
      rows: [
        ['slice(start, end)', 'A new string', 'No'],
        ['split(separator)', 'An array of strings', 'No'],
        ['replace / replaceAll', 'A new string', 'No'],
        ['match / matchAll', 'Match data or an iterator', 'No'],
        ['test(string)', 'A boolean', 'No, but /g keeps lastIndex']
      ],
      caption: 'Strings are immutable. Every method returns a new value; none edits the original.'
    },
    'builtins/dates-json-destructuring': {
      type: 'flow',
      nodes: [
        { id: 'a', label: 'Date object', kind: 'start' },
        { id: 'b', label: 'toISOString()' },
        { id: 'c', label: 'JSON stringify' },
        { id: 'd', label: 'JSON.parse' },
        { id: 'e', label: 'new Date(iso)', kind: 'end' }
      ],
      caption: 'JSON has no date type. Serialise to an ISO string and parse it back deliberately.'
    }
  };

  (window.COURSE.modules || []).forEach(function (module) {
    module.lessons.forEach(function (lesson) {
      var hasViz = lesson.steps.some(function (step) { return step.viz; });
      var viz = DIAGRAMS[lesson.id];
      if (!hasViz && viz) lesson.steps[0].viz = viz;
    });
  });
})();
