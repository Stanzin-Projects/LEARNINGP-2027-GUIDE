/* Advanced track — graphs, dynamic programming, tries, and JS patterns. */
window.COURSE = window.COURSE || { modules: [] };

COURSE.modules.push(
  {
    id: 'graphs',
    track: 'DSA',
    num: '24',
    title: 'Graphs',
    tier: 'Advanced',
    blurb: 'Nodes and edges, BFS and DFS, weighted shortest paths, and the two structures that answer “is this connected?”.',
    lessons: [
      {
        id: 'graphs/traversal',
        title: 'Representation and traversal',
        summary: 'Adjacency lists, visited sets, and the two orders that solve most graph problems.',
        minutes: 10,
        ref: {
          complexity: [
            ['BFS / DFS', 'O(V + E)'],
            ['Space', 'O(V)'],
            ['Edge lookup (list)', 'O(degree)'],
            ['Edge lookup (matrix)', 'O(1)']
          ],
          note: 'Always keep a visited set. Without it, cycles turn traversal into an infinite loop.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Adjacency list',
            body:
              'A graph is a set of nodes and the edges between them. The usual JavaScript representation is a <code>Map</code> from node to an array of neighbours. It is compact and iterating a node’s edges is proportional to its degree.\n\nA matrix is better when the graph is dense or when you need O(1) edge checks.',
            code: {
              lang: 'javascript',
              text:
                'const graph = new Map([\n  ["a", ["b", "c"]],\n  ["b", ["d"]],\n  ["c", ["d"]],\n  ["d", []]\n]);\n\n// undirected: add both directions\nfunction connect(g, u, v) {\n  (g.get(u) || g.set(u, []).get(u)).push(v);\n  (g.get(v) || g.set(v, []).get(v)).push(u);\n}'
            },
            viz: {
              type: 'graph',
              width: 420,
              height: 190,
              nodes: [
                { id: 'a', label: 'a', x: 90, y: 40, state: 'active' },
                { id: 'b', label: 'b', x: 210, y: 40 },
                { id: 'c', label: 'c', x: 90, y: 145 },
                { id: 'd', label: 'd', x: 320, y: 100 }
              ],
              edges: [
                ['a', 'b'],
                ['a', 'c'],
                ['b', 'd'],
                ['c', 'd']
              ],
              caption: 'Adjacency list: a → [b, c], b → [d], c → [d], d → [].'
            }
          },
          {
            kind: 'Concept',
            title: 'BFS: shortest in unweighted graphs',
            body:
              'Breadth-first search explores in rings: start, then everything one edge away, then two edges away. Because it visits in order of distance, the first time it reaches a node is via a shortest path.\n\nUse a queue. Mark nodes visited when you enqueue them, not when you dequeue them, or duplicates flood the queue.',
            code: {
              lang: 'javascript',
              text:
                'function bfs(graph, start) {\n  const visited = new Set([start]);\n  const order = [];\n  const queue = [start];\n\n  for (let head = 0; head < queue.length; head++) {\n    const node = queue[head];\n    order.push(node);\n\n    for (const next of graph.get(node) || []) {\n      if (!visited.has(next)) {\n        visited.add(next);\n        queue.push(next);\n      }\n    }\n  }\n  return order;\n}\n\nbfs(graph, "a"); // ["a", "b", "c", "d"]'
            },
            viz: {
              type: 'table',
              head: ['Step', 'Queue', 'Visited'],
              rows: [
                ['start', 'a', 'a'],
                ['pop a', 'b, c', 'a, b, c'],
                ['pop b', 'c, d', 'a, b, c, d'],
                ['pop c', 'd', 'a, b, c, d']
              ],
              caption: 'The queue keeps the frontier in distance order.'
            }
          },
          {
            kind: 'Concept',
            title: 'DFS: go deep, then back up',
            body:
              'Depth-first search follows one path as far as it can before backtracking. It is the natural fit for connected components, cycle detection, topological order and maze-style exploration.\n\nThe recursive version is three lines. The iterative version uses an explicit stack.',
            code: {
              lang: 'javascript',
              text:
                'function dfs(graph, start, visited = new Set()) {\n  if (visited.has(start)) return visited;\n  visited.add(start);\n\n  for (const next of graph.get(start) || []) {\n    dfs(graph, next, visited);\n  }\n  return visited;\n}\n\n// iterative\nfunction dfsIterative(graph, start) {\n  const visited = new Set();\n  const stack = [start];\n\n  while (stack.length) {\n    const node = stack.pop();\n    if (visited.has(node)) continue;\n    visited.add(node);\n    for (const next of graph.get(node) || []) stack.push(next);\n  }\n  return visited;\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Shortest path with BFS',
            body:
              'Track each node’s parent as you discover it. When you reach the goal, walk the parent chain backwards. In an unweighted graph this path is guaranteed shortest — no weights to consider.',
            code: {
              lang: 'javascript',
              text:
                'function shortestPath(graph, start, goal) {\n  const parent = new Map([[start, null]]);\n  const queue = [start];\n\n  for (let head = 0; head < queue.length; head++) {\n    const node = queue[head];\n    if (node === goal) break;\n\n    for (const next of graph.get(node) || []) {\n      if (!parent.has(next)) {\n        parent.set(next, node);\n        queue.push(next);\n      }\n    }\n  }\n\n  if (!parent.has(goal)) return null;\n\n  const path = [];\n  for (let node = goal; node !== null; node = parent.get(node)) {\n    path.push(node);\n  }\n  return path.reverse();\n}'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'BFS gives shortest paths only when every edge has the same cost. Weighted graphs need Dijkstra.'
            }
          },
          {
            kind: 'Concept',
            title: 'A grid is a graph',
            body:
              'Each cell is a node and each of its four neighbours is an edge. Counting islands is just "run DFS from every unvisited land cell and sink what you touch".\n\nThis pattern — flood fill — also solves mazes, region counting and connected components in images.',
            code: {
              lang: 'javascript',
              text:
                'function countIslands(grid) {\n  const rows = grid.length;\n  const cols = grid[0].length;\n  let count = 0;\n\n  function sink(r, c) {\n    if (r < 0 || c < 0 || r >= rows || c >= cols) return;\n    if (grid[r][c] !== "1") return;\n\n    grid[r][c] = "0"; // mark visited\n    sink(r + 1, c);\n    sink(r - 1, c);\n    sink(r, c + 1);\n    sink(r, c - 1);\n  }\n\n  for (let r = 0; r < rows; r++) {\n    for (let c = 0; c < cols; c++) {\n      if (grid[r][c] === "1") {\n        count++;\n        sink(r, c);\n      }\n    }\n  }\n  return count;\n}'
            },
            viz: {
              type: 'grid',
              rows: [
                ['1', '1', '0', '0'],
                ['0', '1', '0', '1'],
                ['0', '0', '1', '1'],
                ['0', '0', '0', '0']
              ],
              caption: 'Three islands: two connected groups plus a diagonal pair is NOT connected (four-way only).'
            }
          }
        ]
      },
      {
        id: 'graphs/dijkstra',
        title: 'Dijkstra’s algorithm',
        summary: 'Weighted shortest paths with a priority queue — and the one thing it cannot handle.',
        minutes: 10,
        ref: {
          complexity: [
            ['Binary heap', 'O((V + E) log V)'],
            ['Adjacency list space', 'O(V + E)'],
            ['Negative weights', 'not allowed'],
            ['Unweighted', 'use BFS instead']
          ],
          note: 'Dijkstra is greedy: once a node is popped with its final distance, it never improves.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Always expand the closest node',
            body:
              'With weights, BFS’s "one ring at a time" no longer works: a two-edge path can be cheaper than a one-edge path. Dijkstra keeps a priority queue of candidates and always expands the smallest known distance.\n\nThat greedy choice is safe because all weights are non-negative.',
            viz: {
              type: 'graph',
              width: 420,
              height: 200,
              nodes: [
                { id: 'a', label: 'a 0', x: 70, y: 100, state: 'active' },
                { id: 'b', label: 'b 4', x: 210, y: 45 },
                { id: 'c', label: 'c 2', x: 210, y: 155 },
                { id: 'd', label: 'd 7', x: 350, y: 100 }
              ],
              edges: [
                ['a', 'b'],
                ['a', 'c'],
                ['c', 'b'],
                ['b', 'd'],
                ['c', 'd']
              ],
              caption: 'a→c is 2, c→b is 1, so b is 3 — cheaper than the direct edge a→b of 4.'
            }
          },
          {
            kind: 'Concept',
            title: 'A priority queue with a comparator',
            body:
              'The heap from the previous module compares numbers. Dijkstra needs to compare objects by distance, so give the queue a comparator. Everything else is the same sift logic.',
            code: {
              lang: 'javascript',
              text:
                'class PriorityQueue {\n  #a = [];\n  #cmp;\n\n  constructor(cmp = (x, y) => x - y) {\n    this.#cmp = cmp;\n  }\n\n  get size() { return this.#a.length; }\n\n  push(value) {\n    const a = this.#a;\n    a.push(value);\n    let i = a.length - 1;\n    while (i > 0) {\n      const parent = (i - 1) >> 1;\n      if (this.#cmp(a[parent], a[i]) <= 0) break;\n      [a[parent], a[i]] = [a[i], a[parent]];\n      i = parent;\n    }\n  }\n\n  pop() {\n    const a = this.#a;\n    if (!a.length) return undefined;\n    const top = a[0];\n    const last = a.pop();\n    if (a.length) {\n      a[0] = last;\n      let i = 0;\n      while (true) {\n        const l = 2 * i + 1;\n        const r = l + 1;\n        let best = i;\n        if (l < a.length && this.#cmp(a[l], a[best]) < 0) best = l;\n        if (r < a.length && this.#cmp(a[r], a[best]) < 0) best = r;\n        if (best === i) break;\n        [a[i], a[best]] = [a[best], a[i]];\n        i = best;\n      }\n    }\n    return top;\n  }\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'The algorithm',
            body:
              'Distances start at Infinity except the source at 0. Pop the closest unvisited node, relax each outgoing edge, and push improvements. A stale entry (its stored distance is worse than the current best) is skipped.\n\nEach edge can cause one push, so the heap holds O(E) entries and the total is O((V + E) log V).',
            code: {
              lang: 'javascript',
              text:
                'function dijkstra(graph, start) {\n  const dist = new Map();\n  for (const node of graph.keys()) dist.set(node, Infinity);\n  dist.set(start, 0);\n\n  const pq = new PriorityQueue((x, y) => x.dist - y.dist);\n  pq.push({ node: start, dist: 0 });\n\n  while (pq.size) {\n    const { node, dist: d } = pq.pop();\n    if (d > dist.get(node)) continue; // stale\n\n    for (const [next, weight] of graph.get(node) || []) {\n      const candidate = d + weight;\n      if (candidate < dist.get(next)) {\n        dist.set(next, candidate);\n        pq.push({ node: next, dist: candidate });\n      }\n    }\n  }\n  return dist;\n}\n\nconst weighted = new Map([\n  ["a", [["b", 4], ["c", 2]]],\n  ["b", [["d", 3]]],\n  ["c", [["b", 1], ["d", 6]]],\n  ["d", []]\n]);\n\ndijkstra(weighted, "a"); // a:0, b:3, c:2, d:6'
            }
          },
          {
            kind: 'Gotcha',
            title: 'Negative edges break the greedy choice',
            body:
              'Dijkstra finalises a node when it is popped. A negative edge discovered later could still improve it, so the assumption collapses. Use Bellman-Ford for negative weights — O(V·E) — or Johnson’s algorithm for all pairs.\n\nAlso: a "negative cycle" makes shortest paths undefined, because you can loop forever and decrease the cost.',
            viz: {
              type: 'table',
              head: ['Graph', 'Algorithm', 'Time'],
              rows: [
                ['Unweighted', 'BFS', 'O(V + E)'],
                ['Non-negative weights', 'Dijkstra', 'O((V+E) log V)'],
                ['Negative weights', 'Bellman-Ford', 'O(V·E)'],
                ['All pairs, small V', 'Floyd-Warshall', 'O(V³)']
              ],
              caption: 'Choose by the shape of the edges.'
            },
            callout: {
              kind: 'tip',
              label: 'Real world',
              text: 'Maps, network routing and game pathfinding all run variants of Dijkstra or A*, which adds a heuristic to guide the search.'
            }
          }
        ]
      },
      {
        id: 'graphs/topo-union-find',
        title: 'Topological sort & union-find',
        summary: 'Order dependencies, detect cycles, and answer connectivity questions in near-constant time.',
        minutes: 10,
        ref: {
          complexity: [
            ['Topological sort', 'O(V + E)'],
            ['Cycle detection', 'O(V + E)'],
            ['Union-find', 'O(α(n)) ≈ O(1)'],
            ['DSU space', 'O(V)']
          ],
          note: 'A topological order exists only for a directed acyclic graph.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Dependencies need an order',
            body:
              'If task A must happen before task B, draw an edge A → B. A topological sort lists every node so that each edge points forward. Build systems, course prerequisites and package installs all need this.\n\nKahn’s algorithm: start with nodes that have no incoming edges, then remove them and repeat.',
            code: {
              lang: 'javascript',
              text:
                'function topoSort(graph) {\n  const indegree = new Map();\n  for (const node of graph.keys()) indegree.set(node, 0);\n\n  for (const [, neighbors] of graph) {\n    for (const next of neighbors) {\n      indegree.set(next, (indegree.get(next) || 0) + 1);\n    }\n  }\n\n  const queue = [];\n  for (const [node, degree] of indegree) {\n    if (degree === 0) queue.push(node);\n  }\n\n  const order = [];\n  for (let head = 0; head < queue.length; head++) {\n    const node = queue[head];\n    order.push(node);\n\n    for (const next of graph.get(node) || []) {\n      const left = indegree.get(next) - 1;\n      indegree.set(next, left);\n      if (left === 0) queue.push(next);\n    }\n  }\n\n  // a cycle leaves nodes with indegree > 0\n  return order.length === indegree.size ? order : null;\n}'
            },
            viz: {
              type: 'graph',
              width: 420,
              height: 170,
              nodes: [
                { id: 'a', label: 'A', x: 70, y: 60, state: 'done' },
                { id: 'b', label: 'B', x: 190, y: 60, state: 'active' },
                { id: 'c', label: 'C', x: 190, y: 130 },
                { id: 'd', label: 'D', x: 330, y: 95 }
              ],
              edges: [
                ['a', 'b'],
                ['a', 'c'],
                ['b', 'd'],
                ['c', 'd']
              ],
              caption: 'A → B → D and A → C → D. Both orders are valid.'
            }
          },
          {
            kind: 'Concept',
            title: 'Union-find: connectivity in one line',
            body:
              'Union-find (disjoint set union) tracks groups. <code>find(x)</code> returns the representative of x’s group; <code>union(a, b)</code> merges two groups. With path compression and union by rank, both are effectively O(1).\n\nIt shines when edges arrive one at a time: "are these connected yet?" or "does this edge create a cycle?"',
            code: {
              lang: 'javascript',
              text:
                'class DSU {\n  #parent = new Map();\n  #rank = new Map();\n\n  find(x) {\n    if (!this.#parent.has(x)) {\n      this.#parent.set(x, x);\n      this.#rank.set(x, 0);\n    }\n\n    let root = x;\n    while (this.#parent.get(root) !== root) {\n      root = this.#parent.get(root);\n    }\n\n    // path compression\n    while (this.#parent.get(x) !== root) {\n      const next = this.#parent.get(x);\n      this.#parent.set(x, root);\n      x = next;\n    }\n    return root;\n  }\n\n  union(a, b) {\n    const ra = this.find(a);\n    const rb = this.find(b);\n    if (ra === rb) return false; // already connected\n\n    const rankA = this.#rank.get(ra);\n    const rankB = this.#rank.get(rb);\n\n    if (rankA < rankB) this.#parent.set(ra, rb);\n    else if (rankA > rankB) this.#parent.set(rb, ra);\n    else {\n      this.#parent.set(rb, ra);\n      this.#rank.set(ra, rankA + 1);\n    }\n    return true;\n  }\n}'
            }
          },
          {
            kind: 'Practice',
            title: 'Counting components',
            body:
              'Start with n separate groups and union each edge. Every successful union reduces the count by one. What remains is the number of connected components — the same question DFS answers, but incremental and cheap.',
            code: {
              lang: 'javascript',
              text:
                'function countComponents(n, edges) {\n  const dsu = new DSU();\n  let components = n;\n\n  for (const [a, b] of edges) {\n    if (dsu.union(a, b)) components--;\n  }\n  return components;\n}\n\ncountComponents(5, [[0, 1], [1, 2], [3, 4]]); // 2'
            },
            viz: {
              type: 'table',
              head: ['Edge', 'Union?', 'Components'],
              rows: [
                ['0–1', 'yes', '4'],
                ['1–2', 'yes', '3'],
                ['3–4', 'yes', '2'],
                ['2–0', 'no (same group)', '2']
              ],
              caption: 'A failed union means a cycle.'
            }
          },
          {
            kind: 'Practice',
            title: 'Which tool for which question?',
            body:
              'Traversal answers "what is reachable, and in what order". Topological sort answers "in what order can this be done". Union-find answers "are these connected" as edges stream in.\n\nAll three are O(V + E) or better. The difference is the question, not the speed.',
            viz: {
              type: 'table',
              head: ['Question', 'Tool'],
              rows: [
                ['Reachable from A?', 'BFS / DFS'],
                ['Shortest unweighted path', 'BFS'],
                ['Valid build order', 'Topological sort'],
                ['Does an edge create a cycle?', 'DSU'],
                ['Cheapest weighted path', 'Dijkstra']
              ],
              caption: 'Pick the algorithm by the question it answers.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'dp',
    track: 'DSA',
    num: '25',
    title: 'Dynamic Programming',
    tier: 'Advanced',
    blurb: 'Stop recomputing. Memoize, tabulate, then shrink the table until only two variables remain.',
    lessons: [
      {
        id: 'dp/memoization',
        title: 'Memoization',
        summary: 'Top-down DP: keep the recursion, cache the answers, and spot when a problem qualifies.',
        minutes: 9,
        ref: {
          complexity: [
            ['Naive fib', 'O(2ⁿ)'],
            ['Memo fib', 'O(n)'],
            ['Grid paths memo', 'O(m·n)'],
            ['Space', 'O(states) + stack']
          ],
          note: 'Memoization is recursion plus a cache. The cache key must capture every changing argument.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Two conditions for DP',
            body:
              'A problem is a DP problem when it has <strong>overlapping subproblems</strong> (the same smaller question is asked repeatedly) and <strong>optimal substructure</strong> (the answer is built from answers to smaller versions).\n\nFibonacci has both. Merge sort has optimal substructure but no overlap — that is divide and conquer, not DP.',
            viz: {
              type: 'table',
              head: ['Property', 'Question to ask'],
              rows: [
                ['Overlapping', 'Do I recompute the same input twice?'],
                ['Substructure', 'Can the answer be built from smaller answers?'],
                ['State', 'What arguments fully describe the subproblem?'],
                ['Choice', 'What decisions are available at each state?']
              ],
              caption: 'If overlap is missing, plain recursion is already optimal.'
            }
          },
          {
            kind: 'Concept',
            title: 'Cache the answers',
            body:
              'Wrap the recursion with a Map keyed by its arguments. Check before computing, store after. That is the entire transformation — the logic does not change.',
            code: {
              lang: 'javascript',
              text:
                'function fib(n, memo = new Map()) {\n  if (n <= 1) return n;\n  if (memo.has(n)) return memo.get(n);\n\n  const value = fib(n - 1, memo) + fib(n - 2, memo);\n  memo.set(n, value);\n  return value;\n}\n\nfib(70); // instant, instead of centuries'
            },
            viz: {
              type: 'table',
              head: ['n', 'computed?', 'result'],
              rows: [
                ['0', 'base', '0'],
                ['1', 'base', '1'],
                ['2', 'once', '1'],
                ['3', 'once', '2'],
                ['4', 'once', '3']
              ],
              caption: 'Every state is solved exactly once.'
            }
          },
          {
            kind: 'Concept',
            title: 'Two dimensions, two keys',
            body:
              'When the subproblem depends on a row and a column, the cache key needs both. Counting paths in a grid: from (r, c) you can go down or right. Memoize on <code>r,c</code> and each cell is computed once.\n\nWithout memoization the same cell is revisited exponentially often.',
            code: {
              lang: 'javascript',
              text:
                'function countPaths(rows, cols) {\n  const memo = new Map();\n\n  function walk(r, c) {\n    if (r === rows - 1 && c === cols - 1) return 1;\n    if (r >= rows || c >= cols) return 0;\n\n    const key = r + "," + c;\n    if (memo.has(key)) return memo.get(key);\n\n    const total = walk(r + 1, c) + walk(r, c + 1);\n    memo.set(key, total);\n    return total;\n  }\n\n  return walk(0, 0);\n}\n\ncountPaths(3, 3); // 6'
            }
          },
          {
            kind: 'Practice',
            title: 'The cost of the call stack',
            body:
              'Top-down DP is easy to write and only computes states you actually need. But it pays for recursion depth: a state space with depth 10,000 will overflow the stack.\n\nWhen depth is large or the state space is dense, switch to tabulation — the same recurrence, written as loops.',
            callout: {
              kind: 'tip',
              label: 'Habit',
              text: 'Write the recurrence first: “answer(state) = choice1 + choice2 …”. Memoization and tabulation are just two ways to evaluate it.'
            }
          }
        ]
      },
      {
        id: 'dp/tabulation',
        title: 'Tabulation',
        summary: 'Bottom-up DP with a table, then compress it to a couple of variables.',
        minutes: 10,
        ref: {
          complexity: [
            ['Climbing stairs', 'O(n)'],
            ['House robber', 'O(n)'],
            ['Coin change', 'O(amount · coins)'],
            ['Space (optimised)', 'O(1)']
          ],
          note: 'Fill the base cases first, then every later cell from earlier ones.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Start from the smallest answer',
            body:
              'Tabulation fills an array from the base cases upward. No recursion, no stack limit, and the order is explicit.\n\nClimbing stairs: you can take one or two steps. Ways(n) = Ways(n-1) + Ways(n-2) — Fibonacci wearing a costume.',
            code: {
              lang: 'javascript',
              text:
                'function climbStairs(n) {\n  if (n <= 2) return n;\n\n  const dp = new Array(n + 1);\n  dp[0] = 1; // one way to stand still\n  dp[1] = 1;\n\n  for (let i = 2; i <= n; i++) {\n    dp[i] = dp[i - 1] + dp[i - 2];\n  }\n  return dp[n];\n}\n\nclimbStairs(5); // 8'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '1', label: 'n=0' },
                { value: '1', label: 'n=1' },
                { value: '2', label: 'n=2', state: 'active' },
                { value: '3', label: 'n=3' },
                { value: '5', label: 'n=4' },
                { value: '8', label: 'n=5' }
              ],
              caption: 'Each cell is the sum of the two before it.'
            }
          },
          {
            kind: 'Concept',
            title: 'Two variables are enough',
            body:
              'If a state only depends on the previous two, you do not need the whole table. Keep two variables and roll them forward — O(1) space.\n\nThis is the same trick as Fibonacci, and it applies to any recurrence with a fixed window.',
            code: {
              lang: 'javascript',
              text:
                'function climbStairs(n) {\n  if (n <= 2) return n;\n\n  let oneBack = 2;  // ways to reach step 2\n  let twoBack = 1;  // ways to reach step 1\n\n  for (let step = 3; step <= n; step++) {\n    const current = oneBack + twoBack;\n    twoBack = oneBack;\n    oneBack = current;\n  }\n  return oneBack;\n}'
            },
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'Space optimisation never changes the time complexity. It only removes cells you no longer read.'
            }
          },
          {
            kind: 'Concept',
            title: 'House robber: choose or skip',
            body:
              'At each house you either rob it (and skip the previous) or skip it. Keep two values: the best total if you take the current house, and the best if you do not.\n\nEvery DP is a choice plus the best result of the remaining state.',
            code: {
              lang: 'javascript',
              text:
                'function rob(houses) {\n  let take = 0;  // best if we take current\n  let skip = 0;  // best if we skip current\n\n  for (const value of houses) {\n    const nextTake = skip + value;\n    skip = Math.max(skip, take);\n    take = nextTake;\n  }\n  return Math.max(take, skip);\n}\n\nrob([2, 7, 9, 3, 1]); // 12 → 2 + 9 + 1'
            }
          },
          {
            kind: 'Concept',
            title: 'Coin change: minimise, do not count',
            body:
              'Here the table stores the minimum number of coins for every amount from 0 up. For each amount, try every coin and take the best. Unreachable amounts stay at Infinity.\n\nTime O(amount × coins), space O(amount).',
            code: {
              lang: 'javascript',
              text:
                'function coinChange(coins, amount) {\n  const dp = new Array(amount + 1).fill(Infinity);\n  dp[0] = 0;\n\n  for (let a = 1; a <= amount; a++) {\n    for (const coin of coins) {\n      if (coin <= a && dp[a - coin] + 1 < dp[a]) {\n        dp[a] = dp[a - coin] + 1;\n      }\n    }\n  }\n  return dp[amount] === Infinity ? -1 : dp[amount];\n}\n\ncoinChange([1, 2, 5], 11); // 3 → 5 + 5 + 1'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '0', label: '0' },
                { value: '1', label: '1' },
                { value: '1', label: '2' },
                { value: '2', label: '3' },
                { value: '2', label: '4' },
                { value: '1', label: '5', state: 'active' },
                { value: '2', label: '6' },
                { value: '2', label: '7' },
                { value: '3', label: '8' }
              ],
              caption: 'Minimum coins for each amount with coins {1, 2, 5}.'
            }
          },
          {
            kind: 'Practice',
            title: 'Reading a DP table',
            body:
              'The table is the algorithm written out. Row by row, each cell depends on cells already computed. If you can point at those cells, you understand the recurrence.\n\nIf a cell depends on something not yet computed, your loop order is wrong.',
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Coin change counts combinations when the loops are coin-outer, amount-inner. Swap them and you count permutations. Loop order is part of the answer.'
            }
          }
        ]
      },
      {
        id: 'dp/two-dimensional',
        title: 'Two-dimensional DP',
        summary: 'Grids, edit distance and knapsack — the three shapes that cover most DP interview questions.',
        minutes: 11,
        ref: {
          complexity: [
            ['Grid paths', 'O(m·n)'],
            ['Edit distance', 'O(m·n)'],
            ['0/1 knapsack', 'O(n·capacity)'],
            ['Space', 'O(m·n) → O(n)']
          ],
          note: 'Most 2D tables can be compressed to one row, because each row only reads the row above.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Grid paths',
            body:
              'The number of paths to a cell is the number of paths to the cell above plus the cell to the left. The first row and column are all 1 — there is only one way to move straight.',
            code: {
              lang: 'javascript',
              text:
                'function uniquePaths(rows, cols) {\n  const dp = Array.from({ length: rows }, () =>\n    new Array(cols).fill(1)\n  );\n\n  for (let r = 1; r < rows; r++) {\n    for (let c = 1; c < cols; c++) {\n      dp[r][c] = dp[r - 1][c] + dp[r][c - 1];\n    }\n  }\n  return dp[rows - 1][cols - 1];\n}\n\nuniquePaths(3, 3); // 6'
            },
            viz: {
              type: 'grid',
              rows: [
                ['1', '1', '1'],
                ['1', '2', '3'],
                ['1', '3', '6']
              ],
              caption: 'Each cell sums its top and left neighbour.'
            }
          },
          {
            kind: 'Concept',
            title: 'Edit distance',
            body:
              'Transform one string into another with insert, delete or replace. The table compares prefixes: if the last characters match, take the diagonal; otherwise take 1 + the best of the three neighbours.\n\nThis is the algorithm behind spell checkers and diff tools.',
            code: {
              lang: 'javascript',
              text:
                'function editDistance(a, b) {\n  const m = a.length;\n  const n = b.length;\n  const dp = Array.from({ length: m + 1 }, () =>\n    new Array(n + 1).fill(0)\n  );\n\n  for (let i = 0; i <= m; i++) dp[i][0] = i;\n  for (let j = 0; j <= n; j++) dp[0][j] = j;\n\n  for (let i = 1; i <= m; i++) {\n    for (let j = 1; j <= n; j++) {\n      if (a[i - 1] === b[j - 1]) {\n        dp[i][j] = dp[i - 1][j - 1];\n      } else {\n        dp[i][j] = 1 + Math.min(\n          dp[i - 1][j],     // delete\n          dp[i][j - 1],     // insert\n          dp[i - 1][j - 1]  // replace\n        );\n      }\n    }\n  }\n  return dp[m][n];\n}\n\neditDistance("kitten", "sitting"); // 3'
            }
          },
          {
            kind: 'Concept',
            title: '0/1 knapsack',
            body:
              'Each item is taken once or not at all. The table is items × capacity; each cell is the better of skipping the item or taking it and using the remaining capacity.\n\nThe classic space optimisation: keep one row and iterate capacity <strong>downwards</strong> so an item cannot be reused.',
            code: {
              lang: 'javascript',
              text:
                'function knapsack(weights, values, capacity) {\n  const dp = new Array(capacity + 1).fill(0);\n\n  for (let i = 0; i < weights.length; i++) {\n    for (let c = capacity; c >= weights[i]; c--) {\n      dp[c] = Math.max(dp[c], dp[c - weights[i]] + values[i]);\n    }\n  }\n  return dp[capacity];\n}\n\nknapsack([1, 3, 4, 5], [1, 4, 5, 7], 7); // 9'
            },
            viz: {
              type: 'table',
              head: ['Capacity', 'Best value', 'Items'],
              rows: [
                ['0', '0', '—'],
                ['1', '1', 'w1'],
                ['3', '4', 'w3'],
                ['4', '5', 'w4'],
                ['7', '9', 'w3 + w4']
              ],
              caption: 'One row, filled right to left.'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Iterate capacity upward and you have unbounded knapsack: items can be taken repeatedly. Direction encodes the rule.'
            }
          },
          {
            kind: 'Practice',
            title: 'How to approach any DP problem',
            body:
              'Name the state (what arguments fully describe the subproblem). Write the recurrence (what choices exist). Write the base cases. Choose memoization or tabulation. Then optimise space if the dependency window is small.\n\nIf you can do those five things out loud, you can solve DP problems you have never seen.',
            viz: {
              type: 'table',
              head: ['Step', 'Example (knapsack)'],
              rows: [
                ['State', 'best value using first i items, capacity c'],
                ['Recurrence', 'max(skip, take + best(i-1, c-w))'],
                ['Base', '0 items or 0 capacity → 0'],
                ['Order', 'items outer, capacity inner'],
                ['Optimise', 'one row, capacity descending']
              ],
              caption: 'The same five questions every time.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'tries',
    track: 'DSA',
    num: '26',
    title: 'Tries',
    tier: 'Advanced',
    blurb: 'A tree of characters that makes prefix search feel instant — the structure behind autocomplete.',
    lessons: [
      {
        id: 'tries/prefix-tree',
        title: 'The prefix tree',
        summary: 'Insert, search and enumerate by prefix, all in O(length) instead of O(dictionary size).',
        minutes: 9,
        ref: {
          complexity: [
            ['insert', 'O(L)'],
            ['search', 'O(L)'],
            ['prefix walk', 'O(L)'],
            ['space', 'O(total characters)']
          ],
          note: 'A trie trades memory for prefix speed. Each node is a Map of children plus a word flag.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'One node per character',
            body:
              'Each path from the root spells a prefix. Shared prefixes share nodes, so "car", "cart" and "care" reuse the same <code>c → a → r</code> chain.\n\nA node needs two things: children (usually a Map) and a flag saying "a word ends here".',
            viz: {
              type: 'graph',
              width: 420,
              height: 210,
              nodes: [
                { id: 'r', label: '·', x: 210, y: 30 },
                { id: 'c', label: 'c', x: 120, y: 100, state: 'active' },
                { id: 'a', label: 'a', x: 120, y: 170 },
                { id: 'b', label: 'b', x: 320, y: 100 },
                { id: 'x', label: 'a', x: 320, y: 170 }
              ],
              edges: [
                ['r', 'c'],
                ['c', 'a'],
                ['r', 'b'],
                ['b', 'x']
              ],
              caption: 'Paths spell prefixes: c → a … and b → a …'
            }
          },
          {
            kind: 'Concept',
            title: 'Insert and search',
            body:
              'Insert walks the word, creating missing nodes, then marks the final node as a word. Search walks the same path and checks the flag — a prefix alone is not a word.\n\nBoth cost O(L) in the length of the word, independent of how many words are stored.',
            code: {
              lang: 'javascript',
              text:
                'class TrieNode {\n  constructor() {\n    this.children = new Map();\n    this.isWord = false;\n  }\n}\n\nclass Trie {\n  constructor() {\n    this.root = new TrieNode();\n  }\n\n  insert(word) {\n    let node = this.root;\n    for (const ch of word) {\n      if (!node.children.has(ch)) {\n        node.children.set(ch, new TrieNode());\n      }\n      node = node.children.get(ch);\n    }\n    node.isWord = true;\n  }\n\n  #walk(prefix) {\n    let node = this.root;\n    for (const ch of prefix) {\n      node = node.children.get(ch);\n      if (!node) return null;\n    }\n    return node;\n  }\n\n  search(word) {\n    const node = this.#walk(word);\n    return node ? node.isWord : false;\n  }\n\n  startsWith(prefix) {\n    return this.#walk(prefix) !== null;\n  }\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Collect a subtree',
            body:
              'Once you have walked to the prefix node, a DFS collects every word below it. That is autocomplete: O(prefix + results) instead of scanning the entire dictionary.',
            code: {
              lang: 'javascript',
              text:
                'complete(prefix) {\n  const start = this.#walk(prefix);\n  if (!start) return [];\n\n  const out = [];\n  const walk = (node, word) => {\n    if (node.isWord) out.push(word);\n    for (const [ch, next] of node.children) {\n      walk(next, word + ch);\n    }\n  };\n\n  walk(start, prefix);\n  return out;\n}\n\nconst trie = new Trie();\n["car", "cart", "care", "dog"].forEach((w) => trie.insert(w));\ntrie.complete("car"); // ["car", "cart", "care"]'
            }
          },
          {
            kind: 'Practice',
            title: 'When a trie beats a Set',
            body:
              'A Set answers "is this exact word present?" faster and with less memory. A trie answers prefix questions, wildcard matches and "walk character by character" problems — like a Boggle board search.\n\nIf the question mentions prefixes or autocomplete, a trie is usually the intended structure.',
            viz: {
              type: 'table',
              head: ['Question', 'Set', 'Trie'],
              rows: [
                ['Exact word?', 'O(1)', 'O(L)'],
                ['Any word starts with “car”?', 'O(n·L)', 'O(L)'],
                ['Autocomplete', 'scan all', 'walk subtree'],
                ['Wildcard match', 'scan all', 'branch'],
                ['Memory', 'O(total chars)', 'O(total chars)']
              ],
              caption: 'Exact lookups favour a Set. Prefixes favour a trie.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'js-patterns',
    track: 'JavaScript',
    num: '13',
    title: 'JS Patterns for Interviews',
    tier: 'Advanced',
    blurb: 'Bit tricks, generators, BigInt and typed arrays — the JavaScript-specific edges that make you faster.',
    lessons: [
      {
        id: 'js-patterns/bit-manipulation',
        title: 'Bit manipulation',
        summary: 'XOR for the lonely number, bitmasks for subsets, and the 32-bit trap in JavaScript.',
        minutes: 9,
        ref: {
          complexity: [
            ['XOR scan', 'O(n)'],
            ['popcount', 'O(1) per word'],
            ['Bitmask subsets', 'O(n · 2ⁿ)'],
            ['JS bit ops', '32-bit signed']
          ],
          note: 'JavaScript bitwise operators convert operands to 32-bit signed integers.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The six operators',
            body:
              '<code>&amp;</code> and, <code>|</code> or, <code>^</code> xor, <code>~</code> not, <code>&lt;&lt;</code> left shift, <code>&gt;&gt;</code> signed right shift, <code>&gt;&gt;&gt;</code> unsigned right shift.\n\nThe two properties worth memorising: <code>x ^ x = 0</code> and <code>x ^ 0 = x</code>.',
            code: {
              lang: 'javascript',
              text:
                '0b1010 & 0b1100; // 0b1000  (8)  both bits set\n0b1010 | 0b1100; // 0b1110  (14) either bit\n0b1010 ^ 0b1100; // 0b0110  (6)  exactly one\n~0b1010;         // -11 (32-bit)\n1 << 4;          // 16\n16 >> 2;         // 4\n-1 >>> 0;        // 4294967295'
            },
            viz: {
              type: 'table',
              head: ['a', 'b', 'a & b', 'a | b', 'a ^ b'],
              rows: [
                ['0', '0', '0', '0', '0'],
                ['0', '1', '0', '1', '1'],
                ['1', '0', '0', '1', '1'],
                ['1', '1', '1', '1', '0']
              ],
              caption: 'XOR is 1 only when the bits differ.'
            }
          },
          {
            kind: 'Concept',
            title: 'Single number with XOR',
            body:
              'Every value appears twice except one. XOR everything: pairs cancel to zero, and the lonely value remains. O(n) time, O(1) space — no Set needed.\n\nThis is the classic "why do I care about XOR" answer.',
            code: {
              lang: 'javascript',
              text:
                'function singleNumber(nums) {\n  let result = 0;\n  for (const n of nums) result ^= n;\n  return result;\n}\n\nsingleNumber([4, 1, 2, 1, 2]); // 4'
            }
          },
          {
            kind: 'Concept',
            title: 'Counting set bits',
            body:
              '<code>n &amp; (n - 1)</code> clears the lowest set bit. Repeat until zero and you have counted the 1s in as many steps as there are set bits — Brian Kernighan’s trick.',
            code: {
              lang: 'javascript',
              text:
                'function popcount(n) {\n  let count = 0;\n  while (n) {\n    n &= n - 1;\n    count++;\n  }\n  return count;\n}\n\npopcount(0b101101); // 4\n\n// is n a power of two?\nfunction isPowerOfTwo(n) {\n  return n > 0 && (n & (n - 1)) === 0;\n}'
            }
          },
          {
            kind: 'Concept',
            title: 'Bitmasks enumerate subsets',
            body:
              'For n items there are 2ⁿ subsets. Treat each number from 0 to 2ⁿ−1 as a mask: bit i set means item i is included. This is a compact alternative to backtracking when you only need to iterate.',
            code: {
              lang: 'javascript',
              text:
                'function subsets(nums) {\n  const out = [];\n  const total = 1 << nums.length;\n\n  for (let mask = 0; mask < total; mask++) {\n    const subset = [];\n    for (let i = 0; i < nums.length; i++) {\n      if (mask & (1 << i)) subset.push(nums[i]);\n    }\n    out.push(subset);\n  }\n  return out;\n}\n\nsubsets([1, 2, 3]).length; // 8'
            },
            viz: {
              type: 'table',
              head: ['mask', 'bits', 'subset'],
              rows: [
                ['0', '000', '[]'],
                ['1', '001', '[1]'],
                ['2', '010', '[2]'],
                ['3', '011', '[1, 2]'],
                ['7', '111', '[1, 2, 3]']
              ],
              caption: 'Every mask is one subset.'
            }
          },
          {
            kind: 'Gotcha',
            title: 'The 32-bit trap',
            body:
              'JavaScript bitwise operators work on 32-bit signed integers. <code>1 &lt;&lt; 31</code> is negative, and anything above 2³² wraps or truncates.\n\nUse <code>&gt;&gt;&gt; 0</code> to get an unsigned value, and <code>BigInt</code> for real wide arithmetic.',
            code: {
              lang: 'javascript',
              text:
                '1 << 31;          // -2147483648\n(1 << 31) >>> 0;  // 2147483648\n\n2 ** 40 | 0;      // 0  (truncated!)\n2n ** 40n;        // 1099511627776n\n\n// BigInt is a different type\n1n + 1n;          // 2n\nNumber(2n ** 53n);'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Do not mix BigInt and Number in arithmetic. Convert deliberately, and remember BigInt comparisons with === fail across types.'
            }
          }
        ]
      },
      {
        id: 'js-patterns/generators-and-scale',
        title: 'Generators, BigInt and big inputs',
        summary: 'Lazy sequences, memory-safe arrays, and the JavaScript features that matter when n gets large.',
        minutes: 8,
        ref: {
          complexity: [
            ['Generator step', 'O(1) per yield'],
            ['Typed array', 'compact memory'],
            ['BigInt', 'arbitrary precision'],
            ['String building', 'join once']
          ],
          note: 'Generators produce values on demand, so you never materialise a huge intermediate array.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Generators yield lazily',
            body:
              'A generator function pauses at every <code>yield</code> and resumes when the consumer asks for the next value. That makes infinite sequences possible and keeps memory flat.',
            code: {
              lang: 'javascript',
              text:
                'function* naturals() {\n  let n = 1;\n  while (true) yield n++;\n}\n\nfunction* take(iterable, count) {\n  let i = 0;\n  for (const value of iterable) {\n    if (i++ >= count) return;\n    yield value;\n  }\n}\n\n[...take(naturals(), 5)]; // [1, 2, 3, 4, 5]'
            }
          },
          {
            kind: 'Concept',
            title: 'A lazy Fibonacci',
            body:
              'Because values are produced one at a time, a generator can walk a sequence you could never store. It also makes "stream the first match" natural with <code>for...of</code> and <code>break</code>.',
            code: {
              lang: 'javascript',
              text:
                'function* fibonacci() {\n  let a = 0;\n  let b = 1;\n  while (true) {\n    yield a;\n    [a, b] = [b, a + b];\n  }\n}\n\nfor (const value of fibonacci()) {\n  if (value > 100) break;\n  console.log(value);\n}'
            },
            viz: {
              type: 'cells',
              items: [
                { value: '0', label: 'yield 1' },
                { value: '1', label: 'yield 2' },
                { value: '1', label: 'yield 3' },
                { value: '2', label: 'yield 4' },
                { value: '3', label: 'yield 5' },
                { value: '5', label: 'yield 6', state: 'active' }
              ],
              caption: 'Values appear only when requested.'
            }
          },
          {
            kind: 'Concept',
            title: 'Typed arrays for numeric work',
            body:
              'A regular array stores boxed values. A <code>Int32Array</code> stores raw 32-bit integers in a contiguous buffer — much less memory and far better cache behaviour for numeric algorithms.\n\nUse them for large grids, counters and numeric simulation. Not for mixed types.',
            code: {
              lang: 'javascript',
              text:
                'const counts = new Int32Array(26); // a–z\nfor (const ch of "banana") {\n  counts[ch.charCodeAt(0) - 97]++;\n}\n\nconst grid = new Uint8Array(1_000_000);\ngrid[123_456] = 1;\n\nconst floats = new Float64Array([0.1, 0.2]);'
            }
          },
          {
            kind: 'Practice',
            title: 'Scale checklist',
            body:
              'When n is in the millions, the constant factors decide. Avoid <code>shift</code> and repeated string concatenation. Preallocate when the size is known. Prefer a Map over an object with churning keys. And measure instead of guessing.\n\nIf a value can exceed 2⁵³, use BigInt — silently losing precision is worse than a slow path.',
            callout: {
              kind: 'tip',
              label: 'Habit',
              text: 'Write the straightforward version first. Optimise only the part the profiler points at.'
            }
          }
        ]
      }
    ]
  }
);
