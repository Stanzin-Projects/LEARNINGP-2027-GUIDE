/* System Design track — request lifecycle, scaling, data, reliability and case studies. */
window.COURSE = window.COURSE || { modules: [] };

COURSE.modules.push(
  {
    id: 'sd-foundations',
    num: '27',
    track: 'System Design',
    title: 'System Design Foundations',
    tier: 'Beginner',
    blurb: 'Follow one request hop by hop, then learn the two questions behind every design: how does it scale, and what breaks first?',
    lessons: [
      {
        id: 'sd-foundations/request-lifecycle',
        title: 'The life of a request',
        summary: 'DNS, TCP, TLS, load balancer, application, cache and database — where the milliseconds actually go.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['DNS cache hit', '≈ 0 ms'],
            ['Same-region RTT', '0.5–2 ms'],
            ['Cross-continent RTT', '80–200 ms'],
            ['TLS 1.3 handshake', '1 RTT']
          ],
          note: 'Most page latency is round trips, not CPU. Count the round trips before optimising the code.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Hit Enter',
            body:
              `You type a URL and press Enter. Before a single byte of HTML arrives, the browser has to find the server, open a connection, negotiate encryption and send a request. Each of those is a conversation, and every conversation costs at least one round trip.

The full path is usually: DNS resolver → TCP connection → TLS handshake → load balancer → application server → cache → database → back through the same chain.`,
            viz: {
              type: 'graph',
              width: 460,
              height: 190,
              nodes: [
                { id: 'browser', label: 'browser', x: 55, y: 95, state: 'active' },
                { id: 'dns', label: 'DNS', x: 150, y: 35 },
                { id: 'lb', label: 'load balancer', x: 250, y: 95 },
                { id: 'app', label: 'app', x: 350, y: 95 },
                { id: 'db', label: 'database', x: 440, y: 155 }
              ],
              edges: [
                ['browser', 'dns'],
                ['browser', 'lb'],
                ['lb', 'app'],
                ['app', 'db']
              ],
              caption: 'Every arrow is a network hop, and most hops cost at least one round trip.'
            }
          },
          {
            kind: 'Concept',
            title: 'The four stages before the request',
            body:
              `DNS turns a name into an IP address. The browser then opens a TCP connection: one round trip for the handshake. TLS adds another round trip in TLS 1.2, but TLS 1.3 can do it in one.

Only then does the HTTP request go out. A load balancer picks a backend, the application checks a cache, and on a miss it queries the database. Each stage can be fast on its own and slow in aggregate.`,
            viz: {
              type: 'table',
              head: ['Stage', 'Typical cost', 'What it buys'],
              rows: [
                ['DNS lookup', '0–100 ms', 'name → IP'],
                ['TCP handshake', '1 RTT', 'a reliable byte stream'],
                ['TLS handshake', '1 RTT (TLS 1.3)', 'encryption + identity'],
                ['HTTP request', '1 RTT + server time', 'the actual work'],
                ['Cache hit', 'sub-ms', 'skip the database'],
                ['Database query', '1–50 ms', 'durable data']
              ],
              caption: 'Add the round trips before you add the server time.'
            }
          },
          {
            kind: 'Concept',
            title: 'Reads, writes and cache hits',
            body:
              `A read path usually wants to be fast and repeatable: check the CDN, then the application cache, then the database. A write path must be correct: validate, write durably, then invalidate or update caches.

The asymmetry matters. Reads usually outnumber writes by orders of magnitude, so caching and replicas pay off. Writes are where consistency, locking and idempotency live.`,
            code: {
              lang: 'javascript',
              text:
`async function getProduct(id) {
  const cached = await cache.get("product:" + id);
  if (cached) return cached;

  const product = await db.products.findById(id);
  await cache.set("product:" + id, product, { ttl: 60 });
  return product;
}`
            },
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'The cache is an optimisation, not the source of truth. If it disappears, the request must still be correct.'
            }
          },
          {
            kind: 'Concept',
            title: 'A latency budget',
            body:
              `Pick a target, then spend it deliberately. A 300 ms page budget might allow 50 ms DNS, 50 ms connection and TLS, 100 ms server time and 100 ms download. If one stage exceeds its share, you know where to look.

Measure percentiles, not averages. A p50 of 40 ms with a p99 of 2 seconds means one in a hundred users is having a bad time — and those are often your best customers.`,
            viz: {
              type: 'bars',
              items: [
                { label: 'DNS', value: 50 },
                { label: 'Connect', value: 50 },
                { label: 'Server', value: 100, state: 'active' },
                { label: 'Download', value: 100 }
              ],
              caption: 'A 300 ms budget, allocated before optimisation begins.'
            },
            callout: {
              kind: 'tip',
              label: 'Interview habit',
              text: 'Say the budget out loud: “300 ms end to end, so about 100 ms for the server.” It turns a vague goal into a design constraint.'
            }
          }
        ]
      },
      {
        id: 'sd-foundations/scaling',
        title: 'Scaling and availability',
        summary: 'Vertical versus horizontal, stateless services, bottleneck analysis and the arithmetic of nines.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Vertical scale', 'bigger machine'],
            ['Horizontal scale', 'more machines'],
            ['Stateless app', 'any instance'],
            ['99.9% uptime', '≈ 43 min/month down']
          ],
          note: 'Horizontal scaling only works when any instance can serve any request.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Two directions to grow',
            body:
              `Vertical scaling means a bigger machine: more CPU, more RAM, faster disks. It is simple and buys time, but it has a ceiling and a single point of failure.

Horizontal scaling means more machines behind a load balancer. It is nearly unlimited and survives instance loss, but it forces you to remove local state: sessions, uploaded files, in-memory caches and scheduled jobs must move somewhere shared.`,
            viz: {
              type: 'table',
              head: ['', 'Vertical', 'Horizontal'],
              rows: [
                ['Change', 'bigger box', 'more boxes'],
                ['Ceiling', 'hardware limit', 'practically none'],
                ['Failure', 'one big SPOF', 'survives node loss'],
                ['Complexity', 'low', 'routing + shared state'],
                ['Cost', 'super-linear', 'linear-ish']
              ],
              caption: 'Scale up first when you are small. Scale out when you need resilience.'
            }
          },
          {
            kind: 'Concept',
            title: 'Find the bottleneck',
            body:
              `A system scales until one resource saturates. CPU, memory, disk IOPS, network bandwidth, database connections or a single writer can each be the ceiling. Adding app servers does nothing if the database is already the limit.

Queueing theory has a blunt message: as utilisation approaches 100%, waiting time explodes. Keep headroom — running a fleet at 90% average means the p99 is already painful.`,
            code: {
              lang: 'javascript',
              text:
`// Little's Law: concurrency = arrival rate × time in system
const qps = 2000;
const latencySeconds = 0.05;
const inFlight = qps * latencySeconds; // 100 concurrent requests

// If each instance handles 20 concurrent requests:
const instances = Math.ceil(inFlight / 20); // 5 instances`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'More retries under load make things worse. Retries are work, and a saturated service turns them into a retry storm.'
            }
          },
          {
            kind: 'Concept',
            title: 'Availability is arithmetic',
            body:
              `Each dependency multiplies your chance of failure. If two services are each 99.9% available in series, the combined path is about 99.8%. Add five and it drops further.

Redundancy helps, but only if failover actually works. A standby database that has never been promoted is a hope, not a plan. Test the failure path on purpose.`,
            viz: {
              type: 'table',
              head: ['Availability', 'Downtime per month', 'Common name'],
              rows: [
                ['99%', '≈ 7.2 hours', 'two nines'],
                ['99.9%', '≈ 43 minutes', 'three nines'],
                ['99.99%', '≈ 4.3 minutes', 'four nines'],
                ['99.999%', '≈ 26 seconds', 'five nines']
              ],
              caption: 'Every extra nine costs disproportionately more engineering.'
            }
          },
          {
            kind: 'Concept',
            title: 'Back-of-envelope capacity',
            body:
              `Estimate before you build. Start with daily active users, actions per user per day, and peak-to-average ratio. Convert to requests per second, then to storage per year.

Example: 1 million DAU, 20 reads and 2 writes each per day. That is 20 million reads/day ≈ 230 reads/s average, and perhaps 5× at peak ≈ 1,150 reads/s. At 1 KB per write, 2 million writes/day is about 730 GB per year before replication.`,
            code: {
              lang: 'javascript',
              text:
`const dau = 1_000_000;
const readsPerUser = 20;
const writesPerUser = 2;
const peakFactor = 5;

const avgReadQps = (dau * readsPerUser) / 86_400;
const peakReadQps = Math.round(avgReadQps * peakFactor);
const writesPerYear = dau * writesPerUser * 365;
const storageGb = (writesPerYear * 1024) / 1e9; // 1 KB rows

console.log({ avgReadQps, peakReadQps, storageGb });`
            },
            callout: {
              kind: 'tip',
              label: 'Say your assumptions',
              text: 'The exact number matters less than the model. State “1M DAU, 20 reads each, 5× peak” and the design follows.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'sd-scaling',
    num: '28',
    track: 'System Design',
    title: 'Load Balancing & Caching',
    tier: 'Intermediate',
    blurb: 'Spread traffic across instances, then avoid doing the same work twice. The two cheapest scaling wins in distributed systems.',
    lessons: [
      {
        id: 'sd-scaling/load-balancing',
        title: 'Load balancing',
        summary: 'L4 versus L7, healthy backends, consistent hashing, and the failure modes that appear after the first hundred instances.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['L4 routing', 'per connection'],
            ['L7 routing', 'per request'],
            ['Health check', 'every few seconds'],
            ['Consistent hashing', 'few keys move']
          ],
          note: 'A load balancer is also a failure domain. Run it redundantly.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'One address, many servers',
            body:
              `Clients should not know how many application servers exist. A load balancer owns a stable address and forwards each connection or request to a healthy backend.

Layer 4 balancers route TCP/UDP by IP and port. They are fast and protocol-agnostic. Layer 7 balancers understand HTTP: they can route by path, header or cookie, terminate TLS and rewrite requests.`,
            viz: {
              type: 'graph',
              width: 460,
              height: 190,
              nodes: [
                { id: 'client', label: 'client', x: 55, y: 95, state: 'active' },
                { id: 'lb', label: 'load balancer', x: 210, y: 95 },
                { id: 'a', label: 'app 1', x: 370, y: 40 },
                { id: 'b', label: 'app 2', x: 370, y: 95 },
                { id: 'c', label: 'app 3', x: 370, y: 150, state: 'done' }
              ],
              edges: [
                ['client', 'lb'],
                ['lb', 'a'],
                ['lb', 'b'],
                ['lb', 'c']
              ],
              caption: 'The third backend is unhealthy, so traffic skips it.'
            }
          },
          {
            kind: 'Concept',
            title: 'Choosing a backend',
            body:
              `Round robin is simple and works when requests are uniform. Least connections handles long-lived or uneven requests better. Weighted routing sends more traffic to bigger machines.

Consistent hashing matters when backends cache data. Hashing a key onto a ring means adding a node only moves its share of keys, instead of reshuffling everything.`,
            viz: {
              type: 'table',
              head: ['Algorithm', 'Good for', 'Weakness'],
              rows: [
                ['Round robin', 'uniform requests', 'ignores load'],
                ['Least connections', 'long requests', 'needs connection tracking'],
                ['Weighted', 'mixed hardware', 'manual tuning'],
                ['IP hash', 'session affinity', 'uneven clients'],
                ['Consistent hash', 'cache locality', 'hot keys still hot']
              ],
              caption: 'Pick the algorithm after you know the request shape.'
            }
          },
          {
            kind: 'Concept',
            title: 'Health, draining and sessions',
            body:
              `Health checks should test the ability to serve, not just that the process is alive. A shallow ping can pass while the database connection pool is exhausted.

On deploy, stop sending new requests before killing an instance and let in-flight work finish. If sessions live in instance memory, you need sticky sessions — or, better, move sessions to a shared store so any instance can serve any user.`,
            code: {
              lang: 'javascript',
              text:
`// Express-style health endpoint
app.get("/healthz", async (req, res) => {
  const dbOk = await db.ping().then(() => true, () => false);
  const cacheOk = await cache.ping().then(() => true, () => false);

  if (!dbOk || !cacheOk) {
    return res.status(503).json({ ok: false, dbOk, cacheOk });
  }
  res.json({ ok: true, uptime: process.uptime() });
});`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A health check that hits the database on every probe can become its own load spike. Cache the result briefly.'
            }
          },
          {
            kind: 'Concept',
            title: 'Failure modes at scale',
            body:
              `Load balancers concentrate risk: if the balancer is down, every backend is unreachable. Run at least two, with a floating IP or DNS failover.

Watch for hot keys, uneven connection reuse and retry amplification. A client timeout shorter than the server’s p99 turns slow responses into duplicate work. Set timeouts from the outside in, and leave budget for retries.`,
            callout: {
              kind: 'tip',
              label: 'Rule',
              text: 'Timeouts should decrease as you go deeper: client 2s, gateway 1.5s, service 1s, database 800ms.'
            }
          }
        ]
      },
      {
        id: 'sd-scaling/caching',
        title: 'Caching and invalidation',
        summary: 'Cache layers, write strategies, TTLs, stampedes and the only two hard problems in computer science.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Cache hit', 'sub-ms'],
            ['Cache miss', 'database cost'],
            ['TTL', 'staleness bound'],
            ['Invalidation', 'the hard part']
          ],
          note: 'A cache trades freshness for speed. Name the maximum acceptable staleness before choosing a strategy.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'There are caches everywhere',
            body:
              `The browser caches responses. A CDN caches static assets at the edge. The application caches computed values in Redis or memory. The database caches pages and index blocks. Even the CPU caches memory lines.

Each layer has a different lifetime and a different owner. A good design decides what belongs at each layer instead of putting everything in one cache.`,
            viz: {
              type: 'table',
              head: ['Layer', 'Typical TTL', 'Best for'],
              rows: [
                ['Browser', 'minutes–days', 'static assets, APIs'],
                ['CDN', 'minutes–hours', 'images, JS, public pages'],
                ['App cache', 'seconds–minutes', 'hot records, computed views'],
                ['DB buffer pool', 'managed', 'index and page reads'],
                ['CPU cache', 'nanoseconds', 'hot memory']
              ],
              caption: 'The closer the cache, the faster and the harder to invalidate.'
            }
          },
          {
            kind: 'Concept',
            title: 'Cache-aside is the default',
            body:
              `On read: check the cache, return on hit, otherwise load from the database and populate the cache. On write: update the database, then delete the cached key.

Write-through updates the cache with every write. Write-behind buffers writes and flushes later, which is fast but risks data loss. Read-through puts the loading logic inside the cache layer.`,
            code: {
              lang: 'javascript',
              text:
`async function updateProduct(id, patch) {
  const updated = await db.products.update(id, patch);
  await cache.del("product:" + id); // invalidate, do not overwrite
  return updated;
}

// read path
async function readProduct(id) {
  const key = "product:" + id;
  const hit = await cache.get(key);
  if (hit) return hit;

  const row = await db.products.findById(id);
  if (row) await cache.set(key, row, { ttl: 300 });
  return row;
}`
            }
          },
          {
            kind: 'Concept',
            title: 'Invalidation, TTL and stampedes',
            body:
              `Delete the cache on write rather than trying to update every derived view. Set a TTL as a safety net so a missed invalidation heals itself.

When a popular key expires, many requests miss at once and hammer the database — a cache stampede. Fix it with a short lock (single-flight), probabilistic early refresh, or jittered TTLs so keys do not all expire together.`,
            code: {
              lang: 'javascript',
              text:
`// single-flight: only one loader per key
const inFlight = new Map();

async function loadOnce(key, loader) {
  if (inFlight.has(key)) return inFlight.get(key);

  const promise = loader()
    .finally(() => inFlight.delete(key));

  inFlight.set(key, promise);
  return promise;
}

// jittered TTL spreads expirations
const ttl = 300 + Math.floor(Math.random() * 60);`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Updating the cache before the database commits can publish a value that never existed. Invalidate after the write, or use a versioned key.'
            }
          },
          {
            kind: 'Concept',
            title: 'What not to cache',
            body:
              `Do not cache per-user secrets in a shared key space, and do not cache something you cannot invalidate. Avoid caching data with strict read-after-write requirements unless you version it.

Measure the hit ratio. A cache that serves 20% of reads adds complexity for little gain; one that serves 95% is doing real work. Track hit rate, evictions and origin latency together.`,
            viz: {
              type: 'bars',
              items: [
                { label: '20% hit', value: 20 },
                { label: '50% hit', value: 50 },
                { label: '80% hit', value: 80, state: 'active' },
                { label: '95% hit', value: 95, state: 'active' }
              ],
              caption: 'At 95% hit rate, only one in twenty reads reaches the database.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'sd-data',
    num: '29',
    track: 'System Design',
    title: 'Data & Storage',
    tier: 'Intermediate',
    blurb: 'Pick a database by access pattern, index it honestly, then replicate, shard and reason about consistency.',
    lessons: [
      {
        id: 'sd-data/databases',
        title: 'Databases, indexes and sharding',
        summary: 'SQL versus NoSQL, how indexes earn their write cost, replication lag, and the shard key that decides everything.',
        minutes: 11,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Index lookup', 'O(log n)'],
            ['Index write cost', 'extra per write'],
            ['Read replica', 'lag behind'],
            ['Shard key', 'hard to change']
          ],
          note: 'Choose the access pattern first. The database follows from the queries, not the other way around.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Match the store to the access pattern',
            body:
              `Relational databases give you joins, transactions and a mature query planner. Document stores fit flexible, nested records read as a unit. Key-value stores are simple and extremely fast. Wide-column stores handle huge write volumes. Graph databases follow relationships.

Most systems start relational. Reach for a specialised store when a concrete query or scale limit demands it, not because it sounds modern.`,
            viz: {
              type: 'table',
              head: ['Store', 'Best at', 'Cost'],
              rows: [
                ['Relational', 'joins, transactions', 'harder to shard'],
                ['Document', 'nested records', 'weak joins'],
                ['Key-value', 'lookups by key', 'no queries'],
                ['Wide-column', 'write-heavy time series', 'rigid model'],
                ['Graph', 'deep relationships', 'specialised ops']
              ],
              caption: 'Every store is a set of trade-offs, not a ranking.'
            }
          },
          {
            kind: 'Concept',
            title: 'Indexes are a deal',
            body:
              `An index is a sorted structure that turns a scan into a lookup. The cost is extra storage and extra work on every insert, update and delete. Index the columns your queries filter and sort by, then stop.

Composite indexes follow the leftmost-prefix rule: an index on <code>(user_id, created_at)</code> helps queries filtering by user and sorting by date, but not a query that only filters by date.`,
            code: {
              lang: 'sql',
              text:
`-- supports: WHERE user_id = ? ORDER BY created_at DESC
CREATE INDEX idx_orders_user_created
  ON orders (user_id, created_at DESC);

-- covering index: the query never touches the table
CREATE INDEX idx_orders_user_total
  ON orders (user_id) INCLUDE (total_cents);

EXPLAIN ANALYZE
SELECT id, total_cents
FROM orders
WHERE user_id = 42
ORDER BY created_at DESC
LIMIT 20;`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'An index on a low-cardinality column like <code>status</code> is often ignored. The planner may prefer a scan.'
            }
          },
          {
            kind: 'Concept',
            title: 'Replication buys reads, not magic',
            body:
              `A leader accepts writes and streams changes to followers. Read replicas serve queries, which scales read throughput and survives a leader loss after failover.

With asynchronous replication, replicas lag. A user who writes and immediately reads from a replica may not see their own change. Route that read to the leader, or track a version and wait for the replica to catch up.`,
            viz: {
              type: 'graph',
              width: 440,
              height: 170,
              nodes: [
                { id: 'app', label: 'app', x: 60, y: 85, state: 'active' },
                { id: 'leader', label: 'leader', x: 210, y: 85 },
                { id: 'r1', label: 'replica 1', x: 360, y: 40 },
                { id: 'r2', label: 'replica 2', x: 360, y: 130 }
              ],
              edges: [
                ['app', 'leader'],
                ['leader', 'r1'],
                ['leader', 'r2']
              ],
              caption: 'Writes go to the leader; reads spread across replicas.'
            }
          },
          {
            kind: 'Concept',
            title: 'Sharding: choose the key carefully',
            body:
              `When one machine cannot hold the data or the write rate, split it. Range sharding keeps nearby keys together and makes range queries easy, but can create a hot shard. Hash sharding spreads writes evenly but makes range queries cross every shard.

The shard key is the decision you will regret. Choose something with high cardinality, even access, and a path to resharding. Cross-shard joins and transactions are expensive — design them out early.`,
            code: {
              lang: 'javascript',
              text:
`// hash sharding: even distribution
function shardFor(userId, shardCount) {
  let hash = 0;
  for (const ch of String(userId)) {
    hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  }
  return hash % shardCount;
}

// range sharding: simple lookups, possible hotspots
// shard 0: users 0–999,999
// shard 1: users 1,000,000–1,999,999`
            },
            callout: {
              kind: 'tip',
              label: 'Practical',
              text: 'Start with one database and a read replica. Shard when measurements prove you must, because resharding is a project.'
            }
          }
        ]
      },
      {
        id: 'sd-data/consistency',
        title: 'Consistency and idempotency',
        summary: 'ACID, CAP, read-your-writes, and why “exactly once” is really “idempotent at least once”.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Strong read', 'latest value'],
            ['Eventual read', 'may be stale'],
            ['Idempotent retry', 'safe to repeat'],
            ['CAP', 'partition trade-off']
          ],
          note: 'Consistency is a product decision as much as a database setting.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'ACID and BASE',
            body:
              `ACID describes transactions: atomic (all or nothing), consistent (invariants hold), isolated (concurrent work does not interfere) and durable (survives a crash). Relational databases are built around it.

BASE is the distributed counterpoint: basically available, soft state, eventual consistency. It is not “no correctness”; it is a different contract about when correctness becomes visible.`,
            viz: {
              type: 'table',
              head: ['Property', 'Means', 'Cost'],
              rows: [
                ['Atomicity', 'all or nothing', 'rollback work'],
                ['Consistency', 'invariants hold', 'constraints'],
                ['Isolation', 'no dirty interleaving', 'locking or MVCC'],
                ['Durability', 'survives crash', 'fsync, replication']
              ],
              caption: 'ACID is a promise. Every promise has a price.'
            }
          },
          {
            kind: 'Concept',
            title: 'CAP in one sentence',
            body:
              `When a network partition happens, a distributed system must choose between consistency (refuse or block) and availability (answer with possibly stale data). That is CAP. Partition tolerance is not optional in a real network.

PACELC extends it: even without partitions, you trade latency against consistency. Synchronous replication is more consistent and slower; asynchronous replication is faster and can be stale.`,
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: '“CA system” is a common interview red flag. If it runs on a network, partitions are possible.'
            }
          },
          {
            kind: 'Concept',
            title: 'Consistency models you can name',
            body:
              `Strong consistency means every read sees the latest committed write. Eventual consistency means replicas converge if writes stop. Causal consistency preserves cause and effect. Read-your-writes guarantees a user sees their own update.

Most products need something specific, not the strongest model everywhere: a profile update should be read-your-writes, while a like count can be eventually consistent.`,
            code: {
              lang: 'javascript',
              text:
`// route the user's own reads to the leader after a write
async function updateProfile(userId, patch) {
  await db.primary.update(userId, patch);
  session.readFromPrimaryUntil = Date.now() + 2000;
}

function readProfile(userId, session) {
  const usePrimary = Date.now() < (session.readFromPrimaryUntil || 0);
  return (usePrimary ? db.primary : db.replica).findById(userId);
}`
            }
          },
          {
            kind: 'Concept',
            title: 'Idempotency and the outbox',
            body:
              `Retries are unavoidable, so every write should be safe to repeat. An idempotency key lets the server recognise a duplicate request and return the original result instead of charging the card twice.

The transactional outbox solves the dual-write problem: write the business row and an event row in one transaction, then publish the event from a worker. If publishing fails, the event is still in the table.`,
            code: {
              lang: 'javascript',
              text:
`// unique constraint on idempotency_key makes retries safe
async function chargeOnce(key, amount) {
  const existing = await db.payments.findByKey(key);
  if (existing) return existing;

  return db.transaction(async (tx) => {
    const payment = await tx.payments.insert({
      idempotencyKey: key,
      amountCents: amount,
      status: "captured"
    });
    await tx.outbox.insert({
      type: "payment.captured",
      payload: { paymentId: payment.id }
    });
    return payment;
  });
}`
            },
            callout: {
              kind: 'tip',
              label: 'Interview line',
              text: '“At-least-once delivery plus an idempotent consumer” is the honest version of exactly-once.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'sd-reliability',
    num: '30',
    track: 'System Design',
    title: 'Async Communication & Reliability',
    tier: 'Advanced',
    blurb: 'Queues, retries, rate limits, circuit breakers and observability — how a system behaves when something goes wrong.',
    lessons: [
      {
        id: 'sd-reliability/queues',
        title: 'Queues and event streams',
        summary: 'Decouple slow work, survive bursts, and choose between a queue and a log.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Enqueue', 'fast'],
            ['Consumer rate', 'controls drain'],
            ['Retry', 'needs backoff'],
            ['DLQ', 'poison messages']
          ],
          note: 'A queue absorbs bursts, but it does not create capacity. The consumers still set the ceiling.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Why put a queue in the middle',
            body:
              `A synchronous call makes the user wait for every step. A queue accepts the request, returns quickly, and lets a worker do the slow part later: sending email, generating a report, resizing an image, charging a card.

Queues also absorb bursts. If 10,000 orders arrive in a minute and workers handle 50 per second, the queue grows instead of the site falling over. The backlog is visible, which is a feature.`,
            viz: {
              type: 'graph',
              width: 440,
              height: 150,
              nodes: [
                { id: 'api', label: 'API', x: 55, y: 75, state: 'active' },
                { id: 'q', label: 'queue', x: 190, y: 75 },
                { id: 'w1', label: 'worker', x: 330, y: 40 },
                { id: 'w2', label: 'worker', x: 330, y: 115 }
              ],
              edges: [
                ['api', 'q'],
                ['q', 'w1'],
                ['q', 'w2']
              ],
              caption: 'The API stops early. Workers drain the backlog at their own rate.'
            }
          },
          {
            kind: 'Concept',
            title: 'Queue versus log',
            body:
              `A task queue hands each message to one consumer and removes it when acknowledged. A log (Kafka-style) keeps an ordered append-only stream; many consumers can read it at their own offset and replay history.

Queues fit work distribution. Logs fit event streams, audit trails and multiple independent subscribers. Retention is the key difference: the queue forgets, the log remembers.`,
            viz: {
              type: 'table',
              head: ['', 'Queue', 'Log'],
              rows: [
                ['Consumption', 'one worker', 'many groups'],
                ['After ack', 'removed', 'retained'],
                ['Replay', 'no', 'yes'],
                ['Ordering', 'per queue', 'per partition'],
                ['Best for', 'jobs', 'events, CDC']
              ],
              caption: 'Both decouple. They decouple in different directions.'
            }
          },
          {
            kind: 'Concept',
            title: 'Delivery semantics',
            body:
              `At-most-once may drop a message. At-least-once may duplicate it. Exactly-once requires cooperation between the broker and the consumer, and usually means idempotent writes anyway.

A visibility timeout hides a message while a worker processes it. If the worker crashes, the message reappears. That is why the consumer must be idempotent — the same message will be delivered again.`,
            code: {
              lang: 'javascript',
              text:
`async function handle(job) {
  if (await seen.has(job.id)) return; // idempotent
  await seen.add(job.id);

  try {
    await process(job);
  } catch (error) {
    if (job.attempts >= 5) {
      await deadLetter.add(job); // poison message
      return;
    }
    throw error; // let the queue retry
  }
}`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A poison message that always fails will retry forever and block a partition. Send it to a dead-letter queue and alert.'
            }
          },
          {
            kind: 'Concept',
            title: 'Backpressure and ordering',
            body:
              `If producers outrun consumers forever, the queue becomes a database you did not plan for. Monitor lag, scale consumers, and apply backpressure: reject or delay new work when the backlog crosses a threshold.

Ordering is per partition or per queue, not global. If order matters for a user, route by user id to the same partition. Otherwise accept that two events may arrive out of order and make consumers tolerant.`,
            callout: {
              kind: 'tip',
              label: 'Practical',
              text: 'Batch small jobs into one message, but keep the batch small enough that a retry is not expensive.'
            }
          }
        ]
      },
      {
        id: 'sd-reliability/resilience',
        title: 'Resilience and observability',
        summary: 'Timeouts, backoff, circuit breakers, rate limits, and the metrics that tell you the truth.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Timeout', 'bounds waiting'],
            ['Backoff + jitter', 'spreads retries'],
            ['Circuit open', 'fail fast'],
            ['SLO', 'error budget']
          ],
          note: 'A failure you can see is an incident. A failure you cannot see is an outage.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Timeouts and retries',
            body:
              `Every network call needs a timeout. Without one, a slow dependency holds connections until the pool is exhausted. Set the timeout from the caller’s budget, not from a guessed default.

Retry only idempotent operations, use exponential backoff, and add jitter. Without jitter, every client retries at the same moment and creates a second, perfectly synchronised wave.`,
            code: {
              lang: 'javascript',
              text:
`async function withRetry(fn, attempts = 3, base = 100) {
  let lastError;

  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i === attempts - 1) break;

      const exponential = base * 2 ** i;
      const jitter = Math.random() * base;
      await new Promise((r) => setTimeout(r, exponential + jitter));
    }
  }
  throw lastError;
}`
            }
          },
          {
            kind: 'Concept',
            title: 'Circuit breakers and bulkheads',
            body:
              `A circuit breaker stops calling a failing dependency after a threshold. Closed means normal, open means fail fast, half-open means probe with a few requests. Failing fast protects both sides.

A bulkhead isolates resources: separate connection pools or thread pools per dependency, so one slow service cannot consume everything. Graceful degradation is the product decision: show cached data, hide the recommendation rail, accept the order and email the receipt later.`,
            viz: {
              type: 'flow',
              nodes: [
                { id: 'closed', label: 'Closed: calls pass', kind: 'start' },
                { id: 'fail', label: 'Failures exceed threshold', kind: 'decision' },
                { id: 'open', label: 'Open: fail fast' },
                { id: 'probe', label: 'Half-open: probe', kind: 'end' }
              ],
              edges: [
                { from: 'closed', to: 'fail' },
                { from: 'fail', to: 'open', label: 'yes' },
                { from: 'open', to: 'probe', label: 'after cooldown' },
                { from: 'probe', to: 'closed', label: 'success' }
              ]
            }
          },
          {
            kind: 'Concept',
            title: 'Rate limiting',
            body:
              `Rate limits protect your service and make abuse expensive. Token bucket allows bursts up to the bucket size while enforcing an average rate. Leaky bucket smooths output. Sliding window counts requests in a moving interval.

Return <code>429</code> with a <code>Retry-After</code> header, and apply limits at the edge before expensive work. Per-user and per-IP limits serve different purposes; use both.`,
            code: {
              lang: 'javascript',
              text:
`function createTokenBucket({ capacity, refillPerSecond }) {
  let tokens = capacity;
  let last = Date.now();

  return function take(count = 1) {
    const now = Date.now();
    tokens = Math.min(
      capacity,
      tokens + ((now - last) / 1000) * refillPerSecond
    );
    last = now;

    if (tokens < count) return false;
    tokens -= count;
    return true;
  };
}

const allow = createTokenBucket({ capacity: 20, refillPerSecond: 5 });`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Rate limiting in one app instance does not work across a fleet. Use a shared counter or enforce it at the gateway.'
            }
          },
          {
            kind: 'Concept',
            title: 'Logs, metrics, traces and SLOs',
            body:
              `Logs explain one event. Metrics show trends and alert. Traces follow one request across services and reveal which hop was slow. You need all three, correlated by a request id.

Define an SLO: “99.9% of checkout requests succeed in under 800 ms over 28 days.” The error budget is the allowed failure. Alert on burn rate, not on every individual error, or you will page yourself into ignoring alerts.`,
            viz: {
              type: 'table',
              head: ['Signal', 'Question', 'Cost'],
              rows: [
                ['Log', 'what happened here?', 'volume'],
                ['Metric', 'is it getting worse?', 'aggregation'],
                ['Trace', 'where did time go?', 'sampling'],
                ['SLO', 'are we within budget?', 'definition']
              ],
              caption: 'Each signal answers a different question. Do not ask one to do all four jobs.'
            },
            callout: {
              kind: 'tip',
              label: 'Interview close',
              text: 'End a design with “and here is how I would know it is unhealthy” — it signals operational maturity.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'sd-systems',
    num: '31',
    track: 'System Design',
    title: 'Designing Whole Systems',
    tier: 'Advanced',
    blurb: 'Two end-to-end walkthroughs: a URL shortener and a social feed with chat, from requirements to failure modes.',
    lessons: [
      {
        id: 'sd-systems/url-shortener',
        title: 'Design a URL shortener',
        summary: 'Requirements, API, ID generation, redirects, caching and analytics — the classic first system design.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Redirect read', 'cache + lookup'],
            ['Create write', 'one row'],
            ['ID space', '62⁷ ≈ 3.5T'],
            ['301 vs 302', 'permanent vs temporary']
          ],
          note: 'The read path is a cache problem. The write path is an ID generation problem.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Requirements and API',
            body:
              `Functional: shorten a long URL, redirect a short code, optionally expire links and show click counts. Non-functional: redirects should be fast and highly available; creation can be slightly slower; codes should not be guessable if links are private.

Define the API before the database: <code>POST /links</code> with a URL, and <code>GET /:code</code> returning a 301 or 302. Decide the read/write ratio: usually heavily read-dominant.`,
            code: {
              lang: 'javascript',
              text:
`POST /api/links
{ "url": "https://example.com/a/very/long/path", "expiresAt": null }
→ 201 { "code": "aZ3k9Q", "shortUrl": "https://sho.rt/aZ3k9Q" }

GET /aZ3k9Q
→ 302 Location: https://example.com/a/very/long/path`
            }
          },
          {
            kind: 'Concept',
            title: 'Generating the code',
            body:
              `Options: a global counter encoded in base62, a random code with a uniqueness check, or a hash of the URL truncated to the code length. A counter is compact and collision-free but reveals volume. Random codes need a unique index and retry on collision.

Base62 with seven characters gives about 3.5 trillion combinations. Store the mapping with the long URL, owner, creation time and expiry.`,
            code: {
              lang: 'javascript',
              text:
`const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

function encodeBase62(num) {
  let out = "";
  do {
    out = ALPHABET[num % 62] + out;
    num = Math.floor(num / 62);
  } while (num > 0);
  return out.padStart(7, "0");
}

encodeBase62(1_234_567); // "005FvL"`
            },
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'Random codes make enumeration harder. Sequential codes make caching and sharding easier. Choose based on whether links are public.'
            }
          },
          {
            kind: 'Concept',
            title: 'The redirect path',
            body:
              `A redirect is a read by code. Put a cache in front: the CDN or an in-process cache handles the hottest links, then Redis, then the database. The database row is tiny, so a read replica can serve misses.

301 is a permanent redirect and browsers cache it, which reduces load but makes changes hard. 302 is temporary and keeps control with your service. For analytics, prefer 302 so every click reaches you.`,
            viz: {
              type: 'graph',
              width: 460,
              height: 160,
              nodes: [
                { id: 'user', label: 'user', x: 45, y: 80, state: 'active' },
                { id: 'edge', label: 'CDN', x: 160, y: 80 },
                { id: 'api', label: 'redirect service', x: 280, y: 80 },
                { id: 'cache', label: 'Redis', x: 400, y: 35 },
                { id: 'db', label: 'database', x: 400, y: 130 }
              ],
              edges: [
                ['user', 'edge'],
                ['edge', 'api'],
                ['api', 'cache'],
                ['api', 'db']
              ],
              caption: 'Most redirects should never reach the database.'
            }
          },
          {
            kind: 'Concept',
            title: 'Scale, analytics and abuse',
            body:
              `Writes are small and independent, so sharding by code works well. Reads dominate and are cache-friendly. Click analytics should be asynchronous: emit an event and let a worker aggregate it, instead of writing a row synchronously on every redirect.

Abuse is part of the design: rate-limit creation, check against malware and phishing lists, expire unused links, and let users report links. A shortener without abuse controls becomes a spam service.`,
            callout: {
              kind: 'tip',
              label: 'Design summary',
              text: 'Base62 code, unique index, cache-first redirect, async analytics, creation rate limits, expiry and abuse checks.'
            }
          }
        ]
      },
      {
        id: 'sd-systems/feed-and-chat',
        title: 'Design a feed and a chat',
        summary: 'Fan-out on write versus read, ranking, WebSockets, presence and delivery guarantees.',
        minutes: 11,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Fan-out on write', 'fast reads'],
            ['Fan-out on read', 'fast writes'],
            ['Hybrid', 'celebrity problem'],
            ['WebSocket', 'bidirectional']
          ],
          note: 'Feeds optimise for reads. Chat optimises for low-latency delivery. Both are fan-out problems.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Feed requirements and fan-out',
            body:
              `A social feed shows posts from people you follow, newest or ranked. Fan-out on write precomputes each user’s timeline when a post is created: reads are cheap, writes are expensive. Fan-out on read queries the follow graph at read time: writes are cheap, reads are expensive.

Most large systems use a hybrid: push for normal users, pull for celebrities whose posts would require millions of timeline writes.`,
            viz: {
              type: 'table',
              head: ['Strategy', 'Read cost', 'Write cost', 'Weakness'],
              rows: [
                ['Write fan-out', 'one timeline read', 'one write per follower', 'celebrities'],
                ['Read fan-out', 'merge many sources', 'one write', 'slow reads'],
                ['Hybrid', 'mostly cheap', 'mostly cheap', 'more complexity']
              ],
              caption: 'The celebrity problem is why pure write fan-out never survives.'
            }
          },
          {
            kind: 'Concept',
            title: 'Timelines, ranking and caching',
            body:
              `Store a bounded timeline per user — the latest few hundred post ids — in Redis or a wide-column store. Hydrate the ids with post content from a cache or database. Older pages can fall back to a slower query.

Ranking adds a score: recency, affinity, engagement. Keep ranking separate from storage so you can change the model without rewriting timelines. Cache the rendered page briefly; feed freshness of a few seconds is usually acceptable.`,
            code: {
              lang: 'javascript',
              text:
`async function getFeed(userId, cursor) {
  const ids = await timelines.range(userId, cursor, 50);
  const posts = await posts.getMany(ids);

  return posts
    .map((post) => ({ ...post, score: rank(post, userId) }))
    .sort((a, b) => b.score - a.score);
}

// ranking is a pure function, easy to change and test
function rank(post, userId) {
  const ageHours = (Date.now() - post.createdAt) / 3_600_000;
  const affinity = followScore(userId, post.authorId);
  return affinity * 2 - ageHours * 0.1 + Math.log1p(post.likes);
}`
            }
          },
          {
            kind: 'Concept',
            title: 'Chat: connections and presence',
            body:
              `Chat needs bidirectional, low-latency messages. WebSockets keep one connection open per client; the server can push without polling. For scale, a gateway fleet holds connections and routes messages through a pub/sub layer by conversation id.

Presence is ephemeral. Track heartbeats with a TTL in Redis rather than writing to the database. “Online” can be eventually consistent; a missed presence update is not a correctness bug.`,
            viz: {
              type: 'graph',
              width: 460,
              height: 170,
              nodes: [
                { id: 'a', label: 'client A', x: 55, y: 40 },
                { id: 'b', label: 'client B', x: 55, y: 130 },
                { id: 'gw', label: 'gateway', x: 210, y: 85, state: 'active' },
                { id: 'bus', label: 'pub/sub', x: 330, y: 85 },
                { id: 'store', label: 'message store', x: 430, y: 140 }
              ],
              edges: [
                ['a', 'gw'],
                ['b', 'gw'],
                ['gw', 'bus'],
                ['bus', 'store']
              ],
              caption: 'Gateways hold connections; the bus routes by conversation.'
            }
          },
          {
            kind: 'Concept',
            title: 'Delivery, ordering and receipts',
            body:
              `Messages need at-least-once delivery and idempotent handling. Give each message a client-generated id; the server deduplicates on it. Ordering is per conversation, so route a conversation to one partition or use a sequence number.

Read receipts and typing indicators are high-frequency, low-value data. Batch them, throttle them, and never make them block message delivery. Store the durable message first, then fan out; if the fan-out fails, the client can resync on reconnect.`,
            code: {
              lang: 'javascript',
              text:
`// client sends a stable id so retries are safe
const message = {
  id: crypto.randomUUID(),
  conversationId: "c_42",
  senderId: "u_7",
  body: "see you at 6",
  sentAt: Date.now()
};

socket.send(JSON.stringify({ type: "message.send", message }));

// server: insert if absent, then publish
await messages.insertIfAbsent(message);
await bus.publish("conversation:c_42", message);`
            },
            callout: {
              kind: 'tip',
              label: 'Framework',
              text: 'Requirements → API → data model → read/write path → scale → failure modes. Say the trade-off out loud at each step.'
            }
          }
        ]
      }
    ]
  }
);
