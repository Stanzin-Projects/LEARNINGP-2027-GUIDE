/* Computer Networks track — packets, addressing, routing, transport, the web, security and cloud. */
window.COURSE = window.COURSE || { modules: [] };

COURSE.modules.push(
  {
    id: 'net-foundations',
    num: '32',
    track: 'Computer Networks',
    title: 'Network Foundations',
    tier: 'Beginner',
    blurb: 'What a network actually moves, why it is split into layers, and the difference between bandwidth and latency.',
    lessons: [
      {
        id: 'net-foundations/packets-and-layers',
        title: 'Packets and layers',
        summary: 'Hosts, links, packets and protocols — plus the layered model that keeps the internet changeable.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Packet', 'header + payload'],
            ['Ethernet MTU', '1500 bytes'],
            ['OSI layers', '7'],
            ['TCP/IP layers', '4–5']
          ],
          note: 'Each layer solves one problem and treats the layer below as a delivery service.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'A network is hosts and links',
            body:
              `A network connects hosts — laptops, phones, servers — through links: copper, fibre, Wi-Fi, radio. Hosts do not send a continuous stream. They chop data into packets, each with a header that says where it came from, where it is going, and how to reassemble it.

Routers forward packets between networks. Switches forward frames inside a local network. The distinction matters: switching is local, routing is between networks.`,
            viz: {
              type: 'graph',
              width: 460,
              height: 160,
              nodes: [
                { id: 'pc', label: 'laptop', x: 50, y: 45 },
                { id: 'sw', label: 'switch', x: 165, y: 45 },
                { id: 'r', label: 'router', x: 285, y: 45, state: 'active' },
                { id: 'srv', label: 'server', x: 420, y: 45 },
                { id: 'phone', label: 'phone', x: 165, y: 125 }
              ],
              edges: [
                ['pc', 'sw'],
                ['phone', 'sw'],
                ['sw', 'r'],
                ['r', 'srv']
              ],
              caption: 'The switch keeps local traffic local. The router moves it to another network.'
            }
          },
          {
            kind: 'Concept',
            title: 'Layers are a contract',
            body:
              `Layering lets you replace one piece without rewriting everything else. HTTP does not care whether it runs over Wi-Fi or fibre. IP does not care whether the payload is a web page or a video call.

The OSI model has seven layers: physical, data link, network, transport, session, presentation, application. The TCP/IP model collapses it to four or five: link, internet, transport, application.`,
            viz: {
              type: 'table',
              head: ['Layer', 'Job', 'Examples'],
              rows: [
                ['Application', 'user protocols', 'HTTP, DNS, SMTP'],
                ['Transport', 'process to process', 'TCP, UDP, QUIC'],
                ['Internet', 'host to host', 'IP, ICMP'],
                ['Link', 'one hop', 'Ethernet, Wi-Fi, ARP'],
                ['Physical', 'bits on a medium', 'fibre, copper, radio']
              ],
              caption: 'Each layer adds its own header as data moves down the stack.'
            }
          },
          {
            kind: 'Concept',
            title: 'Encapsulation',
            body:
              `When you send an HTTP request, the application data becomes the payload of a TCP segment. That segment becomes the payload of an IP packet. The packet becomes the payload of an Ethernet frame. The receiver unwraps it in reverse.

Headers grow at each layer, which is why the usable payload of a 1500-byte Ethernet frame is about 1460 bytes for TCP over IPv4. That limit is the MTU, and the TCP payload limit is the MSS.`,
            code: {
              lang: 'text',
              text:
`HTTP request
  └─ TCP header + HTTP data        (segment)
       └─ IP header + segment      (packet)
            └─ Ethernet header + packet + FCS   (frame)

Ethernet MTU 1500
  IPv4 header 20  → 1480
  TCP header 20   → 1460 MSS`
            }
          },
          {
            kind: 'Concept',
            title: 'Circuit versus packet switching',
            body:
              `A telephone call used to reserve a circuit for the whole conversation. The internet uses packet switching: every packet is routed independently, and links are shared statistically.

That is why the internet is cheap and resilient, and also why it is variable. Congestion at one router affects packets from many conversations, and two packets may take different paths.`,
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: '“The internet is a series of tubes” is a joke, but the useful part is real: shared links, independent packets, best-effort delivery.'
            }
          }
        ]
      },
      {
        id: 'net-foundations/latency-bandwidth',
        title: 'Latency, bandwidth and throughput',
        summary: 'Why a fast connection still feels slow, and how to estimate transfer time before you build.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Speed of light', '≈ 200 km/ms fibre'],
            ['Same-city RTT', '1–5 ms'],
            ['Cross-ocean RTT', '70–150 ms'],
            ['Mbps', 'megabits per second']
          ],
          note: 'Bandwidth is how wide the pipe is. Latency is how long the pipe is. Both matter.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Three numbers, not one',
            body:
              `Bandwidth is the maximum rate a link can carry. Throughput is what you actually achieve after overhead and competition. Latency is the delay for one bit to travel, and RTT is the round trip.

A satellite link can have high bandwidth and terrible latency. A local fibre link can have low latency and modest bandwidth. “Fast internet” hides which one you mean.`,
            viz: {
              type: 'table',
              head: ['Term', 'Meaning', 'Unit'],
              rows: [
                ['Bandwidth', 'capacity', 'Mbps / Gbps'],
                ['Throughput', 'achieved rate', 'Mbps'],
                ['Latency', 'one-way delay', 'ms'],
                ['RTT', 'there and back', 'ms'],
                ['Jitter', 'variation in delay', 'ms'],
                ['Loss', 'packets dropped', '%']
              ],
              caption: 'Measure all of them. Optimising one can make another worse.'
            }
          },
          {
            kind: 'Concept',
            title: 'Where latency comes from',
            body:
              `Propagation is the speed-of-light delay through the medium, roughly 200 km per millisecond in fibre. Transmission is the time to push bits onto the link. Queueing is waiting behind other traffic. Processing is router and host work.

For a 10 MB file on a 100 Mbps link, transmission is about 0.8 seconds, while propagation across an ocean is about 100 ms. For a tiny API call, propagation and round trips dominate.`,
            code: {
              lang: 'javascript',
              text:
`const megabytes = 10;
const mbps = 100;

const bits = megabytes * 8 * 1_000_000;
const seconds = bits / (mbps * 1_000_000);

console.log(seconds); // 0.8 seconds of transmission`
            }
          },
          {
            kind: 'Concept',
            title: 'Bandwidth-delay product',
            body:
              `A link can hold only so much data “in flight”. Multiply bandwidth by RTT to get the bandwidth-delay product. A 1 Gbps link with a 100 ms RTT holds about 12.5 MB in flight before an acknowledgement can return.

If the receive window is smaller than that, the connection cannot fill the link. This is why long-distance TCP needs window scaling and why CDNs put content closer to users.`,
            viz: {
              type: 'bars',
              items: [
                { label: '1 ms RTT', value: 1 },
                { label: '20 ms RTT', value: 20 },
                { label: '100 ms RTT', value: 100, state: 'active' },
                { label: '200 ms RTT', value: 200, state: 'active' }
              ],
              caption: 'At 1 Gbps, data in flight grows linearly with RTT.'
            }
          },
          {
            kind: 'Concept',
            title: 'What users feel',
            body:
              `For a web page, the number of round trips often matters more than raw bandwidth. Each new connection may cost DNS + TCP + TLS before the first byte. Reusing connections, caching DNS and using a CDN remove round trips.

For gaming and calls, jitter and loss matter more than throughput. A steady 5 Mbps with low jitter beats a bursty 100 Mbps that drops packets.`,
            callout: {
              kind: 'tip',
              label: 'Rule of thumb',
              text: 'If it feels slow but downloads are fast, count round trips. If calls break up, look at jitter and loss.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'net-addressing',
    num: '33',
    track: 'Computer Networks',
    title: 'Addressing & Local Networks',
    tier: 'Beginner',
    blurb: 'MAC addresses, switches, ARP, IPv4 subnetting, DHCP, NAT and the first commands you reach for.',
    lessons: [
      {
        id: 'net-addressing/ethernet-and-arp',
        title: 'Ethernet, switches and ARP',
        summary: 'How frames move inside one local network, and how a host finds the MAC address behind an IP.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Switch forwarding', 'MAC table'],
            ['ARP', 'IP → MAC'],
            ['Broadcast', 'one LAN'],
            ['VLAN', 'logical split']
          ],
          note: 'IP gets a packet to the right network. ARP and Ethernet get it to the right machine on that network.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Frames and MAC addresses',
            body:
              `Ethernet wraps an IP packet in a frame with a source and destination MAC address. A MAC is a 48-bit hardware address, usually written as six hex pairs. It is local to the link, not routable across the internet.

A switch learns which MAC address is on which port by watching source addresses. When a frame arrives, it forwards it only to the right port instead of repeating it everywhere.`,
            viz: {
              type: 'table',
              head: ['Port', 'Learned MAC', 'Device'],
              rows: [
                ['1', 'aa:bb:cc:00:11:22', 'laptop'],
                ['2', 'aa:bb:cc:00:33:44', 'printer'],
                ['3', 'aa:bb:cc:00:55:66', 'server'],
                ['4', '—', 'uplink']
              ],
              caption: 'The switch builds this table automatically.'
            }
          },
          {
            kind: 'Concept',
            title: 'ARP: finding the next hop',
            body:
              `A host knows the destination IP, but Ethernet needs a MAC. ARP broadcasts “who has this IP?” and the owner replies with its MAC. The result is cached for a few minutes.

If the destination is on another network, the host ARPs for the default gateway, not the final destination. The packet is addressed to the gateway’s MAC but keeps the final IP.`,
            code: {
              lang: 'text',
              text:
`$ arp -a
? (192.168.1.1) at 3c:84:6a:11:22:33 [ether] on wlan0
? (192.168.1.24) at b8:27:eb:44:55:66 [ether] on wlan0

# Linux neighbour table
$ ip neigh`
            }
          },
          {
            kind: 'Concept',
            title: 'Broadcast domains and VLANs',
            body:
              `A broadcast frame goes to every port in the same broadcast domain. Too many hosts in one domain means too much noise, so networks are split into VLANs: logical LANs on the same physical switches.

VLANs also separate traffic for security and policy. A guest Wi-Fi VLAN should not reach the internal server VLAN just because they share a switch.`,
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A loop between switches without STP can multiply broadcasts until the network melts. Spanning Tree exists for a reason.'
            }
          },
          {
            kind: 'Concept',
            title: 'Wi-Fi is a shared medium',
            body:
              `Ethernet switched links are mostly point-to-point. Wi-Fi is a shared radio channel, so hosts use CSMA/CA: listen, wait, and back off when the channel is busy. Only one device transmits at a time per channel.

Interference, distance and channel width decide real throughput. A “1 Gbps” Wi-Fi label is a theoretical radio rate, not what your laptop will see.`,
            code: {
              lang: 'text',
              text:
`# Linux: link state, signal, retries
$ iw dev wlan0 link
$ iwconfig

# Windows
> netsh wlan show interfaces`
            }
          }
        ]
      },
      {
        id: 'net-addressing/ip-and-subnets',
        title: 'IP addresses and subnets',
        summary: 'Networks, hosts, CIDR, the default gateway, DHCP, NAT and what IPv6 changes.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['IPv4', '32 bits'],
            ['IPv6', '128 bits'],
            ['Private ranges', '10/8, 172.16/12, 192.168/16'],
            ['DHCP ports', '67 server, 68 client']
          ],
          note: 'An IP address only means something together with its prefix length.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Network and host parts',
            body:
              `An IPv4 address is 32 bits, written as four decimal octets. A prefix length says how many leading bits identify the network; the rest identify the host. <code>192.168.1.42/24</code> means the first 24 bits are the network and the last 8 are the host.

The network address has all host bits zero. The broadcast address has all host bits one. Neither can be assigned to a normal host.`,
            viz: {
              type: 'table',
              head: ['Notation', 'Network', 'Usable hosts'],
              rows: [
                ['/24', '192.168.1.0', '254'],
                ['/25', '192.168.1.0', '126'],
                ['/26', '192.168.1.64', '62'],
                ['/30', '192.168.1.8', '2'],
                ['/32', 'one address', '1']
              ],
              caption: 'Every borrowed bit halves the host space.'
            }
          },
          {
            kind: 'Concept',
            title: 'Subnetting by hand',
            body:
              `To split <code>10.0.0.0/24</code> into four subnets, borrow two host bits. The prefix becomes /26, and each subnet has 64 addresses, 62 of them usable.

The subnets are 10.0.0.0/26, 10.0.0.64/26, 10.0.0.128/26 and 10.0.0.192/26. Each needs a gateway address, usually the first usable one.`,
            code: {
              lang: 'text',
              text:
`10.0.0.0/26
  network    10.0.0.0
  first host 10.0.0.1
  last host  10.0.0.62
  broadcast  10.0.0.63

10.0.0.64/26
  network    10.0.0.64
  first host 10.0.0.65
  last host  10.0.0.126
  broadcast  10.0.0.127`
            },
            callout: {
              kind: 'tip',
              label: 'Check yourself',
              text: 'If two hosts have the same prefix, they are on the same subnet and talk directly. If not, they need a router.'
            }
          },
          {
            kind: 'Concept',
            title: 'DHCP, gateways and NAT',
            body:
              `DHCP hands a host an address, a prefix, a default gateway and DNS servers. The client broadcasts a discover, the server offers, the client requests, and the server acknowledges — DORA.

Private addresses are not routable on the internet. NAT rewrites the source address and port at the edge so many private hosts share one public IP. That is why your laptop can reach the internet without a globally unique address.`,
            viz: {
              type: 'flow',
              nodes: [
                { id: 'discover', label: 'DHCP Discover', kind: 'start' },
                { id: 'offer', label: 'Offer' },
                { id: 'request', label: 'Request' },
                { id: 'ack', label: 'Acknowledge', kind: 'end' }
              ],
              edges: [
                { from: 'discover', to: 'offer' },
                { from: 'offer', to: 'request' },
                { from: 'request', to: 'ack' }
              ]
            }
          },
          {
            kind: 'Concept',
            title: 'IPv6 in one page',
            body:
              `IPv6 uses 128 bits, written as eight hexadecimal groups. <code>::</code> compresses one run of zeros. There is no NAT requirement and no broadcast; neighbours are found with multicast.

A typical home gets a /64 per LAN — enough addresses to never think about scarcity again. The hard part is dual-stack operations: DNS, firewalls and monitoring must handle both families.`,
            code: {
              lang: 'text',
              text:
`2001:0db8:0000:0000:0000:ff00:0042:8329
2001:db8::ff00:42:8329          # compressed

# Linux
$ ip -6 addr
$ ping -6 example.com
$ ip -6 route`
            },
            callout: {
              kind: 'notice',
              label: 'Notice',
              text: 'IPv6 addresses are not “harder”; they are longer. The operational rules are the same: prefix, gateway, DNS, firewall.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'net-routing',
    num: '34',
    track: 'Computer Networks',
    title: 'Routing & DNS',
    tier: 'Intermediate',
    blurb: 'How packets cross the internet, and how names become addresses before a single packet moves.',
    lessons: [
      {
        id: 'net-routing/routing',
        title: 'Routing and the internet',
        summary: 'Routing tables, longest prefix match, OSPF inside an organisation and BGP between networks.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Route lookup', 'longest prefix'],
            ['OSPF', 'inside an AS'],
            ['BGP', 'between ASes, port 179'],
            ['TTL', 'hop limit']
          ],
          note: 'Routing is local knowledge producing global delivery. No router knows the whole path.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'A router forwards one hop',
            body:
              `A router receives a packet, looks at the destination IP, and chooses the next hop from its routing table. The table maps prefixes to interfaces and gateways. The most specific matching prefix wins: longest prefix match.

The default route <code>0.0.0.0/0</code> is the catch-all. A host uses its default gateway when no more specific route matches.`,
            code: {
              lang: 'text',
              text:
`$ ip route
default via 192.168.1.1 dev wlan0
192.168.1.0/24 dev wlan0
10.8.0.0/24 via 192.168.1.1

# The packet to 10.8.0.5 matches /24, not the default.`
            }
          },
          {
            kind: 'Concept',
            title: 'Interior and exterior protocols',
            body:
              `Inside one organisation or ISP — an autonomous system — routers exchange routes with OSPF or IS-IS. These protocols find shortest paths within the network and converge after a change.

Between autonomous systems, BGP advertises which prefixes each network can reach. BGP is policy-driven, not just shortest-path: business relationships decide which routes are preferred.`,
            viz: {
              type: 'table',
              head: ['Protocol', 'Scope', 'Goal'],
              rows: [
                ['OSPF', 'one AS', 'shortest internal path'],
                ['IS-IS', 'one AS', 'large ISP backbones'],
                ['BGP', 'between ASes', 'reachability + policy'],
                ['ICMP', 'diagnostics', 'errors, ping, traceroute']
              ],
              caption: 'Interior routing optimises. Exterior routing negotiates.'
            }
          },
          {
            kind: 'Concept',
            title: 'TTL, traceroute and asymmetry',
            body:
              `Every IP packet has a TTL (or hop limit). Each router decrements it; at zero, the packet is dropped and an ICMP Time Exceeded message is sent back. Traceroute exploits this by sending packets with increasing TTLs.

Forward and return paths can differ. The internet is not symmetric, so a traceroute shows the outbound path only. Latency jumps can be a slow router responding, not a slow link.`,
            code: {
              lang: 'text',
              text:
`$ traceroute example.com
 1  192.168.1.1     1.2 ms
 2  10.0.0.1        4.8 ms
 3  isp-edge        9.1 ms
 4  * * *
 5  example.com    18.4 ms`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Stars in traceroute often mean a router refuses to reply, not that the path is broken.'
            }
          },
          {
            kind: 'Concept',
            title: 'How networks meet',
            body:
              `Networks interconnect at internet exchange points, through transit providers and private peering. Anycast lets many locations advertise the same IP; the routing system sends each user to the nearest one. That is how root DNS servers and large CDNs work.

When BGP goes wrong, it goes wrong globally: a misconfigured advertisement can attract traffic for someone else’s prefix. Route filtering and RPKI exist to reduce that risk.`,
            callout: {
              kind: 'tip',
              label: 'Mental model',
              text: 'IP says “best effort to this address”. BGP decides what “this address” means at internet scale.'
            }
          }
        ]
      },
      {
        id: 'net-routing/dns',
        title: 'DNS: the internet\'s phone book',
        summary: 'Recursive resolvers, record types, TTLs, caching and the resolution walk that precedes every connection.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['DNS port', '53'],
            ['Cached lookup', '≈ 0 ms'],
            ['Root → TLD → auth', '3 referrals'],
            ['TTL', 'cache lifetime']
          ],
          note: 'DNS is a distributed, hierarchical, cached database. Almost every outage starts with a name that will not resolve.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'The hierarchy',
            body:
              `The root servers know the top-level domains: <code>.com</code>, <code>.org</code>, <code>.io</code>. Each TLD knows the authoritative servers for its domains. The authoritative server holds the actual records for <code>example.com</code>.

Your device asks a recursive resolver — often your ISP or a public resolver. The resolver does the walking and caches the answers.`,
            viz: {
              type: 'graph',
              width: 460,
              height: 170,
              nodes: [
                { id: 'client', label: 'client', x: 45, y: 85, state: 'active' },
                { id: 'res', label: 'resolver', x: 165, y: 85 },
                { id: 'root', label: 'root', x: 290, y: 35 },
                { id: 'tld', label: '.com', x: 390, y: 85 },
                { id: 'auth', label: 'authoritative', x: 290, y: 140 }
              ],
              edges: [
                ['client', 'res'],
                ['res', 'root'],
                ['res', 'tld'],
                ['res', 'auth']
              ],
              caption: 'The resolver follows referrals until it reaches the authoritative answer.'
            }
          },
          {
            kind: 'Concept',
            title: 'Records you will meet',
            body:
              `An A record maps a name to IPv4. AAAA maps to IPv6. CNAME aliases one name to another. MX names mail servers. TXT carries verification and policy data. NS delegates a zone. SOA describes the zone’s authority.

A CNAME cannot coexist with other records at the same name, which is why apex domains often use provider-specific flattening instead.`,
            viz: {
              type: 'table',
              head: ['Type', 'Meaning', 'Example'],
              rows: [
                ['A', 'IPv4 address', '93.184.216.34'],
                ['AAAA', 'IPv6 address', '2606:2800:...'],
                ['CNAME', 'alias', 'www → example.com'],
                ['MX', 'mail server', '10 mail.example.com'],
                ['TXT', 'arbitrary text', 'SPF, verification'],
                ['NS', 'zone servers', 'ns1.example.com']
              ],
              caption: 'The type tells the resolver what question it is answering.'
            }
          },
          {
            kind: 'Concept',
            title: 'TTL and caching',
            body:
              `Every record has a TTL. Resolvers and clients cache it for that long, which is why DNS changes are not instant. A low TTL makes changes fast but increases query volume; a high TTL does the opposite.

Before a migration, lower the TTL well in advance, make the change, then raise it again. Plan for at least one old TTL to pass before assuming everyone sees the new value.`,
            code: {
              lang: 'text',
              text:
`$ dig example.com A
;; ANSWER SECTION:
example.com.  3600  IN  A  93.184.216.34

$ dig +short www.example.com
example.com.

$ dig @1.1.1.1 example.com MX`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'Your browser, OS, router and ISP may each cache DNS. “I changed it” does not mean the old answer is gone.'
            }
          },
          {
            kind: 'Concept',
            title: 'When DNS fails',
            body:
              `DNS failures look like slow page loads or “site cannot be reached”, not like HTTP errors. Check resolution first: <code>dig</code>, <code>nslookup</code> or <code>getent hosts</code>. If the name does not resolve, no amount of application debugging will help.

Encrypted DNS (DoH, DoT) protects queries from local snooping, but it also moves trust to the resolver. DNSSEC adds signatures so a resolver can verify that an answer was not forged.`,
            callout: {
              kind: 'tip',
              label: 'Debug order',
              text: 'Name → address → route → port → protocol. DNS is first because everything else assumes it worked.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'net-transport',
    num: '35',
    track: 'Computer Networks',
    title: 'Transport: TCP, UDP & QUIC',
    tier: 'Intermediate',
    blurb: 'Ports, handshakes, reliability, congestion control and the modern transport that runs over UDP.',
    lessons: [
      {
        id: 'net-transport/tcp',
        title: 'TCP: reliable streams',
        summary: 'The three-way handshake, sequence numbers, windows, retransmission and congestion control.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Handshake', '1 RTT'],
            ['Close', '4 segments'],
            ['Header', '20 bytes minimum'],
            ['Ports', '0–65535']
          ],
          note: 'TCP turns an unreliable packet network into an ordered byte stream — at the cost of round trips.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Ports and sockets',
            body:
              `IP delivers to a host. TCP delivers to a process, using ports. A connection is identified by the four-tuple: source IP, source port, destination IP, destination port.

Servers listen on well-known ports: HTTP 80, HTTPS 443, SSH 22, DNS 53. Clients use ephemeral ports, usually above 32768.`,
            code: {
              lang: 'text',
              text:
`$ ss -tulpn
State   Local Address:Port   Process
LISTEN  0.0.0.0:443          nginx
LISTEN  127.0.0.1:5432       postgres
ESTAB   10.0.0.5:51234       10.0.0.9:443`
            }
          },
          {
            kind: 'Concept',
            title: 'Handshake and teardown',
            body:
              `The client sends SYN, the server replies SYN-ACK, and the client sends ACK. That is one round trip before data can flow. TLS adds its own round trips on top unless the protocol combines them.

Closing takes four segments because each direction is closed independently. The side that closes first waits in TIME_WAIT so late packets are not confused with a new connection.`,
            viz: {
              type: 'flow',
              nodes: [
                { id: 'syn', label: 'SYN', kind: 'start' },
                { id: 'synack', label: 'SYN-ACK' },
                { id: 'ack', label: 'ACK' },
                { id: 'data', label: 'data flows', kind: 'end' }
              ],
              edges: [
                { from: 'syn', to: 'synack' },
                { from: 'synack', to: 'ack' },
                { from: 'ack', to: 'data' }
              ]
            }
          },
          {
            kind: 'Concept',
            title: 'Reliability and flow control',
            body:
              `TCP numbers every byte. The receiver acknowledges what it has, and the sender retransmits missing data after a timeout or duplicate ACKs. Reordering is fixed by the sequence numbers.

The receive window tells the sender how much data can be in flight. Flow control protects the receiver from being overwhelmed; congestion control protects the network.`,
            code: {
              lang: 'javascript',
              text:
`// TCP is a stream: message boundaries are not preserved
socket.write("hello");
socket.write("world");
// the peer may receive "helloworld" in one read

// length-prefix or delimit messages at the application layer
function frame(payload) {
  const body = Buffer.from(payload);
  const header = Buffer.alloc(4);
  header.writeUInt32BE(body.length, 0);
  return Buffer.concat([header, body]);
}`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'TCP does not preserve message boundaries. Your protocol must frame messages itself.'
            }
          },
          {
            kind: 'Concept',
            title: 'Congestion control',
            body:
              `TCP starts with a small congestion window and grows it: slow start, then congestion avoidance. Packet loss is treated as a signal to back off. Modern algorithms such as CUBIC and BBR tune this differently.

Congestion control is why a download speeds up after a slow start, and why packet loss hurts throughput even when bandwidth is available. It is also why long fat networks need window scaling.`,
            viz: {
              type: 'bars',
              items: [
                { label: 'slow start', value: 20, state: 'active' },
                { label: 'growth', value: 55 },
                { label: 'loss', value: 30 },
                { label: 'recovery', value: 70 }
              ],
              caption: 'The window grows until loss, then backs off and tries again.'
            }
          }
        ]
      },
      {
        id: 'net-transport/udp-quic',
        title: 'UDP, QUIC and choosing a transport',
        summary: 'When speed beats reliability, and why HTTP/3 moved to UDP.',
        minutes: 8,
        ref: {
          title: 'Key facts',
          complexity: [
            ['UDP header', '8 bytes'],
            ['No handshake', '0 RTT'],
            ['No ordering', 'app decides'],
            ['QUIC', 'UDP + TLS 1.3']
          ],
          note: 'UDP is a thin wrapper over IP. It gives you ports and checksums, and nothing else.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'What UDP does not do',
            body:
              `UDP sends a datagram with a source port, destination port, length and checksum. It does not connect, order, retransmit or manage congestion. A lost datagram is simply lost.

That sounds bad until you remember that some applications prefer a late packet to a stalled stream. A video call would rather drop one frame than wait for a retransmission.`,
            viz: {
              type: 'table',
              head: ['', 'TCP', 'UDP'],
              rows: [
                ['Connection', 'handshake', 'none'],
                ['Ordering', 'guaranteed', 'none'],
                ['Retransmission', 'yes', 'no'],
                ['Header', '20+ bytes', '8 bytes'],
                ['Use', 'web, SSH, files', 'DNS, calls, games']
              ],
              caption: 'Reliability is a feature. Sometimes you do not want it.'
            }
          },
          {
            kind: 'Concept',
            title: 'QUIC: reliability without head-of-line blocking',
            body:
              `QUIC runs over UDP and implements its own streams, reliability and congestion control. TLS 1.3 is built in, so the transport and crypto handshakes combine. Streams are independent, so one lost packet does not block every stream.

QUIC also supports connection migration: a phone switching from Wi-Fi to cellular can keep the connection alive because it is identified by a connection id, not the IP and port tuple.`,
            code: {
              lang: 'text',
              text:
`HTTP/1.1  →  one request at a time per connection
HTTP/2    →  multiplexed streams over one TCP connection
HTTP/3    →  multiplexed streams over QUIC (UDP)

TCP loss blocks all streams (head-of-line).
QUIC loss blocks only the affected stream.`
            }
          },
          {
            kind: 'Concept',
            title: 'Ports and firewalls',
            body:
              `UDP has no handshake, which makes it attractive to reflection attacks. Many networks block or rate-limit unfamiliar UDP. That is why QUIC falls back to TCP and why some corporate networks break HTTP/3.

DNS uses UDP for small queries and TCP for large responses or zone transfers. NTP uses UDP 123. Keep the port list handy when debugging.`,
            viz: {
              type: 'table',
              head: ['Service', 'Port', 'Transport'],
              rows: [
                ['DNS', '53', 'UDP + TCP'],
                ['DHCP', '67/68', 'UDP'],
                ['NTP', '123', 'UDP'],
                ['HTTP/3', '443', 'UDP (QUIC)'],
                ['HTTPS', '443', 'TCP'],
                ['SSH', '22', 'TCP']
              ],
              caption: 'The port number is where transport meets the application.'
            }
          },
          {
            kind: 'Concept',
            title: 'Choosing a transport',
            body:
              `Use TCP when correctness and ordering matter more than latency: APIs, databases, file transfer, SSH. Use UDP when the application can tolerate loss: live media, games, telemetry. Use QUIC when you want web-friendly reliability with less head-of-line blocking.

And measure. Packet loss, RTT and middlebox behaviour vary by network. The right transport in the lab can be the wrong one on a train.`,
            callout: {
              kind: 'tip',
              label: 'Interview answer',
              text: '“TCP for correctness, UDP for latency, QUIC when I want both and control the endpoints.”'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'net-web',
    num: '36',
    track: 'Computer Networks',
    title: 'Application Layer & Web',
    tier: 'Advanced',
    blurb: 'HTTP versions, caching, cookies, TLS, WebSockets and the protocols behind a modern web request.',
    lessons: [
      {
        id: 'net-web/http',
        title: 'HTTP and its versions',
        summary: 'Requests, status codes, keep-alive, multiplexing and the headers that control caching.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['HTTP/1.1', 'one request per connection'],
            ['HTTP/2', 'multiplexed streams'],
            ['HTTP/3', 'QUIC over UDP'],
            ['Cache', 'headers decide']
          ],
          note: 'HTTP is stateless. Cookies and tokens are how state is layered on top.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Request and response',
            body:
              `A request has a method, a path, headers and an optional body. A response has a status code, headers and an optional body. Methods carry semantics: GET reads, POST creates, PUT replaces, PATCH updates, DELETE removes.

Status codes group by meaning: 2xx success, 3xx redirect, 4xx client error, 5xx server error. Use them honestly; a 200 with <code>{ "error": ... }</code> breaks every client, cache and monitor.`,
            code: {
              lang: 'text',
              text:
`GET /api/users/42 HTTP/1.1
Host: api.example.com
Accept: application/json
Authorization: Bearer ...

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: private, max-age=60

{ "id": 42, "name": "Ada" }`
            }
          },
          {
            kind: 'Concept',
            title: 'From 1.1 to 3',
            body:
              `HTTP/1.1 keeps a connection open and sends one request at a time per connection, so browsers open several connections. HTTP/2 multiplexes many streams over one TCP connection and compresses headers, but a lost TCP packet still blocks all streams.

HTTP/3 moves to QUIC over UDP, so streams are independent. It also folds TLS into the transport handshake, reducing setup time.`,
            viz: {
              type: 'table',
              head: ['Version', 'Transport', 'Concurrency', 'Weakness'],
              rows: [
                ['HTTP/1.1', 'TCP', 'one request per connection', 'head-of-line'],
                ['HTTP/2', 'TCP', 'many streams', 'TCP head-of-line'],
                ['HTTP/3', 'QUIC/UDP', 'many streams', 'UDP blocking'],
                ['WebSocket', 'TCP', 'full duplex', 'stateful']
              ],
              caption: 'Each version removes a bottleneck and introduces an operational one.'
            }
          },
          {
            kind: 'Concept',
            title: 'Caching headers',
            body:
              `<code>Cache-Control</code> is the main lever: <code>max-age</code>, <code>no-store</code>, <code>no-cache</code>, <code>private</code>, <code>public</code>, <code>immutable</code>. <code>ETag</code> and <code>Last-Modified</code> enable conditional requests with <code>If-None-Match</code> and <code>If-Modified-Since</code>.

A 304 response reuses the cached body without sending it again. Hashing asset filenames and caching them for a year is the standard trick for static files.`,
            code: {
              lang: 'text',
              text:
`Cache-Control: public, max-age=31536000, immutable
ETag: "v42"

GET /app.a1b2c3.js
If-None-Match: "v42"
→ 304 Not Modified

Cache-Control: private, no-store
→ never store this response`
            },
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: '<code>no-cache</code> does not mean “do not cache”. It means “revalidate before using”. <code>no-store</code> means do not store.'
            }
          },
          {
            kind: 'Concept',
            title: 'Inspect it yourself',
            body:
              `The browser Network panel and <code>curl -v</code> show the real conversation: request headers, response headers, status, timing and TLS details. Most “API bugs” are visible there in seconds.

Check the status, then <code>Content-Type</code>, then caching headers, then the body. If a proxy is involved, <code>Via</code>, <code>X-Forwarded-For</code> and <code>Server-Timing</code> can tell you where the request went.`,
            code: {
              lang: 'text',
              text:
`$ curl -i https://api.example.com/health
HTTP/2 200
content-type: application/json
cache-control: no-store
server-timing: db;dur=12, cache;dur=1

$ curl -v https://example.com 2>&1 | less`
            }
          }
        ]
      },
      {
        id: 'net-web/tls-and-realtime',
        title: 'TLS, WebSockets and real-time APIs',
        summary: 'Certificates, handshakes, HTTPS errors, and the three ways to push data to a browser.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['TLS 1.3', '1 RTT'],
            ['Certificate', 'identity + key'],
            ['WebSocket', 'HTTP upgrade'],
            ['SSE', 'server → client']
          ],
          note: 'TLS gives you confidentiality, integrity and identity. It does not make a server trustworthy.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'What TLS proves',
            body:
              `TLS encrypts the connection and verifies that the server owns the certificate for the hostname. The certificate is signed by a certificate authority; the browser trusts a set of roots and follows the chain.

TLS 1.3 reduces the handshake to one round trip and removes older, weaker cipher suites. Session resumption and 0-RTT can make reconnects faster, at the cost of replay considerations.`,
            viz: {
              type: 'flow',
              nodes: [
                { id: 'hello', label: 'ClientHello', kind: 'start' },
                { id: 'server', label: 'ServerHello + cert' },
                { id: 'verify', label: 'Verify chain + keys' },
                { id: 'app', label: 'Encrypted HTTP', kind: 'end' }
              ],
              edges: [
                { from: 'hello', to: 'server' },
                { from: 'server', to: 'verify' },
                { from: 'verify', to: 'app' }
              ]
            }
          },
          {
            kind: 'Concept',
            title: 'HTTPS errors are specific',
            body:
              `“Certificate expired” means the validity window passed. “Name mismatch” means the certificate does not cover the hostname. “Untrusted issuer” means the chain does not reach a trusted root. “Self-signed” means exactly that.

SNI lets one IP serve many hostnames by sending the requested name during the handshake. HSTS tells browsers to refuse plain HTTP for a domain after the first visit.`,
            code: {
              lang: 'text',
              text:
`$ openssl s_client -connect example.com:443 -servername example.com

# expiry and subject
$ echo | openssl s_client -connect example.com:443 2>/dev/null \
  | openssl x509 -noout -dates -subject -issuer`
            }
          },
          {
            kind: 'Concept',
            title: 'Polling, SSE and WebSockets',
            body:
              `Short polling asks repeatedly; simple but wasteful. Long polling holds a request open until there is data. Server-Sent Events keep one HTTP response open and stream text events one way. WebSockets upgrade an HTTP connection to a full-duplex framed channel.

Use SSE for notifications and live feeds where only the server speaks. Use WebSockets for chat, collaboration and games where both sides send frequently.`,
            viz: {
              type: 'table',
              head: ['Technique', 'Direction', 'Best for', 'Cost'],
              rows: [
                ['Polling', 'client → server', 'simple status', 'wasted requests'],
                ['Long polling', 'server → client', 'rare updates', 'held connections'],
                ['SSE', 'server → client', 'feeds, notifications', 'one-way only'],
                ['WebSocket', 'both', 'chat, games', 'stateful servers']
              ],
              caption: 'Pick the smallest mechanism that solves the interaction.'
            },
            code: {
              lang: 'javascript',
              text:
`// server-sent events
const events = new EventSource("/api/updates");
events.onmessage = (event) => {
  render(JSON.parse(event.data));
};

// websocket
const socket = new WebSocket("wss://api.example.com/chat");
socket.addEventListener("open", () => {
  socket.send(JSON.stringify({ type: "join", room: "42" }));
});
socket.addEventListener("message", (event) => {
  handle(JSON.parse(event.data));
});`
            }
          },
          {
            kind: 'Concept',
            title: 'HTTP/2, gRPC and API shape',
            body:
              `gRPC uses HTTP/2 streams and protocol buffers, giving typed contracts, compact payloads and bidirectional streaming. It is excellent between services you control, and awkward in browsers without a proxy.

REST remains the default for public APIs: resources, HTTP semantics, cacheable GETs. GraphQL lets clients ask for exactly the fields they need, at the cost of query complexity and caching. Choose by the consumer, not by fashion.`,
            callout: {
              kind: 'tip',
              label: 'Rule',
              text: 'Public and cacheable → REST. Internal and high-volume → gRPC. Client-shaped queries → GraphQL.'
            }
          }
        ]
      }
    ]
  },

  {
    id: 'net-security',
    num: '37',
    track: 'Computer Networks',
    title: 'Security, Cloud & Operations',
    tier: 'Advanced',
    blurb: 'Firewalls, VPNs, DDoS, VPCs, CDNs and the command-line toolkit for diagnosing a real network.',
    lessons: [
      {
        id: 'net-security/firewalls-and-attacks',
        title: 'Firewalls, VPNs and attacks',
        summary: 'Stateful filtering, proxies, zero trust, DDoS and the network attacks worth knowing by name.',
        minutes: 9,
        ref: {
          title: 'Key facts',
          complexity: [
            ['Security group', 'stateful'],
            ['ACL', 'stateless'],
            ['VPN', 'encrypted tunnel'],
            ['DDoS', 'volumetric or L7']
          ],
          note: 'Network security is least privilege plus visibility. If you cannot see the traffic, you cannot defend it.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'Firewalls and security groups',
            body:
              `A stateless ACL checks every packet independently. A stateful firewall remembers established connections and allows return traffic automatically. Cloud security groups are stateful; network ACLs are usually stateless.

Default deny, then open only the ports and sources you need. A database should accept traffic from the application subnet, not from the internet.`,
            code: {
              lang: 'text',
              text:
`# stateful cloud security group (conceptual)
ingress 443 from 0.0.0.0/0     → load balancer
ingress 8080 from app-subnet   → app
ingress 5432 from app-subnet   → database
egress  all to 0.0.0.0/0       → outbound`
            }
          },
          {
            kind: 'Concept',
            title: 'Proxies, VPNs and zero trust',
            body:
              `A forward proxy represents clients; a reverse proxy represents servers. Both can terminate TLS, filter, cache and log. A VPN encrypts traffic between a device and a network, making a remote machine appear inside the private network.

Zero trust drops the idea that “inside” is safe. Every request is authenticated and authorised, and services are reached through identity-aware proxies rather than a flat trusted LAN.`,
            viz: {
              type: 'table',
              head: ['Control', 'Protects', 'Blind spot'],
              rows: [
                ['Firewall', 'ports and sources', 'allowed malicious traffic'],
                ['WAF', 'HTTP patterns', 'logic flaws'],
                ['VPN', 'transport to network', 'compromised device'],
                ['Zero trust', 'per-request access', 'misconfigured policy']
              ],
              caption: 'Each control covers one layer. None covers the application’s logic.'
            }
          },
          {
            kind: 'Concept',
            title: 'DDoS and rate limits',
            body:
              `Volumetric attacks flood bandwidth. Protocol attacks exhaust connection state. Application-layer attacks send expensive requests that look legitimate. A big botnet can do all three.

Mitigation is layered: anycast absorbs volume, a CDN caches, a WAF filters patterns, rate limits cap per-client work, and autoscaling buys time. Never rely on a single control.`,
            callout: {
              kind: 'gotcha',
              label: 'Gotcha',
              text: 'A rate limit keyed only by IP fails behind NAT and against distributed bots. Combine IP, account and behaviour signals.'
            }
          },
          {
            kind: 'Concept',
            title: 'Attacks worth naming',
            body:
              `Spoofing fakes a source address. ARP or DNS poisoning redirects traffic by lying about identity. On-path (MITM) attacks intercept traffic that is not authenticated. SYN floods exhaust connection tables. Replay attacks resend captured requests.

Defences are boring and effective: TLS everywhere, certificate validation, DNSSEC where available, ingress filtering, connection limits, and short-lived credentials.`,
            viz: {
              type: 'table',
              head: ['Attack', 'Mechanism', 'Defence'],
              rows: [
                ['Spoofing', 'fake source', 'ingress filtering, auth'],
                ['ARP poisoning', 'fake MAC mapping', 'dynamic ARP inspection'],
                ['MITM', 'intercept traffic', 'TLS + cert pinning'],
                ['SYN flood', 'half-open connections', 'SYN cookies, limits'],
                ['Replay', 'resend request', 'nonces, timestamps'],
                ['DNS poisoning', 'forged answer', 'DNSSEC, encrypted DNS']
              ],
              caption: 'Know the mechanism, and the defence usually follows.'
            }
          }
        ]
      },
      {
        id: 'net-security/cloud-and-tools',
        title: 'Cloud networking and troubleshooting',
        summary: 'VPCs, route tables, CDNs, and a layered method with ping, dig, curl, ss and tcpdump.',
        minutes: 10,
        ref: {
          title: 'Key facts',
          complexity: [
            ['VPC', 'isolated network'],
            ['Public subnet', 'route to IGW'],
            ['Private subnet', 'route via NAT'],
            ['Debug order', 'name → port → app']
          ],
          note: 'Cloud networking is ordinary networking with an API and a lot of hidden defaults.'
        },
        steps: [
          {
            kind: 'Concept',
            title: 'VPCs, subnets and routes',
            body:
              `A VPC is an isolated IP range. Subnets divide it across availability zones. A public subnet has a route to an internet gateway; a private subnet reaches the internet through a NAT gateway for outbound-only traffic.

Security groups attach to resources and are stateful. Route tables decide where packets go. Most “cannot connect” incidents are one of: wrong subnet, missing route, security group, or the service listening on localhost only.`,
            viz: {
              type: 'graph',
              width: 460,
              height: 180,
              nodes: [
                { id: 'net', label: 'internet', x: 50, y: 90 },
                { id: 'igw', label: 'IGW', x: 145, y: 90 },
                { id: 'pub', label: 'public subnet', x: 270, y: 45 },
                { id: 'nat', label: 'NAT', x: 270, y: 135 },
                { id: 'priv', label: 'private subnet', x: 400, y: 135, state: 'active' }
              ],
              edges: [
                ['net', 'igw'],
                ['igw', 'pub'],
                ['priv', 'nat'],
                ['nat', 'igw']
              ],
              caption: 'Public subnets are reachable inbound. Private subnets go out through NAT.'
            }
          },
          {
            kind: 'Concept',
            title: 'CDNs and edge routing',
            body:
              `A CDN caches content close to users and terminates TLS at the edge. Anycast sends each user to the nearest PoP, and the CDN keeps a long-lived connection back to your origin.

Route policies matter: latency-based routing, geolocation, weighted splits and failover. A health check that removes a bad region is worth more than a perfect dashboard.`,
            code: {
              lang: 'text',
              text:
`user → nearest CDN PoP
  ├─ cache hit  → response from edge
  └─ cache miss → origin (shield / tiered cache)
                   └─ load balancer → app → database`
            }
          },
          {
            kind: 'Concept',
            title: 'A layered troubleshooting method',
            body:
              `Go bottom-up and stop at the first failure. Can you resolve the name? Can you reach the IP? Is the port open? Does TLS complete? Does the application answer? Logs and captures confirm what the commands suggest.

Do not change three things at once. A network problem with multiple simultaneous fixes teaches you nothing.`,
            viz: {
              type: 'table',
              head: ['Question', 'Command', 'Failure looks like'],
              rows: [
                ['Does the name resolve?', 'dig host', 'NXDOMAIN, timeout'],
                ['Is the host reachable?', 'ping host', 'no reply'],
                ['Which path?', 'traceroute host', 'stops at a hop'],
                ['Is the port open?', 'nc -vz host 443', 'refused, timeout'],
                ['What does HTTP say?', 'curl -v', 'status, headers, TLS'],
                ['What is listening?', 'ss -tulpn', 'no process'],
                ['What is on the wire?', 'tcpdump -i any port 443', 'retransmits, RST']
              ],
              caption: 'Each row answers one question. Stop when the answer is wrong.'
            }
          },
          {
            kind: 'Concept',
            title: 'Capture, measure, then fix',
            body:
              `A packet capture is ground truth. <code>tcpdump</code> shows retransmissions, resets and DNS queries that logs never mention. Filter narrowly: by host, port or protocol.

Then close the loop with observability: latency percentiles, error rate, saturation and dependency health. A network incident is not over when ping works; it is over when the SLO is back within budget.`,
            code: {
              lang: 'text',
              text:
`# capture only this host and port
$ tcpdump -i any -nn host 93.184.216.34 and port 443 -c 50

# connections and listening ports
$ ss -tan state established
$ ss -tulpn

# full HTTP exchange
$ curl -v --http2 https://example.com/health`
            },
            callout: {
              kind: 'tip',
              label: 'Incident habit',
              text: 'Write the timeline as you go: what changed, what you saw, what you ruled out. It becomes the postmortem.'
            }
          }
        ]
      }
    ]
  }
);
