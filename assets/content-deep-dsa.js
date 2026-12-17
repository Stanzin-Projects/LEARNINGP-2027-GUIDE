/* Deep DSA pack — reasoning and proofs, prefix tricks, bit and number theory,
   advanced sorting and selection, advanced graphs and trees, DP patterns, grids. */
window.COURSE = window.COURSE || { modules: [] };

COURSE.modules.push(
  {
    id: 'reasoning',
    num: '38',
    track: 'DSA',
    title: 'Reasoning & Proofs',
    tier: 'Beginner',
    blurb: 'The part that makes the rest stick: read a prompt, count the work, then argue why your answer is correct instead of hoping.',
    lessons: [
      {
        id: 'reasoning/problem-framework',
        title: 'Read a problem like an engineer',
        summary: 'A repeatable way to turn a prompt into an algorithm: restate it, use the constraints, brute force it, then remove work.',
        minutes: 11,
        ref: {
          title: 'Key facts',
          complexity: [
            ['n ≤ 10', 'O(n!) or O(2ⁿ)'],
            ['n ≤ 20', 'O(2ⁿ) bitmask'],
            ['n ≤ 5,000', 'O(n²)'],
            ['n ≤ 10⁶', 'O(n log n)']
          ],
          note: 'Constraints are a hint from the interviewer. Read them before choosing a technique.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Five questions before any code',
            body:
              `Read the prompt twice and write down five things: the input, the output, the constraints, the examples, and the edge cases. Most wrong answers come from a misread output, not from a hard algorithm.

Then restate the problem in one sentence, in your own words. If you cannot, you do not understand it yet. Say that sentence out loud in an interview — the interviewer will correct you before you spend twenty minutes solving the wrong thing.`,
            viz: {
              type: 'table',
              head: ['Question', 'What you write', 'Why it matters'],
              rows: [
                ['Input', 'types, size, order', 'decides the data structure'],
                ['Output', 'value, index, list, count?', 'a list problem is not a count problem'],
                ['Constraints', 'n, values, time limit', 'chooses the complexity you need'],
                ['Examples', 'one small, one tricky', 'the tricky one is the test case'],
                ['Edge cases', 'empty, one item, duplicates, negative', 'where most bugs live']
              ],
              caption: 'Five lines on paper, before a single loop. This is the highest-return habit in the whole course.'
            },
            callout: {
              kind: 'tip',
              label: 'Interview habit',
              text: 'Ask one clarifying question about the output shape. It is never a wasted question; guessing the output shape is the most common cause of a failed round.'
            }
          },
          {
            kind: 'Concept',
            title: 'Constraints choose the family',
            body:
              `Roughly 10⁷ to 10⁸ simple operations per second is the budget in JavaScript interviews. Work backwards from the constraint: the maximum n tells you the complexity you are allowed, and the complexity tells you which family of techniques can work.

Do not guess O(n²) for n = 10⁵ because the first idea was O(n²). Use the table to reject the idea early, then look for the matching pattern: two pointers, sliding window, prefix sums, a hash map, binary search or a monotonic stack.`,
            viz: {
              type: 'table',
              head: ['Constraint', 'Budget you can afford', 'Technique that fits'],
              rows: [
                ['n ≤ 10', 'O(n!), O(2ⁿ)', 'permutations, naive backtracking'],
                ['n ≤ 20', 'O(2ⁿ)', 'bitmask DP, subset enumeration'],
                ['n ≤ 500', 'O(n³)', 'Floyd-Warshall, interval DP'],
                ['n ≤ 5,000', 'O(n²)', '2-D DP, insertion-style loops'],
                ['n ≤ 10⁶', 'O(n log n)', 'sorting, heap, binary search'],
                ['n ≤ 10⁸', 'O(n)', 'two pointers, prefix sums, hash map']
              ],
              caption: 'Read the constraint first, then pick the row.'
            },
            code: {
              lang: 'javascript',
              text:
`// rough operation budget for a 1 second limit in JS
const budget = 1e7;

function fits(n, exponent) {
  const work = Math.pow(n, exponent);
  return { n, exponent, work, ok: work <= budget };
}

fits(100_000, 1); // ok
fits(100_000, 2); // 1e10 -> too slow
fits(1_000, 3);   // 1e9  -> too slow
fits(2_000, 2);   // 4e6  -> ok with small constants`
            }
          },
          {
            kind: 'Concept',
            title: 'Brute force first, then remove work',
            body:
              `Write the brute force. It is correct, it is short, and it gives you a reference to test the fast version against. Then list the work that is repeated and remove it with a structure.

Brute force for the longest substring without repeating characters checks every pair of ends and validates the middle: O(n³). A sliding window keeps a set and moves each end at most n times: O(n). The optimisation is not cleverness; it is deleting duplicated work.`,
            code: {
              lang: 'javascript',
              text:
`// brute force: O(n^3)
function longestBrute(text) {
  let best = 0;
  for (let start = 0; start < text.length; start++) {
    for (let end = start; end < text.length; end++) {
      const part = text.slice(start, end + 1);
      if (new Set(part).size === part.length) {
        best = Math.max(best, part.length);
      } else {
        break;
      }
    }
  }
  return best;
}

// window: each pointer moves forward at most n times -> O(n)
function longestWindow(text) {
  const lastSeen = new Map();
  let start = 0;
  let best = 0;

  for (let end = 0; end < text.length; end++) {
    const ch = text[end];
    if (lastSeen.has(ch) && lastSeen.get(ch) >= start) {
      start = lastSeen.get(ch) + 1;
    }
    lastSeen.set(ch, end);
    best = Math.max(best, end - start + 1);
  }
  return best;
}`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Optimising before you have a correct brute force usually produces a clever wrong answer. Write the slow one, test it, then improve it.'
            }
          }
        ]
      },
      {
        id: 'reasoning/correctness-and-invariants',
        title: 'Invariants, induction and proofs',
        summary: 'How to argue that a loop or a recursion is correct: state what stays true, prove it at the edges, then use it to finish.',
        minutes: 12,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Invariant', 'true before and after each pass'],
            ['Induction', 'base + step'],
            ['Greedy proof', 'exchange argument'],
            ['DP proof', 'optimal substructure']
          ],
          note: 'Saying the invariant out loud is the difference between “it seems to work” and “it is correct”.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The loop invariant is the argument',
            body:
              `A loop invariant is a statement that is true before the loop, true after every iteration, and true when the loop ends. Prove three things: it holds initially, each iteration preserves it, and when the loop stops it implies the answer.

Binary search is the classic example. Invariant: if the target exists, it is inside the range <code>[lo, hi]</code>. Each step removes the half that cannot contain it, so the invariant survives. When the loop ends with one element, checking it settles the search.`,
            code: {
              lang: 'javascript',
              text:
`// invariant: if target exists, its index is in [lo, hi]
function binarySearch(sorted, target) {
  let lo = 0;
  let hi = sorted.length - 1;

  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1); // avoids overflow in other languages
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`
            },
            viz: {
              type: 'flow',
              nodes: [
                { id: 'a', label: 'state the invariant', kind: 'start' },
                { id: 'b', label: 'what happens before the first pass?' },
                { id: 'c', label: 'does one pass preserve it?', kind: 'decision' },
                { id: 'd', label: 'does the exit condition imply the answer?' },
                { id: 'e', label: 'loop is correct', kind: 'end' }
              ],
              caption: 'Three checks. If any fails, the loop is wrong even when the tests pass.'
            }
          },
          {
            kind: 'Concept',
            title: 'Induction is recursion with a proof',
            body:
              `Recursion is induction. Prove the base case, assume the answer is correct for all smaller inputs, then prove it for the current input using those answers. A recursive function that respects that structure is correct by construction.

This is also how you reason about dynamic programming. You do not prove the whole table at once; you prove one cell, assuming every cell it depends on is already correct. That is why a wrong base row breaks an entire DP table, and why syntax errors in the recurrence show up far from the original bug.`,
            viz: {
              type: 'graph',
              width: 440,
              height: 200,
              nodes: [
                { id: 'base', label: 'base case n = 0', x: 90, y: 36, state: 'done' },
                { id: 'k', label: 'assume k is correct', x: 220, y: 110 },
                { id: 'k1', label: 'prove k + 1', x: 360, y: 176, state: 'active' }
              ],
              edges: [['base', 'k'], ['k', 'k1']],
              caption: 'Base, hypothesis, step. The same three lines prove a recursion and a DP table.'
            },
            callout: {
              kind: 'tip',
              label: 'Interview line',
              text: '“This is correct by induction on the depth of the tree.” One sentence that shows how you think, not just what you wrote.'
            }
          },
          {
            kind: 'Concept',
            title: 'Greedy needs an exchange argument',
            body:
              `Greedy is correct when two things hold: the greedy choice is safe, and the problem has optimal substructure. The proof is an exchange argument: take an optimal solution, find the first place it differs from the greedy choice, swap in the greedy choice, and show the result is no worse.

Interval scheduling works because the activity that finishes earliest leaves the most room for everything after it. Coin change with coins <code>[1, 3, 4]</code> and target 6 does not: greedy takes 4 + 1 + 1 and misses 3 + 3.`,
            viz: {
              type: 'table',
              head: ['Problem', 'Greedy rule', 'Correct?'],
              rows: [
                ['Interval scheduling', 'earliest finish time', 'yes, exchange argument'],
                ['Huffman coding', 'two smallest weights', 'yes, exchange argument'],
                ['Coin change, arbitrary coins', 'largest coin first', 'no, needs DP'],
                ['Fractional knapsack', 'best value per weight', 'yes'],
                ['0/1 knapsack', 'best value per weight', 'no, needs DP']
              ],
              caption: 'When you claim greedy, name the exchange. When you cannot, use DP.'
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A greedy solution that passes the samples is not proof. Interviewers deliberately ask for a case where the obvious greedy choice fails.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'prefix-sums',
    num: '39',
    track: 'DSA',
    title: 'Prefix Sums & Difference Arrays',
    tier: 'Intermediate',
    blurb: 'Turn repeated range work into two lookups or two writes — the cheapest optimisation in array problems, and one interviewers expect you to see.',
    lessons: [
      {
        id: 'prefix/ranges',
        title: 'Range queries in constant time',
        summary: 'Prefix sums answer any subarray sum in O(1); difference arrays apply a range update in O(1), then rebuild once.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Build prefix', 'O(n)'],
            ['Range sum', 'O(1)'],
            ['Range update', 'O(1) with a difference array'],
            ['2-D rectangle sum', '4 lookups']
          ],
          note: 'Both structures are one precomputation plus a trivial per-query formula. Know which direction you are optimising.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Prefix sums: a range in two lookups',
            body:
              `A prefix array stores the sum of everything before each index. To sum from l to r inclusive, subtract the two prefixes. One build, then every query is a subtraction.

Use a leading zero. <code>prefix[0] = 0</code> and <code>prefix[i + 1] = prefix[i] + nums[i]</code> removes the special case for ranges that start at zero, which is where most off-by-one bugs come from.`,
            code: {
              lang: 'javascript',
              text:
`function buildPrefix(nums) {
  const prefix = new Array(nums.length + 1).fill(0);
  for (let i = 0; i < nums.length; i++) {
    prefix[i + 1] = prefix[i] + nums[i];
  }
  return prefix;
}

// sum of nums[l..r] inclusive
function rangeSum(prefix, l, r) {
  return prefix[r + 1] - prefix[l];
}

const prefix = buildPrefix([3, 1, 4, 1, 5]);
rangeSum(prefix, 1, 3); // nums[1] + nums[2] + nums[3] = 6`
            },
            viz: {
              type: 'cells',
              items: [
                { value: '3', label: 'nums[0]' },
                { value: '1', label: 'nums[1]' },
                { value: '4', label: 'nums[2]' },
                { value: '1', label: 'nums[3]' },
                { value: '0', label: 'prefix[0]', state: 'active' },
                { value: '3', label: 'prefix[1]' },
                { value: '4', label: 'prefix[2]' },
                { value: '8', label: 'prefix[3]', state: 'active' },
                { value: '9', label: 'prefix[4]' }
              ],
              caption: 'rangeSum(1, 3) = prefix[4] − prefix[1] = 9 − 3 = 6.'
            }
          },
          {
            kind: 'Concept',
            title: 'Difference arrays: range update in two writes',
            body:
              `If the queries are updates instead of sums, invert the idea. To add v to every element from l to r, write <code>diff[l] += v</code> and <code>diff[r + 1] -= v</code>. A prefix sum at the end turns those two marks into the whole array.

This is how you answer “how many meetings overlap at each hour?” for thousands of bookings in linear time, instead of touching every hour of every booking.`,
            code: {
              lang: 'javascript',
              text:
`function applyBookings(n, bookings) {
  const diff = new Array(n + 1).fill(0);

  for (const [start, end, seats] of bookings) {
    diff[start] += seats;
    if (end + 1 < n) diff[end + 1] -= seats;
  }

  const result = new Array(n);
  let running = 0;
  for (let i = 0; i < n; i++) {
    running += diff[i];
    result[i] = running;
  }
  return result; // seats in use at each point
}`
            },
            callout: {
              kind: 'tip',
              label: 'Pattern',
              text: 'Range sum → prefix array. Range update → difference array. The two are inverses; choosing the wrong one turns O(1) into O(n).'
            }
          },
          {
            kind: 'Concept',
            title: '2-D prefixes and inclusion-exclusion',
            body:
              `For a matrix, build a prefix where each cell is the sum of the rectangle above and to the left. The rectangle sum from (r1, c1) to (r2, c2) is four lookups added and subtracted — inclusion-exclusion with a sign pattern you should memorise.

The same trick answers “count the black pixels in this region” for images and “how many orders in this date range” for tables. If the values change often, a Fenwick tree or segment tree (later in this track) is the dynamic version.`,
            code: {
              lang: 'javascript',
              text:
`function build2D(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const p = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      p[r + 1][c + 1] = matrix[r][c]
        + p[r][c + 1] + p[r + 1][c] - p[r][c];
    }
  }
  return p;
}

function rectSum(p, r1, c1, r2, c2) {
  return p[r2 + 1][c2 + 1] - p[r1][c2 + 1]
    - p[r2 + 1][c1] + p[r1][c1];
}`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'The +1 offsets are not decoration. Without them, every rectangle touching row 0 or column 0 needs its own branch.'
            }
          }
        ]
      },
      {
        id: 'prefix/pitfalls',
        title: 'Prefix pitfalls and combinations',
        summary: 'Counting subarrays with a prefix map, prefix XOR, and the overflow and division traps that break real solutions.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Subarray sum = k', 'O(n) with a map'],
            ['Subarray XOR = k', 'O(n) with a map'],
            ['Prefix product', 'zero handling'],
            ['Overflow', 'safe integers only to 2⁵³']
          ],
          note: 'A prefix array plus a hash map answers “how many subarrays…” questions that look like sliding window but are not.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Counting subarrays with a prefix map',
            body:
              `A subarray from i to j sums to <code>prefix[j] − prefix[i]</code>. For that to equal k, you need a previous prefix equal to <code>prefix[j] − k</code>. Keep counts of every prefix seen so far in a map, and each element adds the count of the needed prefix.

Do not reach for a sliding window here. A window only works when all numbers are non-negative; with negatives, shrinking the window does not reliably decrease the sum.`,
            code: {
              lang: 'javascript',
              text:
`function subarraysSummingTo(nums, k) {
  const counts = new Map([[0, 1]]); // prefix 0 seen once
  let prefix = 0;
  let total = 0;

  for (const n of nums) {
    prefix += n;
    total += counts.get(prefix - k) || 0;
    counts.set(prefix, (counts.get(prefix) || 0) + 1);
  }
  return total;
}

subarraysSummingTo([1, 1, 1], 2);  // 2
subarraysSummingTo([1, -1, 0], 0); // 3: [1,-1], [0], [1,-1,0]`
            }
          },
          {
            kind: 'Concept',
            title: 'Prefix XOR and prefix products',
            body:
              `Prefix XOR works exactly like prefix sum, because XOR is its own inverse: <code>xor(l..r) = prefix[r] ^ prefix[l - 1]</code>. Your own inverse means no subtraction and no overflow.

For products, the same formula needs division, which breaks when a zero appears. Keep a count of zeros and the product of the non-zero values, or split the array at zeros. Decide the rule for zeros before you write the loop.`,
            code: {
              lang: 'javascript',
              text:
`// XOR range query in O(1)
const xor = [];
xor[0] = 0;
for (let i = 0; i < nums.length; i++) xor[i + 1] = xor[i] ^ nums[i];

function rangeXor(l, r) {
  return xor[r + 1] ^ xor[l];
}

// product with zeros: count them, multiply the rest
function rangeProduct(data, l, r) {
  let zeros = 0;
  let product = 1;
  for (let i = l; i <= r; i++) {
    if (data[i] === 0) zeros++;
    else product *= data[i];
  }
  return zeros > 0 ? 0 : product;
}`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'JavaScript numbers are safe only to 2⁵³ − 1. A product of a few large values silently loses precision; use BigInt when the result must be exact.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'bit-math',
    num: '40',
    track: 'DSA',
    title: 'Bits & Number Theory',
    tier: 'Intermediate',
    blurb: 'XOR tricks, subset enumeration, GCD, primes and modular arithmetic — the small toolkit behind a surprising number of interview questions.',
    lessons: [
      {
        id: 'bit-math/bit-tricks',
        title: 'Bit tricks that come up in interviews',
        summary: 'Test, set and clear bits, find the low bit, count set bits, and use XOR to cancel duplicates.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Single number', 'O(n) time, O(1) space'],
            ['Count set bits', 'O(number of 1s)'],
            ['Enumerate subsets', 'O(2ⁿ)'],
            ['JS bitwise', '32-bit signed']
          ],
          note: 'Bit manipulation is usually O(1) space. That is why interviewers like it for “no extra memory” follow-ups.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The six operations you must know',
            body:
              `AND keeps bits present in both. OR turns bits on. XOR flips where the bits differ. NOT inverts. Left shift multiplies by a power of two. Right shift divides, with signed or unsigned behaviour.

Learn them as operations on one position: test with <code>x & (1 << i)</code>, set with <code>x | (1 << i)</code>, clear with <code>x & ~(1 << i)</code>, toggle with <code>x ^ (1 << i)</code>, and isolate the lowest set bit with <code>x & -x</code>.`,
            viz: {
              type: 'table',
              head: ['Expression', 'Result', 'Meaning'],
              rows: [
                ['x & (1 << i)', 'bit value or 0', 'test bit i'],
                ['x | (1 << i)', 'bit set', 'set bit i'],
                ['x & ~(1 << i)', 'bit cleared', 'clear bit i'],
                ['x ^ (1 << i)', 'bit flipped', 'toggle bit i'],
                ['x & -x', 'lowest set bit', 'isolate low bit'],
                ['x & (x - 1)', 'x without low bit', 'clear lowest set bit']
              ],
              caption: 'Six expressions, one habit: read bits by position.'
            },
            code: {
              lang: 'javascript',
              text:
`function countBits(x) {
  let count = 0;
  while (x) {
    x &= x - 1; // drop the lowest set bit
    count++;
  }
  return count;
}

countBits(0b101101); // 4

// a power of two has exactly one set bit
function isPowerOfTwo(x) {
  return x > 0 && (x & (x - 1)) === 0;
}`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'JavaScript bitwise operators work on 32-bit signed integers. For values above 2³¹ − 1 use BigInt or arithmetic — <code>1 &lt;&lt; 31</code> is negative.'
            }
          },
          {
            kind: 'Concept',
            title: 'XOR cancels duplicates',
            body:
              `XOR has three properties that solve a family of problems: <code>a ^ a = 0</code>, <code>a ^ 0 = a</code>, and the order does not matter. XOR every element and all pairs vanish, leaving the unpaired one.

For exactly two single numbers, XOR everything to get <code>a ^ b</code>. Pick any set bit of that result — the two numbers must differ there — partition the array by that bit, and XOR each half to recover each number.`,
            code: {
              lang: 'javascript',
              text:
`function singleNumber(nums) {
  return nums.reduce((acc, n) => acc ^ n, 0);
}

singleNumber([4, 1, 2, 1, 2]); // 4

function twoSingles(nums) {
  const both = nums.reduce((acc, n) => acc ^ n, 0);
  const lowBit = both & -both;

  let a = 0;
  let b = 0;
  for (const n of nums) {
    if (n & lowBit) a ^= n;
    else b ^= n;
  }
  return [a, b];
}

twoSingles([1, 2, 1, 3, 2, 5]); // [3, 5]`
            }
          },
          {
            kind: 'Concept',
            title: 'Enumerate subsets with a mask',
            body:
              `A mask from 0 to <code>2ⁿ − 1</code> enumerates every subset of n items. Bit i is set exactly when item i is included. This is the standard way to write a bitmask DP when n is at most about 20.

Inside a DP, the transition usually removes one item: <code>mask ^ (1 << i)</code> is the previous state when item i was added last.`,
            code: {
              lang: 'javascript',
              text:
`const items = ['a', 'b', 'c'];

for (let mask = 0; mask < (1 << items.length); mask++) {
  const subset = [];
  for (let i = 0; i < items.length; i++) {
    if (mask & (1 << i)) subset.push(items[i]);
  }
  console.log(mask.toString(2).padStart(3, '0'), subset);
}
// 000 []
// 001 ["a"], 010 ["b"], 011 ["a","b"], ... 111 ["a","b","c"]`
            },
            callout: {
              kind: 'tip',
              label: 'Rule of thumb',
              text: 'If n ≤ 20 and the constraint mentions subsets, bitmask DP is probably the intended solution.'
            }
          }
        ]
      },
      {
        id: 'bit-math/number-theory',
        title: 'Number theory for coding rounds',
        summary: 'GCD and LCM, primes and sieves, modular arithmetic, fast exponentiation and combinations under a modulus.',
        minutes: 11,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Euclid gcd', 'O(log min(a, b))'],
            ['Sieve of Eratosthenes', 'O(n log log n)'],
            ['Fast power', 'O(log n)'],
            ['Trial division', 'O(√n)']
          ],
          note: 'Modular arithmetic is the difference between a correct answer and a number that overflowed before it was reduced.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'GCD, LCM and the modulo habit',
            body:
              `Euclid’s algorithm is one line of recursion: <code>gcd(a, b) = gcd(b, a % b)</code>, with <code>gcd(a, 0) = a</code>. LCM is <code>a / gcd(a, b) * b</code> — divide first, or the multiplication overflows before the division helps.

Reduce after every operation in modular problems, not at the end. JavaScript can represent the intermediate product of two numbers near 10⁹ times 10⁹ exactly enough to be wrong in the last digits, so reduce inside the loop.`,
            code: {
              lang: 'javascript',
              text:
`function gcd(a, b) {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

function lcm(a, b) {
  return (a / gcd(a, b)) * b; // divide before multiplying
}

// fast exponentiation with a modulus
function power(base, exp, mod) {
  let result = 1;
  base %= mod;
  while (exp > 0) {
    if (exp & 1) result = (result * base) % mod;
    base = (base * base) % mod;
    exp >>= 1;
  }
  return result;
}

power(2, 1000, 1_000_000_007); // 688423210`
            }
          },
          {
            kind: 'Concept',
            title: 'Primes and sieves',
            body:
              `Testing one number is trial division up to <code>√n</code>. When you need every prime below n, build a sieve: mark multiples of each prime starting at its square. The cost is O(n log log n), which is effectively linear for practical n.

Keep the smallest prime factor when you also need factorisation. Dividing by the stored factor repeatedly factors any number below n in O(log n) steps instead of O(√n).`,
            code: {
              lang: 'javascript',
              text:
`function primesBelow(n) {
  const isPrime = new Array(n + 1).fill(true);
  isPrime[0] = isPrime[1] = false;

  for (let p = 2; p * p <= n; p++) {
    if (!isPrime[p]) continue;
    for (let multiple = p * p; multiple <= n; multiple += p) {
      isPrime[multiple] = false;
    }
  }
  return isPrime.reduce((out, flag, i) => (flag ? (out.push(i), out) : out), []);
}

primesBelow(30); // [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Start marking at p², not 2p. Starting at 2p is correct but does redundant work and makes the complexity look worse than it is.'
            }
          },
          {
            kind: 'Concept',
            title: 'Modular inverses and nCr',
            body:
              `Division does not exist under a modulus; multiplication by an inverse does. When the modulus is prime, Fermat gives <code>a⁻¹ = a^(p−2)</code>. That is enough for the combinations questions that appear in interviews.

Precompute factorials and inverse factorials, then answer nCr in O(1). The same table answers permutations and “how many paths” questions with obstacles.`,
            code: {
              lang: 'javascript',
              text:
`const MOD = 1_000_000_007;

function modPow(base, exp) {
  let result = 1n;
  let b = BigInt(base);
  let e = BigInt(exp);
  const m = BigInt(MOD);

  while (e > 0n) {
    if (e & 1n) result = (result * b) % m;
    b = (b * b) % m;
    e >>= 1n;
  }
  return Number(result);
}

function inverse(a) {
  return modPow(a, MOD - 2);
}

function combinations(n, r) {
  let numerator = 1;
  let denominator = 1;
  for (let i = 0; i < r; i++) {
    numerator = (numerator * (n - i)) % MOD;
    denominator = (denominator * (i + 1)) % MOD;
  }
  return (numerator * inverse(denominator)) % MOD;
}

combinations(10, 3); // 120`
            }
          }
        ]
      }
    ]
  },

  {
    id: 'sorting-deep',
    num: '41',
    track: 'DSA',
    title: 'Sorting, Selection & Search Space',
    tier: 'Advanced',
    blurb: 'Linear-time sorts, quickselect, streaming top-k, and binary search on the answer — the part of sorting that interviews actually ask.',
    lessons: [
      {
        id: 'sorting-deep/linear-sorts',
        title: 'Linear sorts and stability',
        summary: 'Why comparison sorting cannot beat n log n, when counting and radix sort can, and why stability decides multi-key sorting.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Comparison sort', 'Ω(n log n)'],
            ['Counting sort', 'O(n + k)'],
            ['Radix sort', 'O(d · (n + k))'],
            ['Heap sort', 'O(n log n), not stable']
          ],
          note: 'A linear sort is not cheating; it uses more information than comparisons. The key range is that information.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The n log n wall and what breaks it',
            body:
              `Any comparison sort needs at least log₂(n!) comparisons, which is Ω(n log n). Merge sort, heap sort and quick sort all sit on that wall.

Counting sort breaks it by never comparing. If the values are small integers, count how many of each and write them out in order: O(n + k). Radix sort repeats a stable counting pass per digit, so the wall is bypassed without comparisons.`,
            viz: {
              type: 'table',
              head: ['Sort', 'Time', 'Space', 'Stable?'],
              rows: [
                ['Merge sort', 'O(n log n)', 'O(n)', 'yes'],
                ['Quick sort', 'O(n log n) average', 'O(log n)', 'no'],
                ['Heap sort', 'O(n log n)', 'O(1)', 'no'],
                ['Counting sort', 'O(n + k)', 'O(k)', 'yes'],
                ['Radix sort', 'O(d(n + k))', 'O(n + k)', 'yes']
              ],
              caption: 'Merge sort is the default when you need stability. Counting sort is the default when keys are small integers.'
            },
            code: {
              lang: 'javascript',
              text:
`function countingSort(nums, maxValue) {
  const counts = new Array(maxValue + 1).fill(0);
  for (const n of nums) counts[n]++;

  const out = [];
  for (let value = 0; value <= maxValue; value++) {
    for (let i = 0; i < counts[value]; i++) out.push(value);
  }
  return out;
}

countingSort([4, 1, 4, 2, 1], 4); // [1, 1, 2, 4, 4]`
            }
          },
          {
            kind: 'Concept',
            title: 'Stability and multi-key sorting',
            body:
              `A stable sort keeps equal elements in their original order. That is what makes “sort by age, then by name” work: sort by age first, then by name with a stable sort, and the age order survives inside each name.

Modern JavaScript guarantees a stable <code>Array.prototype.sort</code>. But the default comparator converts to strings: <code>[10, 9, 1].sort()</code> is <code>[1, 10, 9]</code>. Always pass a numeric comparator when numbers are involved.`,
            code: {
              lang: 'javascript',
              text:
`const people = [
  { name: 'Ada', age: 36 },
  { name: 'Alan', age: 36 },
  { name: 'Grace', age: 28 }
];

// two passes exploit stability
people.sort((a, b) => a.age - b.age);
people.sort((a, b) => a.name.localeCompare(b.name));

// one comparator does the same thing explicitly
people.sort((a, b) => a.name.localeCompare(b.name) || a.age - b.age);`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A comparator must be consistent: never return random values, and never subtract strings. An inconsistent comparator can crash a modern engine or produce a silently unsorted array.'
            }
          },
          {
            kind: 'Concept',
            title: 'Heap sort: the in-place n log n sort',
            body:
              `Heap sort builds a max-heap, then repeatedly swaps the largest element to the end and shrinks the heap. It sorts in place with O(1) extra memory and a guaranteed O(n log n) worst case.

It is not stable, and its cache behaviour is worse than merge sort, which is why libraries rarely use it as the default. But “in place, guaranteed n log n, no extra memory” is a useful sentence in an interview.`,
            code: {
              lang: 'javascript',
              text:
`function heapSort(nums) {
  const n = nums.length;

  function siftDown(size, root) {
    while (true) {
      let largest = root;
      const left = 2 * root + 1;
      const right = 2 * root + 2;

      if (left < size && nums[left] > nums[largest]) largest = left;
      if (right < size && nums[right] > nums[largest]) largest = right;
      if (largest === root) break;

      [nums[root], nums[largest]] = [nums[largest], nums[root]];
      root = largest;
    }
  }

  for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(n, i);
  for (let end = n - 1; end > 0; end--) {
    [nums[0], nums[end]] = [nums[end], nums[0]];
    siftDown(end, 0);
  }
  return nums;
}`
            }
          }
        ]
      },
      {
        id: 'sorting-deep/selection',
        title: 'Quickselect and binary search on the answer',
        summary: 'Find the k-th element without sorting, keep top-k or a running median, and search a monotone predicate when the array is the answer space.',
        minutes: 11,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Quickselect', 'O(n) expected'],
            ['Median of a stream', 'O(log n) per insert'],
            ['Top k', 'O(n log k)'],
            ['Binary search on answer', 'O(log range · cost)']
          ],
          note: '“Find the k-th” is not a sorting problem. Sorting is the answer only when you actually need the whole order.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Quickselect: the k-th without the sort',
            body:
              `Quickselect partitions around a pivot and keeps only the side that contains index k. On average it halves the problem, so it is O(n) instead of O(n log n). The worst case is O(n²) when the pivot is always extreme.

That worst case is the reason production code uses a random pivot, not the first element. The median-of-medians pivot guarantees O(n), but the constant makes it an interview answer rather than a library default.`,
            code: {
              lang: 'javascript',
              text:
`function quickselect(nums, k) { // k is 0-based
  const a = nums.slice();
  let lo = 0;
  let hi = a.length - 1;

  while (true) {
    const pivot = a[lo + Math.floor(Math.random() * (hi - lo + 1))];
    let left = lo;
    let right = hi;
    let i = lo;

    while (i <= right) {
      if (a[i] < pivot) [a[left++], a[i++]] = [a[i], a[left - 1]];
      else if (a[i] > pivot) [a[right--], a[i]] = [a[i], a[right + 1]];
      else i++;
    }

    if (k < left) hi = left - 1;
    else if (k > right) lo = right + 1;
    else return a[k];
  }
}

quickselect([7, 1, 5, 3, 9], 2); // the 3rd smallest: 5`
            }
          },
          {
            kind: 'Concept',
            title: 'Top-k and a running median',
            body:
              `Sorting everything to return the k largest is O(n log n) work for a k-sized answer. Keep a min-heap of size k instead: push each value, and when the heap grows past k, pop the smallest. The heap always holds the k largest, in O(n log k).

For a running median, keep two heaps: a max-heap of the lower half and a min-heap of the upper half. After each insert, rebalance so their sizes differ by at most one; the median is the top of the larger heap, or the average of both tops.`,
            code: {
              lang: 'javascript',
              text:
`// k largest with a min-heap (smallest at the top)
function kLargest(nums, k) {
  const heap = new MinHeap();
  for (const n of nums) {
    heap.push(n);
    if (heap.size > k) heap.pop();
  }
  return heap.toArray(); // the k largest
}

// running median with two heaps
class MedianStream {
  #low = new MaxHeap();
  #high = new MinHeap();

  add(value) {
    this.#low.push(value);
    this.#high.push(this.#low.pop());
    if (this.#high.size > this.#low.size) this.#low.push(this.#high.pop());
  }

  median() {
    if (this.#low.size > this.#high.size) return this.#low.peek();
    return (this.#low.peek() + this.#high.peek()) / 2;
  }
}`
            },
            callout: {
              kind: 'tip',
              label: 'Inversion trick',
              text: 'To keep the k largest, use a min-heap. To keep the k smallest, use a max-heap. The heap throws away the element you do not want.'
            }
          },
          {
            kind: 'Concept',
            title: 'Binary search on the answer',
            body:
              `Sometimes the array is not the search space; the answer is. If a predicate is monotone — false, false, true, true — you can binary search the smallest value where it becomes true.

The template has one job: keep the invariant and return the boundary. Decide whether <code>lo</code> is the first feasible value or <code>hi</code> is the last infeasible one, and make the shrink step agree. Half the bugs in this pattern are an inconsistent <code>mid</code> update.`,
            code: {
              lang: 'javascript',
              text:
`// smallest capacity that ships all packages in maxDays days
function shipWithinDays(weights, maxDays) {
  let lo = Math.max(...weights);              // must fit one item
  let hi = weights.reduce((a, b) => a + b, 0); // one day for everything

  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (daysNeeded(weights, mid) <= maxDays) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

function daysNeeded(weights, capacity) {
  let days = 1;
  let load = 0;
  for (const w of weights) {
    if (load + w > capacity) {
      days++;
      load = 0;
    }
    load += w;
  }
  return days;
}`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Searching the answer only works if the predicate is monotone. If “fits in k days” is true for some k and then false for larger k, the binary search has nothing to find.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'graphs-deep',
    num: '42',
    track: 'DSA',
    title: 'Advanced Graphs',
    tier: 'Advanced',
    blurb: 'Negative edges, all-pairs distance, minimum spanning trees, strongly connected components, A* and max flow — the graph shelf above BFS and Dijkstra.',
    lessons: [
      {
        id: 'graphs-deep/shortest-paths',
        title: 'Shortest paths beyond Dijkstra',
        summary: 'Bellman-Ford for negative edges, Floyd-Warshall for all pairs, and A* when a heuristic can point the search.',
        minutes: 11,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Bellman-Ford', 'O(V · E)'],
            ['Floyd-Warshall', 'O(V³)'],
            ['A*', 'Dijkstra + heuristic'],
            ['Negative cycle', 'shortest path undefined']
          ],
          note: 'Dijkstra is not the general shortest-path algorithm. It is the fast special case for non-negative weights.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Bellman-Ford and negative cycles',
            body:
              `Bellman-Ford relaxes every edge V − 1 times. After k passes, it knows the shortest path that uses at most k edges. After V − 1 passes, those are all the edges a simple shortest path can use.

One more pass is the test: if any edge can still be relaxed, a negative cycle exists and the shortest path is undefined. Run passes that never change anything and you can stop early — that is the everyday optimisation.`,
            code: {
              lang: 'javascript',
              text:
`function bellmanFord(edges, nodeCount, start) {
  const dist = new Array(nodeCount).fill(Infinity);
  dist[start] = 0;

  for (let pass = 0; pass < nodeCount - 1; pass++) {
    let changed = false;
    for (const [u, v, weight] of edges) {
      if (dist[u] === Infinity) continue;
      if (dist[u] + weight < dist[v]) {
        dist[v] = dist[u] + weight;
        changed = true;
      }
    }
    if (!changed) break; // converged early
  }

  for (const [u, v, weight] of edges) {
    if (dist[u] !== Infinity && dist[u] + weight < dist[v]) {
      return { negativeCycle: true };
    }
  }
  return { dist, negativeCycle: false };
}`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Do not run Dijkstra on negative edges and call the answer correct. It finalises a node too early, and the wrong distance can be silently plausible.'
            }
          },
          {
            kind: 'Concept',
            title: 'Floyd-Warshall: all pairs in one table',
            body:
              `Floyd-Warshall builds a table of distances and improves it one intermediate vertex at a time. <code>dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])</code>. Three loops, about ten lines, all-pairs distances.

The order of the loops matters: k must be the outermost loop, because it represents “paths allowed to use vertices up to k”. Swapping k inside breaks the DP and produces distances that are sometimes too small.`,
            code: {
              lang: 'javascript',
              text:
`function floydWarshall(matrix) {
  const n = matrix.length;
  const dist = matrix.map((row) => row.slice());

  for (let k = 0; k < n; k++) {          // intermediates, outermost
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
        }
      }
    }
  }
  return dist;
}`
            },
            viz: {
              type: 'table',
              head: ['Algorithm', 'Answers', 'Cost', 'Negative edges'],
              rows: [
                ['BFS', 'one source, unweighted', 'O(V + E)', 'not applicable'],
                ['Dijkstra', 'one source, weighted', 'O((V+E) log V)', 'no'],
                ['Bellman-Ford', 'one source, weighted', 'O(V·E)', 'yes, detects cycles'],
                ['Floyd-Warshall', 'all pairs', 'O(V³)', 'yes'],
                ['A*', 'one target, weighted', 'depends on heuristic', 'no']
              ],
              caption: 'Choose by the question, the weights and the size of V.'
            }
          },
          {
            kind: 'Concept',
            title: 'A*: Dijkstra with a hint',
            body:
              `A* is Dijkstra with a priority of <code>g + h</code>: the cost so far plus an estimate to the goal. With an admissible heuristic that never overestimates, the first time the goal is popped the path is optimal.

The heuristic must also be consistent for the clean guarantee: <code>h(u) ≤ cost(u, v) + h(v)</code>. Manhattan distance is consistent on a 4-direction grid; straight-line distance is consistent in open space. A heuristic that overestimates turns A* into a fast guess.`,
            code: {
              lang: 'javascript',
              text:
`// grid A* with Manhattan distance
function heuristic([r, c], [gr, gc]) {
  return Math.abs(r - gr) + Math.abs(c - gc);
}

function aStar(grid, start, goal) {
  const open = new PriorityQueue((a, b) => a.f - b.f);
  const best = new Map([[key(start), 0]]);
  open.push({ node: start, g: 0, f: heuristic(start, goal) });

  while (open.size) {
    const { node, g } = open.pop();
    if (!isBetter(g, best.get(key(node)))) continue;
    if (equal(node, goal)) return g;

    for (const [next, cost] of neighbours(grid, node)) {
      const tentative = g + cost;
      if (tentative < (best.get(key(next)) ?? Infinity)) {
        best.set(key(next), tentative);
        open.push({ node: next, g: tentative, f: tentative + heuristic(next, goal) });
      }
    }
  }
  return -1;
}`
            }
          }
        ]
      },
      {
        id: 'graphs-deep/mst-and-scc',
        title: 'Spanning trees and strong components',
        summary: 'Kruskal and Prim, Kosaraju and Tarjan, and what a condensation DAG lets you do afterwards.',
        minutes: 11,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Kruskal', 'O(E log E)'],
            ['Prim', 'O(E log V)'],
            ['Kosaraju / Tarjan', 'O(V + E)'],
            ['Condensation', 'a DAG']
          ],
          note: 'MST minimises total edge cost; shortest paths minimise individual distances. They are different questions.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Minimum spanning trees with Kruskal',
            body:
              `A spanning tree connects every vertex with no cycles. The minimum one has the smallest total edge weight. The cut property says the cheapest edge crossing any cut belongs to some MST; the cycle property says the heaviest edge on any cycle belongs to none.

Kruskal sorts the edges and adds one whenever it connects two different components. Union-find answers that question almost in constant time, which is why the whole algorithm costs O(E log E) — the sort dominates.`,
            code: {
              lang: 'javascript',
              text:
`function kruskal(nodeCount, edges) {
  const dsu = new DSU(nodeCount);
  const sorted = edges.slice().sort((a, b) => a[2] - b[2]);

  const tree = [];
  let total = 0;

  for (const [u, v, weight] of sorted) {
    if (dsu.union(u, v)) {
      tree.push([u, v, weight]);
      total += weight;
      if (tree.length === nodeCount - 1) break;
    }
  }
  return { tree, total };
}`
            },
            viz: {
              type: 'table',
              head: ['', 'Kruskal', 'Prim'],
              rows: [
                ['Strategy', 'sort edges, union', 'grow one tree'],
                ['Structure', 'union-find', 'priority queue'],
                ['Good when', 'edges are given', 'graph is dense'],
                ['Cost', 'O(E log E)', 'O(E log V)']
              ],
              caption: 'Both find the same total weight. Pick by the shape of the input.'
            }
          },
          {
            kind: 'Concept',
            title: 'Strongly connected components',
            body:
              `Two vertices are in the same strongly connected component when each can reach the other. Condense every component into one node and the graph becomes a DAG — that is the condensation, and it turns cyclic reachability into a topological order.

Kosaraju runs DFS once, pushes nodes onto a stack on exit, then runs DFS again on the reversed graph in reverse finish order. Tarjan does it in one pass with a low-link value and a stack. Both are O(V + E); know one well enough to code it.`,
            code: {
              lang: 'javascript',
              text:
`function kosaraju(graph, reverse) {
  const visited = new Set();
  const order = [];

  function dfs(node) {
    visited.add(node);
    for (const next of graph.get(node) || []) {
      if (!visited.has(next)) dfs(next);
    }
    order.push(node);
  }

  for (const node of graph.keys()) {
    if (!visited.has(node)) dfs(node);
  }

  visited.clear();
  let components = 0;

  function assign(node) {
    visited.add(node);
    for (const next of reverse.get(node) || []) {
      if (!visited.has(next)) assign(next);
    }
  }

  for (let i = order.length - 1; i >= 0; i--) {
    if (!visited.has(order[i])) {
      assign(order[i]);
      components++;
    }
  }
  return components;
}`
            }
          },
          {
            kind: 'Concept',
            title: 'Dynamic programming on a DAG',
            body:
              `A DAG has a topological order, and every edge points forward in it. That is all you need for longest path, counting paths, or scheduling with dependencies — process nodes in topological order and relax outward.

Longest path in a general graph is NP-hard, but in a DAG it is linear. If a problem mentions prerequisites, build order, or “courses you can finish”, the hidden structure is almost always a DAG.`,
            code: {
              lang: 'javascript',
              text:
`function longestPath(graph, order) {
  const best = new Map();
  for (const node of order) best.set(node, 0);

  for (const node of order) {
    for (const [next, weight] of graph.get(node) || []) {
      best.set(next, Math.max(best.get(next), best.get(node) + weight));
    }
  }
  return Math.max(...best.values());
}

// counting paths from start to every node
function countPaths(graph, order, start) {
  const ways = new Map([[start, 1]]);
  for (const node of order) {
    for (const next of graph.get(node) || []) {
      ways.set(next, (ways.get(next) || 0) + (ways.get(node) || 0));
    }
  }
  return ways;
}`
            }
          }
        ]
      },
      {
        id: 'graphs-deep/flow-and-matching',
        title: 'Flow, cuts and matching',
        summary: 'Max flow equals min cut, augmenting paths, and bipartite matching — a whole family of “assign things to things” problems.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Edmonds-Karp', 'O(V · E²)'],
            ['Max flow', '= min cut'],
            ['Hopcroft-Karp', 'O(E √V)'],
            ['Bipartite matching', 'augmenting paths']
          ],
          note: 'Max flow is a modelling tool: capacities and cuts describe far more than pipes.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Max flow and the min cut',
            body:
              `Flow moves from a source to a sink under edge capacities, and conservation holds at every other node. The max flow is the largest total that can leave the source. The min cut is the cheapest set of edges whose removal disconnects source from sink.

The max-flow min-cut theorem says those two numbers are equal. That equality is the reason flow solves problems that look nothing like pipes: image segmentation, project selection, and “minimum number of edges to delete”.`,
            viz: {
              type: 'graph',
              width: 460,
              height: 190,
              nodes: [
                { id: 's', label: 'source', x: 55, y: 95, state: 'active' },
                { id: 'a', label: 'a', x: 190, y: 45 },
                { id: 'b', label: 'b', x: 190, y: 145 },
                { id: 't', label: 'sink', x: 360, y: 95, state: 'done' }
              ],
              edges: [['s', 'a'], ['s', 'b'], ['a', 't'], ['b', 't'], ['a', 'b']],
              caption: 'Push flow forward along residual capacity, and cancel it by pushing back along used edges.'
            },
            code: {
              lang: 'javascript',
              text:
`// residual graph: capacity forward, negative capacity backward
function addEdge(residual, from, to, capacity) {
  residual[from][to] += capacity;
  residual[to][from] -= capacity;
}

function bfsPath(residual, source, sink) {
  const parent = new Array(residual.length).fill(-1);
  const queue = [source];
  parent[source] = source;

  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    for (let next = 0; next < residual.length; next++) {
      if (parent[next] === -1 && residual[node][next] > 0) {
        parent[next] = node;
        queue.push(next);
      }
    }
  }
  return parent[sink] === -1 ? null : parent;
}

function maxFlow(residual, source, sink) {
  let flow = 0;
  let parent;

  while ((parent = bfsPath(residual, source, sink))) {
    let bottleneck = Infinity;
    for (let node = sink; node !== source; node = parent[node]) {
      bottleneck = Math.min(bottleneck, residual[parent[node]][node]);
    }
    for (let node = sink; node !== source; node = parent[node]) {
      residual[parent[node]][node] -= bottleneck;
      residual[node][parent[node]] += bottleneck;
    }
    flow += bottleneck;
  }
  return flow;
}`
            },
            callout: {
              kind: 'tip',
              label: 'Modelling',
              text: 'To model a problem as flow, ask what the capacity is, what must be conserved, and what the cut should mean. If those three answers exist, flow probably applies.'
            }
          },
          {
            kind: 'Concept',
            title: 'Bipartite matching',
            body:
              `“Assign each student to one project”, “match each order to a courier”, “pair each applicant with one interviewer” — these are bipartite matching. Add a source connected to the left side, a sink from the right side, and unit capacities, then compute max flow.

Hopcroft-Karp computes the same answer faster by finding many augmenting paths per BFS phase: O(E√V) instead of O(V·E). Hall’s theorem gives the feasibility condition: every subset of the left side must have at least as many neighbours on the right.`,
            code: {
              lang: 'javascript',
              text:
`function augment(left, adj, matchRight, visited) {
  for (const right of adj[left]) {
    if (visited.has(right)) continue;
    visited.add(right);

    if (matchRight[right] === undefined || augment(matchRight[right], adj, matchRight, visited)) {
      matchRight[right] = left;
      return true;
    }
  }
  return false;
}

function maxMatching(leftNodes, adj) {
  const matchRight = {};
  let pairs = 0;

  for (const left of leftNodes) {
    if (augment(left, adj, matchRight, new Set())) pairs++;
  }
  return pairs;
}`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Greedy matching — take the first free pair you see — is not maximum. A local choice can block two later pairs, which is exactly why augmenting paths exist.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'trees-deep',
    num: '43',
    track: 'DSA',
    title: 'Advanced Trees & Range Queries',
    tier: 'Advanced',
    blurb: 'Segment trees, Fenwick trees, sparse tables, binary lifting and balanced trees — the structures behind range queries and ancestors.',
    lessons: [
      {
        id: 'trees-deep/range-structures',
        title: 'Segment trees, Fenwick trees and sparse tables',
        summary: 'Two O(log n) structures for changing data, one O(1) structure for static data, and how to choose between them.',
        minutes: 12,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Segment tree query', 'O(log n)'],
            ['Fenwick query', 'O(log n), tiny constant'],
            ['Sparse table query', 'O(1) after O(n log n) build'],
            ['Range update + range query', 'lazy propagation']
          ],
          note: 'Fenwick is faster to write and smaller. Segment tree handles any associative operation plus lazy updates.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Segment trees: any associative operation',
            body:
              `A segment tree stores an answer for every interval in a binary tree. A query visits O(log n) nodes that cover the range; a point update walks one root-to-leaf path. Sum, minimum, maximum, GCD and matrix product all work, because each combines associatively.

For range updates, store a lazy value at each node and push it down only when a query or update needs the children. That is what makes “add v to every element in a range, then ask for the range sum” O(log n) instead of O(n).`,
            code: {
              lang: 'javascript',
              text:
`class SegmentTree {
  constructor(values, combine, identity) {
    this.combine = combine;
    this.identity = identity;
    this.n = values.length;
    this.tree = new Array(4 * this.n).fill(identity);
    this.#build(values, 1, 0, this.n - 1);
  }

  #build(values, node, lo, hi) {
    if (lo === hi) {
      this.tree[node] = values[lo];
      return;
    }
    const mid = (lo + hi) >> 1;
    this.#build(values, node * 2, lo, mid);
    this.#build(values, node * 2 + 1, mid + 1, hi);
    this.tree[node] = this.combine(this.tree[node * 2], this.tree[node * 2 + 1]);
  }

  query(l, r, node = 1, lo = 0, hi = this.n - 1) {
    if (r < lo || hi < l) return this.identity;
    if (l <= lo && hi <= r) return this.tree[node];
    const mid = (lo + hi) >> 1;
    return this.combine(
      this.query(l, r, node * 2, lo, mid),
      this.query(l, r, node * 2 + 1, mid + 1, hi)
    );
  }

  update(index, value, node = 1, lo = 0, hi = this.n - 1) {
    if (lo === hi) {
      this.tree[node] = value;
      return;
    }
    const mid = (lo + hi) >> 1;
    if (index <= mid) this.update(index, value, node * 2, lo, mid);
    else this.update(index, value, node * 2 + 1, mid + 1, hi);
    this.tree[node] = this.combine(this.tree[node * 2], this.tree[node * 2 + 1]);
  }
}`
            },
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'A segment tree is about twenty lines longer than a Fenwick tree for the same sum query. Reach for Fenwick first; reach for the segment tree when the operation or the lazy update needs it.'
            }
          },
          {
            kind: 'Concept',
            title: 'Fenwick trees: the smallest range structure',
            body:
              `A Fenwick tree stores partial sums in a flat array. Index i is responsible for <code>lowbit(i) = i & -i</code> elements. A prefix query repeatedly subtracts the low bit; a point update repeatedly adds it. Both are O(log n) with a very small constant.

The array is one-based in the formulas, so shift your indices by one. Range sums come from two prefix queries, exactly like a prefix array — but now updates are cheap too.`,
            code: {
              lang: 'javascript',
              text:
`class Fenwick {
  constructor(n) {
    this.n = n;
    this.tree = new Array(n + 1).fill(0);
  }

  add(index, delta) { // 0-based index
    for (let i = index + 1; i <= this.n; i += i & -i) {
      this.tree[i] += delta;
    }
  }

  prefixSum(index) { // sum of [0..index]
    let sum = 0;
    for (let i = index + 1; i > 0; i -= i & -i) {
      sum += this.tree[i];
    }
    return sum;
  }

  rangeSum(l, r) {
    return this.prefixSum(r) - (l > 0 ? this.prefixSum(l - 1) : 0);
  }
}`
            },
            viz: {
              type: 'table',
              head: ['Structure', 'Build', 'Query', 'Update', 'Use when'],
              rows: [
                ['Prefix array', 'O(n)', 'O(1)', 'O(n)', 'data never changes'],
                ['Sparse table', 'O(n log n)', 'O(1)', 'not supported', 'static min or max'],
                ['Fenwick', 'O(n log n)', 'O(log n)', 'O(log n)', 'sums with updates'],
                ['Segment tree', 'O(n)', 'O(log n)', 'O(log n)', 'any associative op, lazy']
              ],
              caption: 'Static data: precompute. Changing data: log n per operation.'
            }
          },
          {
            kind: 'Concept',
            title: 'Sparse tables for static range answers',
            body:
              `When the array never changes, a sparse table answers range minimum, maximum or GCD in O(1). Build <code>table[k][i]</code> as the answer for a block of length <code>2ᵏ</code> starting at i, then cover a query with two overlapping power-of-two blocks.

Two overlapping blocks are still valid for min, max and GCD because those operations are idempotent. Sum is not: overlap would double count, so sparse tables do not answer range sums.`,
            code: {
              lang: 'javascript',
              text:
`function buildSparse(values) {
  const levels = [values.slice()];
  for (let k = 1; (1 << k) <= values.length; k++) {
    const prev = levels[k - 1];
    const current = [];
    for (let i = 0; i + (1 << k) <= values.length; i++) {
      current.push(Math.min(prev[i], prev[i + (1 << (k - 1))]));
    }
    levels.push(current);
  }
  return levels;
}

function rangeMin(levels, l, r) {
  const k = Math.floor(Math.log2(r - l + 1));
  return Math.min(levels[k][l], levels[k][r - (1 << k) + 1]);
}`
            }
          }
        ]
      },
      {
        id: 'trees-deep/ancestors-and-balance',
        title: 'Lowest common ancestors and balanced trees',
        summary: 'Jump pointers for LCA, then the rotation idea behind AVL, red-black and B-trees.',
        minutes: 11,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Binary lifting LCA', 'O(log n)'],
            ['Depth-first LCA', 'O(n) worst case'],
            ['AVL height', '≈ 1.44 log n'],
            ['B-tree fanout', 'hundreds of keys']
          ],
          note: 'Balanced trees are a height guarantee, not a sorting algorithm. The height is what bounds every operation.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'LCA with binary lifting',
            body:
              `Store <code>up[k][node]</code>: the 2ᵏ-th ancestor. Level 0 is the parent. Build each level from the previous one: <code>up[k][node] = up[k−1][up[k−1][node]]</code>. Memory is O(n log n), which is fine for n up to about 10⁵.

To find the LCA, lift the deeper node to the same depth, then lift both together from the largest jump down. When they finally differ, the parent of that pair is the answer.`,
            code: {
              lang: 'javascript',
              text:
`function buildUp(parent, root) {
  const levels = Math.ceil(Math.log2(parent.length)) + 1;
  const up = Array.from({ length: levels }, () => new Array(parent.length));

  for (let node = 0; node < parent.length; node++) {
    up[0][node] = node === root ? root : parent[node];
  }

  for (let k = 1; k < levels; k++) {
    for (let node = 0; node < parent.length; node++) {
      up[k][node] = up[k - 1][up[k - 1][node]];
    }
  }
  return up;
}

function lca(a, b, depth, up) {
  if (depth[a] < depth[b]) [a, b] = [b, a];

  let diff = depth[a] - depth[b];
  for (let k = 0; diff; k++, diff >>= 1) {
    if (diff & 1) a = up[k][a];
  }

  if (a === b) return a;

  for (let k = up.length - 1; k >= 0; k--) {
    if (up[k][a] !== up[k][b]) {
      a = up[k][a];
      b = up[k][b];
    }
  }
  return up[0][a];
}`
            }
          },
          {
            kind: 'Concept',
            title: 'Why balanced trees exist',
            body:
              `A binary search tree is fast only while it is shallow. Insert sorted values into a plain BST and it becomes a linked list: search is O(n), not O(log n). A balanced tree re-arranges itself after each change so the height stays Θ(log n).

AVL trees rotate on every imbalance of more than one and stay very close to perfectly balanced. Red-black trees allow a little more imbalance for fewer rotations, which is why standard libraries prefer them. B-trees widen each node to hundreds of keys, so the height is tiny and one disk read covers a node — that is why databases use them.`,
            viz: {
              type: 'graph',
              width: 460,
              height: 210,
              nodes: [
                { id: 'root', label: '30', x: 230, y: 36, state: 'active' },
                { id: 'left', label: '15', x: 120, y: 110 },
                { id: 'right', label: '50', x: 340, y: 110 },
                { id: 'll', label: '10', x: 60, y: 184 },
                { id: 'lr', label: '20', x: 180, y: 184 },
                { id: 'rl', label: '40', x: 290, y: 184 },
                { id: 'rr', label: '60', x: 400, y: 184 }
              ],
              edges: [['root', 'left'], ['root', 'right'], ['left', 'll'], ['left', 'lr'], ['right', 'rl'], ['right', 'rr']],
              caption: 'Balanced: every root-to-leaf path has the same length, so lookup is bounded by the height.'
            },
            callout: {
              kind: 'tip',
              label: 'Interview answer',
              text: '“A hash map is O(1) average but has no order. A balanced tree is O(log n) and supports range queries and sorted iteration.” That sentence covers most of the comparison questions.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'dp-deep',
    num: '44',
    track: 'DSA',
    title: 'DP Patterns',
    tier: 'Advanced',
    blurb: 'How to design a state instead of memorising recurrences: LIS, string DP, interval, bitmask and tree DP, and when space can collapse.',
    lessons: [
      {
        id: 'dp-deep/designing-states',
        title: 'Designing a DP state',
        summary: 'Define the state as the answer to one subproblem, then derive the transition, the base case and the iteration order.',
        minutes: 11,
        ref: {
          title: 'Key facts',
          complexity: [
            ['State', 'the answer to one subproblem'],
            ['Dimensions', 'one per thing that matters'],
            ['Order', 'dependency order, not array order'],
            ['Space', 'collapse the dimension you no longer need']
          ],
          note: 'Most failed DP answers are a missing state dimension, not a wrong loop.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The four questions of every DP',
            body:
              `Write the state as a sentence: “<code>dp[i][j]</code> is the length of the longest common subsequence of the first i characters of A and the first j of B.” If the sentence is complete, the transition usually writes itself.

Then answer four questions: what are the dimensions, what does the last decision look like, what is the base case, and which cell is the final answer. The iteration order must respect dependencies; when it does not, memoisation is the safer first version.`,
            viz: {
              type: 'flow',
              nodes: [
                { id: 'a', label: 'state: what does dp[i] mean?', kind: 'start' },
                { id: 'b', label: 'last decision: take it or skip it?' },
                { id: 'c', label: 'transition: which cells does it read?', kind: 'decision' },
                { id: 'd', label: 'base case and iteration order' },
                { id: 'e', label: 'answer: which cell?', kind: 'end' }
              ],
              caption: 'Four questions. If you cannot answer the first one in one sentence, you are not ready to code.'
            }
          },
          {
            kind: 'Concept',
            title: 'LIS: one problem, three speeds',
            body:
              `Longest increasing subsequence: for each index, the best subsequence ending there is one plus the best earlier index with a smaller value. That is O(n²), and it is the version to write first.

The O(n log n) version keeps the smallest possible tail for every length. For each value, binary search the first tail that is greater than or equal to it and replace that tail. The length of the array is the answer, but the array itself is not a valid subsequence — a detail interviewers like to probe.`,
            code: {
              lang: 'javascript',
              text:
`// O(n^2): clear, and the one to say out loud
function lisSlow(nums) {
  const dp = new Array(nums.length).fill(1);
  for (let i = 0; i < nums.length; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
    }
  }
  return Math.max(...dp);
}

// O(n log n): keep the smallest tail for each length
function lisFast(nums) {
  const tails = [];
  for (const n of nums) {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < n) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = n;
  }
  return tails.length;
}`
            }
          },
          {
            kind: 'Concept',
            title: 'Edit distance and collapsing space',
            body:
              `Edit distance compares two strings with three operations: insert, delete, replace. The state is the distance between prefixes. A mismatch costs one plus the best of the three neighbours; a match copies the diagonal.

Most 2-D DPs read only the previous row, so keep two rows instead of the whole table. For 0/1 knapsack the opposite is true: the 1-D version must iterate capacity downwards, or an item is counted more than once.`,
            code: {
              lang: 'javascript',
              text:
`function editDistance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);

  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(
        previous[j] + 1,     // delete
        current[j - 1] + 1,  // insert
        previous[j - 1] + cost // replace or match
      );
    }
    previous = current;
  }
  return previous[b.length];
}

// 0/1 knapsack: capacity must run backwards
function knapsack(weights, values, capacity) {
  const best = new Array(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    for (let c = capacity; c >= weights[i]; c--) {
      best[c] = Math.max(best[c], best[c - weights[i]] + values[i]);
    }
  }
  return best[capacity];
}`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Iterating 0/1 knapsack forwards lets the same item be taken twice. The direction of the loop is the whole difference between 0/1 and unbounded knapsack.'
            }
          }
        ]
      },
      {
        id: 'dp-deep/interval-bitmask-tree',
        title: 'Interval, bitmask and tree DP',
        summary: 'Three shapes that cover the advanced half of DP: splitting a range, choosing a subset, and combining children in a tree.',
        minutes: 12,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Interval DP', 'O(n³)'],
            ['Bitmask DP', 'O(2ⁿ · n²)'],
            ['Tree DP', 'O(n) per pass'],
            ['Rerooting', 'O(n) for all roots']
          ],
          note: 'The shape of the state tells you the loop order: by length, by mask, or by post-order.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Interval DP: split at a boundary',
            body:
              `Interval DP answers questions about a contiguous range: matrix chain multiplication, burst balloons, palindrome partitioning. The state is <code>dp[l][r]</code>, the answer for that range, and the transition tries every split point k inside it.

Iterate by increasing length. A transition that reads shorter intervals must find them already computed, and length is the only order that guarantees that.`,
            code: {
              lang: 'javascript',
              text:
`// matrix chain: minimum multiplications for matrices[i..j]
function matrixChain(dims) {
  const n = dims.length - 1;
  const dp = Array.from({ length: n }, () => new Array(n).fill(0));

  for (let length = 2; length <= n; length++) {
    for (let l = 0; l + length - 1 < n; l++) {
      const r = l + length - 1;
      dp[l][r] = Infinity;

      for (let split = l; split < r; split++) {
        const cost = dp[l][split] + dp[split + 1][r]
          + dims[l] * dims[split + 1] * dims[r + 1];
        dp[l][r] = Math.min(dp[l][r], cost);
      }
    }
  }
  return dp[0][n - 1];
}`
            }
          },
          {
            kind: 'Concept',
            title: 'Bitmask DP: the state is the set',
            body:
              `When the order matters but every item must be used exactly once, the state is the set already used. A mask from 0 to <code>2ⁿ − 1</code> represents that set, and n must be small — 20 or less.

Travelling salesman is the canonical example: <code>dp[mask][last]</code> is the cheapest way to visit exactly <code>mask</code> and finish at <code>last</code>. The transition adds one unvisited city. Complexity is O(2ⁿ · n²), which is why this pattern appears only when the constraint is tiny.`,
            code: {
              lang: 'javascript',
              text:
`function tsp(dist) {
  const n = dist.length;
  const full = (1 << n) - 1;
  const dp = Array.from({ length: 1 << n }, () => new Array(n).fill(Infinity));
  dp[1][0] = 0; // start at city 0

  for (let mask = 1; mask <= full; mask++) {
    for (let last = 0; last < n; last++) {
      if (!(mask & (1 << last)) || dp[mask][last] === Infinity) continue;

      for (let next = 0; next < n; next++) {
        if (mask & (1 << next)) continue;
        const nextMask = mask | (1 << next);
        dp[nextMask][next] = Math.min(
          dp[nextMask][next],
          dp[mask][last] + dist[last][next]
        );
      }
    }
  }

  let best = Infinity;
  for (let last = 1; last < n; last++) {
    best = Math.min(best, dp[full][last] + dist[last][0]);
  }
  return best;
}`
            },
            callout: {
              kind: 'tip',
              label: 'Constraint reading',
              text: '“n ≤ 18” in a problem statement is the author telling you the intended solution is exponential in n, almost always bitmask DP.'
            }
          },
          {
            kind: 'Concept',
            title: 'Tree DP and rerooting',
            body:
              `On a rooted tree, a post-order pass computes a value for each subtree from its children: subtree size, height, sum, or the best downward path. That is the whole of tree DP.

Rerooting answers “what is the answer for every possible root?” A second pre-order pass reuses the parent’s answer and removes the child’s contribution, so all n answers cost O(n) rather than O(n²). Tree diameter and “minimum height trees” are the standard questions.`,
            code: {
              lang: 'javascript',
              text:
`function treeDp(graph, root) {
  const order = [];
  const parent = new Map([[root, null]]);
  const stack = [root];

  while (stack.length) {
    const node = stack.pop();
    order.push(node);
    for (const next of graph.get(node) || []) {
      if (!parent.has(next)) {
        parent.set(next, node);
        stack.push(next);
      }
    }
  }

  const depth = new Map();
  const height = new Map();

  for (let i = order.length - 1; i >= 0; i--) {
    const node = order[i];
    let best = 0;
    for (const next of graph.get(node) || []) {
      if (parent.get(next) === node) best = Math.max(best, height.get(next) + 1);
    }
    height.set(node, best);
  }

  let diameter = 0;
  for (const node of order) {
    let first = 0;
    let second = 0;
    for (const next of graph.get(node) || []) {
      if (parent.get(next) !== node) continue;
      const h = height.get(next) + 1;
      if (h > first) { second = first; first = h; }
      else if (h > second) second = h;
    }
    diameter = Math.max(diameter, first + second);
  }
  return { height, diameter };
}`
            }
          }
        ]
      }
    ]
  },

  {
    id: 'grids-deep',
    num: '45',
    track: 'DSA',
    title: 'Grids & Matrix Patterns',
    tier: 'Intermediate',
    blurb: 'A grid is a graph with no edges written down: BFS, flood fill, in-place rotation, spiral order and binary search on a sorted matrix.',
    lessons: [
      {
        id: 'grids/matrix-patterns',
        title: 'Grids, in place',
        summary: 'Directions, visited sets and BFS distance; transpose-and-reverse rotation; spiral order; staircase search in a sorted matrix.',
        minutes: 11,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Grid BFS / DFS', 'O(rows · cols)'],
            ['Rotate 90°', 'O(rows · cols), O(1) space'],
            ['Spiral order', 'O(rows · cols)'],
            ['Staircase search', 'O(rows + cols)']
          ],
          note: 'A sorted matrix is searched from a corner, not from the middle. The corner is the only place with one smaller and one larger neighbour.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'A grid is a graph with four edges per cell',
            body:
              `Every cell is a node, and its four neighbours are the edges. BFS from the start gives shortest distance in steps; DFS or a flood fill gives connected regions. The visited set is what prevents an infinite loop.

Write the four directions as an array and loop over it. That removes the duplicated boundary checks that usually contain the bug. A diagonal move is a fifth direction, and the distance changes: diagonal steps move a knight’s-move pattern, not a square.`,
            code: {
              lang: 'javascript',
              text:
`const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function shortestGridDistance(grid, start, goal) {
  const rows = grid.length;
  const cols = grid[0].length;
  const distance = Array.from({ length: rows }, () => new Array(cols).fill(-1));

  const queue = [start];
  distance[start[0]][start[1]] = 0;

  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head];
    if (r === goal[0] && c === goal[1]) return distance[r][c];

    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
      if (grid[nr][nc] === 1 || distance[nr][nc] !== -1) continue;

      distance[nr][nc] = distance[r][c] + 1;
      queue.push([nr, nc]);
    }
  }
  return -1;
}`
            }
          },
          {
            kind: 'Concept',
            title: 'Rotate and traverse in place',
            body:
              `To rotate a square matrix 90° clockwise, transpose it and reverse each row. Both operations touch each cell once and need no second matrix — that is the answer interviewers want when they say O(1) space.

Spiral order needs four boundaries and a direction that turns at each boundary. Shrink the boundary after each side and stop when they cross; that stop condition is the part most solutions get wrong.`,
            code: {
              lang: 'javascript',
              text:
`function rotate(matrix) {
  const n = matrix.length;

  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) {
      [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
    }
  }

  for (const row of matrix) row.reverse();
  return matrix;
}

function spiralOrder(matrix) {
  const out = [];
  let top = 0;
  let bottom = matrix.length - 1;
  let left = 0;
  let right = matrix[0].length - 1;

  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) out.push(matrix[bottom][c]);
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) out.push(matrix[r][left]);
      left++;
    }
  }
  return out;
}`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'In spiral order, the second half needs the boundary checks again. Without them a single row or single column is printed twice.'
            }
          },
          {
            kind: 'Concept',
            title: 'Searching a sorted matrix, row by row',
            body:
              `A matrix sorted along rows and columns is searched from the top-right corner. That cell is the largest in its row and the smallest in its column, so each comparison removes a row or a column. The cost is O(rows + cols), not O(rows · cols).

If the matrix is globally sorted with the first value of each row greater than the last of the previous row, flatten the indices and binary search once in O(log(rows · cols)). Read the problem statement to know which of the two you have.`,
            code: {
              lang: 'javascript',
              text:
`function searchSortedMatrix(matrix, target) {
  let row = 0;
  let col = matrix[0].length - 1;

  while (row < matrix.length && col >= 0) {
    if (matrix[row][col] === target) return [row, col];
    if (matrix[row][col] > target) col--;
    else row++;
  }
  return [-1, -1];
}`
            }
          }
        ]
      }
    ]
  }
);
