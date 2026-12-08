import { b, M, Q, T, type Teaching } from './teaching-types';

// Network track, fundamentals (n01, n16, n17, n02, n13, n03, n14, n15).
export const teachingNetworkA: Record<string, Teaching> = {
  n01: {
    analogy: b(
      'Sending data is like posting a parcel inside an envelope inside a box. The innermost note says which person should open it (port). The envelope carries the final street address (IP). The outer box carries a label for the next courier only (MAC), and every courier swaps that outer label for the next leg.',
      '发送数据就像寄一个层层包装的包裹：最里面的便条写着交给谁拆（端口），信封上写着最终的街道地址（IP），最外层的箱子只贴着下一位快递员的标签（MAC）。每换一位快递员，最外层标签就换一张。',
    ),
    terms: [
      T('Encapsulation', '封装', 'Each layer adds its own header around the data before handing it down.', '每一层在把数据交给下一层前，在外面加上自己的头部信息。'),
      T('Default gateway', '默认网关', 'The router a host sends traffic to when the destination is outside its own subnet.', '目的地不在本子网时，主机把流量交给的那台路由器。'),
      T('Hop', '跳', 'One forwarding step through a router on the way to the destination.', '数据在去往目的地途中经过一台路由器的一次转发。'),
    ],
    mistakes: [
      M('A switch and a router do the same job.', '交换机和路由器做的是同一件事。',
        'A switch forwards frames inside one network by MAC address; a router moves packets between networks by IP address.', '交换机按 MAC 地址在同一网络内转发帧；路由器按 IP 地址在不同网络之间转发包。'),
      M('The MAC address stays the same all the way to the server.', 'MAC 地址会一路不变地送到服务器。',
        'The MAC header is rebuilt at every router. Only the IP addresses normally stay the same end to end (unless NAT rewrites them).', '每经过一台路由器，MAC 头都会重写；通常只有 IP 地址端到端保持不变（除非经过 NAT）。'),
      M('A ping timeout means the network is down.', 'ping 不通就说明网络断了。',
        'Many devices block or rate-limit ICMP. A timeout is a clue to check further, not proof of an outage.', '很多设备会屏蔽或限速 ICMP。超时只是需要继续检查的线索，不是断网的证据。'),
    ],
    quiz: [
      Q('Which layer adds the port number that identifies the receiving program?', '哪一层加上用于识别接收程序的端口号？',
        [['Link layer', '链路层'], ['Transport layer', '传输层'], ['Network layer', '网络层']], 1,
        'TCP and UDP at the transport layer carry source and destination ports.', '传输层的 TCP 和 UDP 头部携带源端口和目的端口。'),
      Q('A laptop sends to a server in another city. Whose MAC address is the destination on the first frame?', '笔记本访问另一座城市的服务器，第一帧的目的 MAC 是谁的？',
        [['The default gateway’s', '默认网关的'], ['The server’s', '服务器的'], ['The laptop’s own', '笔记本自己的']], 0,
        'The first frame only needs to reach the next hop, which is the gateway.', '第一帧只需送到下一跳，也就是默认网关。'),
    ],
  },
  n16: {
    analogy: b(
      'Bandwidth is how many lanes a motorway has. Delay is how long one car takes to drive the route. Packet loss is the share of cars that never arrive. Adding lanes does not make a single car arrive sooner.',
      '带宽像高速公路有几条车道，延迟像一辆车开完全程要多久，丢包像有多少辆车没到终点。多修几条车道，并不能让单独一辆车更早到达。',
    ),
    terms: [
      T('Throughput', '吞吐量', 'The data rate you actually achieve, usually lower than the link’s bandwidth.', '实际测到的数据速率，通常低于链路标称带宽。'),
      T('RTT (round-trip time)', '往返时间（RTT）', 'Time from sending a request until its reply arrives.', '从发出请求到收到回应所用的时间。'),
      T('Bit vs byte', '比特与字节', 'One byte is 8 bits. Network speeds use bits per second (Mb/s); file sizes usually use bytes (MB).', '1 字节 = 8 比特。网速通常用比特每秒（Mb/s），文件大小通常用字节（MB）。'),
    ],
    mistakes: [
      M('A 100 Mb/s plan downloads 100 MB every second.', '100 Mb/s 的宽带每秒能下载 100 MB。',
        'Divide by 8: 100 Mb/s is at most about 12.5 MB/s before overhead.', '要除以 8：100 Mb/s 最多约 12.5 MB/s，实际还会扣掉协议开销。'),
      M('More bandwidth always fixes a slow app.', '加带宽就能解决应用慢的问题。',
        'If each request waits on a long round trip or a slow server, extra bandwidth changes little.', '如果每次请求都在等很长的往返或很慢的服务器，加带宽作用不大。'),
      M('2% loss on one ping test describes the whole link.', '一次 ping 测出 2% 丢包，就代表整条链路的情况。',
        'Record the sample size, time and endpoints. A small sample or one busy endpoint can mislead.', '要记录样本数量、时间和两端设备。样本太少或某一端繁忙都可能误导结论。'),
    ],
    quiz: [
      Q('A 40 MB file transfers at a steady 80 Mb/s. About how long does it take?', '40 MB 文件以稳定的 80 Mb/s 传输，大约需要多久？',
        [['0.5 seconds', '0.5 秒'], ['2 seconds', '2 秒'], ['4 seconds', '4 秒']], 2,
        '40 × 8 = 320 megabits; 320 ÷ 80 = 4 seconds.', '40 × 8 = 320 兆比特，320 ÷ 80 = 4 秒。'),
      Q('Users complain each click waits half a second, though big downloads are fast. What should you measure first?', '用户反映每次点击都要等半秒，但大文件下载很快。应先测什么？',
        [['Round-trip time per request', '每次请求的往返时间'], ['Cable colour', '网线颜色'], ['Maximum link bandwidth only', '只看链路最大带宽']], 0,
        'Fast bulk transfer with slow small requests points to delay, not capacity.', '大文件快、小请求慢，说明问题在延迟而不是容量。'),
    ],
  },
  n17: {
    analogy: b(
      'A PoE switch is like a power strip with a strict wattage limit, where every socket also carries a data line. If the strip has already handed out most of its watts, a new camera gets refused, even with a perfect cable.',
      'PoE 交换机像一个有总功率上限的插线板，每个插座同时还接着数据线。插线板的瓦数已经快分完时，新接的摄像头即使网线完好也会被拒绝供电。',
    ),
    terms: [
      T('PSE / PD', 'PSE / PD', 'Power sourcing equipment (the switch) and powered device (the camera, phone or access point).', '供电设备（交换机）与受电设备（摄像头、电话、无线 AP）。'),
      T('Power budget', '供电预算', 'The total watts a switch can deliver across all PoE ports.', '交换机所有 PoE 端口合计能输出的总瓦数。'),
      T('PoE class', 'PoE 等级', 'A negotiated level telling the switch how much power the device may draw.', '设备与交换机协商的功率等级，告诉交换机它可能需要多少电。'),
    ],
    mistakes: [
      M('A camera offline in the recorder means the cable is broken.', '录像机显示摄像头离线，就说明网线坏了。',
        'Power, link and video are separate. Check the port’s PoE state and link before replacing anything.', '供电、链路和视频是三件事。先查端口供电状态和链路，再决定是否换线。'),
      M('Cat6 cable guarantees the camera gets power.', '换成 Cat6 线就一定能供上电。',
        'The switch must still have watts left in its budget and grant the request.', '交换机仍要有剩余预算，并同意这个端口的供电请求。'),
      M('Swapping cable and port together is a fast test.', '同时换线又换端口，测得更快。',
        'Change one thing at a time, or you cannot tell which change mattered.', '一次只改一个变量，否则无法判断到底是哪项起了作用。'),
    ],
    quiz: [
      Q('A switch has a 120 W budget with 110 W allocated. A camera requests 15 W. What is likely?', '交换机总预算 120 W，已分配 110 W，摄像头申请 15 W。最可能发生什么？',
        [['It is powered normally', '正常供电'], ['The request is denied for lack of power', '因功率不足被拒绝'], ['The cable overheats', '网线过热']], 1,
        'Only 10 W remain, less than the 15 W requested.', '只剩 10 W，少于申请的 15 W。'),
      Q('Which command on a supported Catalyst switch shows per-port PoE state?', '在支持的 Catalyst 交换机上，哪条命令显示各端口的 PoE 状态？',
        [['show power inline', 'show power inline'], ['show ip route', 'show ip route'], ['show clock', 'show clock']], 0,
        'show power inline reports power state and allocation per port.', 'show power inline 会显示每个端口的供电状态和分配功率。'),
    ],
  },
  n02: {
    analogy: b(
      'An IP address with a prefix is like a street name plus a house number. The /26 decides how much of the address is the street (network) and how much is the house number (host). Houses on the same street can visit each other directly; other streets need the gateway.',
      '带前缀的 IP 地址就像“街道名 + 门牌号”。/26 决定地址里多少位是街道（网络部分）、多少位是门牌（主机部分）。同一条街的住户可以直接串门，去别的街就要经过网关。',
    ),
    terms: [
      T('Prefix length (/n)', '前缀长度（/n）', 'How many leading bits identify the network.', '地址开头有多少位用来表示网络。'),
      T('Broadcast address', '广播地址', 'The last address in an IPv4 subnet, used to reach every host in it.', 'IPv4 子网中的最后一个地址，用于发给子网内所有主机。'),
      T('Block size', '地址块大小', 'How many addresses one subnet contains, e.g. 64 for a /26.', '一个子网包含的地址数，例如 /26 是 64 个。'),
    ],
    mistakes: [
      M('A /26 has 64 usable host addresses.', '/26 有 64 个可用主机地址。',
        'It has 64 addresses, but the network and broadcast addresses leave 62 for hosts.', '它有 64 个地址，但扣掉网络地址和广播地址，主机可用 62 个。'),
      M('Private addresses like 192.168.x.x are automatically safe.', '192.168.x.x 这种私网地址天然安全。',
        'Private addressing only avoids Internet routing; you still need firewalls and access rules.', '私网地址只是不在互联网上路由，仍然需要防火墙和访问策略。'),
      M('The gateway must always be the first address.', '网关一定要是第一个地址。',
        'It is a common convention, not a rule. Any usable host address can be the gateway if it is documented.', '这只是常见习惯，不是规定。任何可用主机地址都能当网关，只要记录清楚。'),
    ],
    quiz: [
      Q('What is the broadcast address of 10.1.1.130/25?', '10.1.1.130/25 的广播地址是？',
        [['10.1.1.127', '10.1.1.127'], ['10.1.1.128', '10.1.1.128'], ['10.1.1.255', '10.1.1.255']], 2,
        'A /25 block is 128 addresses. .130 sits in .128–.255, so broadcast is .255.', '/25 地址块是 128 个。.130 在 .128–.255 范围内，广播地址是 .255。'),
      Q('You need about 50 hosts in one subnet. What is the smallest prefix that fits?', '一个子网需要约 50 台主机，最小合适的前缀是？',
        [['/27', '/27'], ['/26', '/26'], ['/24', '/24']], 1,
        'A /27 gives 30 hosts; a /26 gives 62, the smallest that fits 50.', '/27 只有 30 个可用主机，/26 有 62 个，是能容纳 50 台的最小前缀。'),
    ],
  },
  n13: {
    analogy: b(
      'ARP is like shouting in an office: “Whoever has desk number 10.11, please raise your hand.” Only that person answers, and you note their face (MAC) so you do not have to shout next time.',
      'ARP 就像在办公室里喊一声：“工位 10.11 的同事请举手。”只有那个人回应，你记下他的样子（MAC），下次就不用再喊了。',
    ),
    terms: [
      T('MAC address table', 'MAC 地址表', 'A switch’s map of which MAC address was seen on which port and VLAN.', '交换机记录“哪个 MAC 出现在哪个端口和 VLAN”的表。'),
      T('ARP cache', 'ARP 缓存', 'A host’s memory of IPv4-to-MAC mappings it has already resolved.', '主机已解析过的 IPv4 到 MAC 的对应记录。'),
      T('Flooding', '泛洪', 'Sending a frame out of all other ports in the VLAN when the destination is unknown or broadcast.', '目的未知或广播时，把帧从同一 VLAN 的其他所有端口发出去。'),
    ],
    mistakes: [
      M('Switches learn from the destination MAC.', '交换机是从目的 MAC 学习的。',
        'Switches learn from the source MAC of incoming frames and forward using the destination MAC.', '交换机从收到的帧的源 MAC 学习，用目的 MAC 转发。'),
      M('A host ARPs for the remote server’s IP address.', '主机会对远端服务器的 IP 发 ARP。',
        'For remote destinations the host ARPs for its gateway, the next hop.', '目的地在远端时，主机 ARP 的是下一跳网关的地址。'),
      M('IPv6 uses ARP too.', 'IPv6 也用 ARP。',
        'IPv6 uses Neighbor Discovery over ICMPv6 instead.', 'IPv6 改用基于 ICMPv6 的邻居发现（ND）。'),
    ],
    quiz: [
      Q('A switch receives a frame for a MAC it has never seen. What does it normally do?', '交换机收到发往一个从未见过的 MAC 的帧，通常会怎么做？',
        [['Drops it', '直接丢弃'], ['Floods it in that VLAN', '在该 VLAN 内泛洪'], ['Sends it to the router only', '只发给路由器']], 1,
        'Unknown unicast is flooded to other forwarding ports in the same VLAN.', '未知单播会泛洪到同一 VLAN 的其他转发端口。'),
      Q('Where does a Windows PC keep its IPv4-to-MAC mappings?', 'Windows 电脑把 IPv4 到 MAC 的对应关系存在哪里？',
        [['ARP cache (arp -a)', 'ARP 缓存（arp -a）'], ['DNS cache', 'DNS 缓存'], ['Routing table', '路由表']], 0,
        'arp -a lists the ARP cache entries.', 'arp -a 会列出 ARP 缓存中的条目。'),
    ],
  },
  n03: {
    analogy: b(
      'Joining a network is like checking into a hotel. DHCP is the front desk that gives you a room number and the hotel map. DNS is the phone directory that turns a name into a room number. TCP is a phone call with confirmations; UDP is dropping notes under doors.',
      '接入网络就像入住酒店：DHCP 是前台，给你房号和酒店地图；DNS 是电话簿，把名字换成房号；TCP 像有来有回的电话，UDP 像往门缝里塞纸条。',
    ),
    terms: [
      T('DHCP lease', 'DHCP 租约', 'An address lent to a client for a limited time, with options like gateway and DNS.', '借给客户端、有时间限制的地址，同时附带网关、DNS 等选项。'),
      T('TTL (DNS)', 'TTL（DNS）', 'How long a resolver may cache an answer before asking again.', '解析器可以缓存一条答案多久，到期后再重新查询。'),
      T('Three-way handshake', '三次握手', 'SYN, SYN-ACK, ACK: how TCP sets up a connection.', 'SYN、SYN-ACK、ACK：TCP 建立连接的过程。'),
    ],
    mistakes: [
      M('If I can ping the IP, DNS must be fine.', '能 ping 通 IP，DNS 就一定没问题。',
        'Reachability and name resolution are separate. Query DNS directly to check it.', '可达和名字解析是两回事，要直接查询 DNS 来确认。'),
      M('UDP means the application is unreliable.', '用 UDP 就意味着应用不可靠。',
        'Apps can add their own reliability on UDP; QUIC, used by HTTP/3, does exactly that.', '应用可以在 UDP 上自己实现可靠传输，HTTP/3 使用的 QUIC 就是这样。'),
      M('Changing a DNS record takes effect everywhere immediately.', '修改 DNS 记录后会立刻全网生效。',
        'Resolvers keep cached answers until the TTL expires.', '各地解析器会一直用缓存的答案，直到 TTL 到期。'),
    ],
    quiz: [
      Q('Which DNS record type maps a name to an IPv6 address?', '哪种 DNS 记录把名字映射到 IPv6 地址？',
        [['A', 'A'], ['CNAME', 'CNAME'], ['AAAA', 'AAAA']], 2,
        'AAAA is for IPv6; A is for IPv4; CNAME points to another name.', 'AAAA 对应 IPv6，A 对应 IPv4，CNAME 指向另一个名字。'),
      Q('What is the usual order of a first DHCPv4 exchange?', '首次 DHCPv4 交互的常见顺序是？',
        [['Discover, Offer, Request, ACK', 'Discover、Offer、Request、ACK'], ['Request, Offer, Discover, ACK', 'Request、Offer、Discover、ACK'], ['SYN, SYN-ACK, ACK', 'SYN、SYN-ACK、ACK']], 0,
        'The client discovers, the server offers, the client requests and the server acknowledges.', '客户端发现、服务器提供、客户端请求、服务器确认。'),
    ],
  },
  n14: {
    analogy: b(
      'A packet capture is like CCTV footage of one doorway. It shows only what passed that door, and a display filter is like fast-forwarding to one person: the rest of the footage is still on the tape.',
      '抓包就像某一道门口的监控录像：只能看到经过这道门的人。显示过滤器像只看某个人的片段，其余录像仍然完整保存在带子里。',
    ),
    terms: [
      T('Capture filter', '捕获过滤器', 'Decides which packets are saved at all.', '决定哪些包会被保存下来。'),
      T('Display filter', '显示过滤器', 'Hides packets from view without deleting them, e.g. tcp.port == 443.', '只隐藏不显示的包，并不删除，例如 tcp.port == 443。'),
      T('Capture point', '抓包位置', 'The interface or device where the capture was taken; it limits what you can see.', '在哪个接口或设备上抓的包，它决定你能看到什么。'),
    ],
    mistakes: [
      M('Clearing a display filter loses packets.', '清除显示过滤器会丢失数据包。',
        'Display filters only change the view; the saved capture is untouched.', '显示过滤器只改变视图，保存的抓包文件不受影响。'),
      M('No reply in my capture means the server never answered.', '抓包里没有回应，说明服务器根本没回。',
        'The reply may have taken a different path or been dropped before your capture point.', '回应可能走了别的路径，或在到达抓包位置之前就被丢弃了。'),
      M('It is fine to capture any network you can reach.', '能连上的网络都可以随便抓包。',
        'Capture only on networks you own or are authorised to inspect; captures can hold private data.', '只在自己拥有或获准检查的网络上抓包，抓包内容可能包含隐私数据。'),
    ],
    quiz: [
      Q('Which display filter shows only packets with the SYN flag set?', '哪个显示过滤器只显示设置了 SYN 标志的包？',
        [['tcp.flags.syn == 1', 'tcp.flags.syn == 1'], ['dns', 'dns'], ['ip.addr == 0', 'ip.addr == 0']], 0,
        'tcp.flags.syn == 1 matches SYN and SYN/ACK packets.', 'tcp.flags.syn == 1 会匹配 SYN 和 SYN/ACK 包。'),
      Q('In a normal handshake, which packet does the server send?', '正常握手中，服务器发送的是哪个包？',
        [['SYN', 'SYN'], ['SYN/ACK', 'SYN/ACK'], ['FIN', 'FIN']], 1,
        'Client sends SYN, server replies SYN/ACK, client finishes with ACK.', '客户端发 SYN，服务器回 SYN/ACK，客户端再发 ACK 完成握手。'),
    ],
  },
  n15: {
    analogy: b(
      'Opening an HTTPS site is like visiting a bank branch. DNS finds the address, TCP gets you through the door, TLS checks the staff ID badge (certificate) and then you make your request at the counter (HTTP). A failure at each step feels different.',
      '打开 HTTPS 网站就像去银行办事：DNS 找到地址，TCP 让你进门，TLS 核对工作人员的工牌（证书），最后在柜台提出请求（HTTP）。每一步出错的表现都不一样。',
    ),
    terms: [
      T('TLS handshake', 'TLS 握手', 'Client and server agree on keys and the client verifies the server certificate.', '客户端和服务器协商密钥，客户端验证服务器证书。'),
      T('Certificate chain', '证书链', 'The path from the server certificate through intermediates to a trusted root.', '从服务器证书经过中间证书一直到可信根证书的链条。'),
      T('Status code', '状态码', 'The HTTP server’s numeric answer, e.g. 200 OK, 404 Not Found, 503 Unavailable.', 'HTTP 服务器返回的数字结果，例如 200、404、503。'),
    ],
    mistakes: [
      M('A 404 means the network is broken.', '出现 404 说明网络坏了。',
        'A 404 is an HTTP answer: the connection and TLS worked, but the resource was not found.', '404 是 HTTP 的回应：连接和 TLS 都成功了，只是没找到资源。'),
      M('A certificate error is always the server’s fault.', '证书错误一定是服务器的问题。',
        'A wrong client clock, an intercepting proxy or a missing intermediate can also cause it.', '客户端时钟错误、中间代理拦截、缺少中间证书都可能导致证书错误。'),
      M('Certificates last for years, so renewal can be manual.', '证书能用好几年，手动续期就行。',
        'Public certificates now last at most 200 days and will drop to 47 days by 2029; automate renewal.', '公开证书现在最长 200 天，2029 年将降到 47 天，续期应自动化。'),
    ],
    quiz: [
      Q('The browser says the certificate name does not match. Which stage failed?', '浏览器提示证书名称不匹配，是哪个阶段失败？',
        [['DNS lookup', 'DNS 查询'], ['TLS validation', 'TLS 验证'], ['HTTP response', 'HTTP 响应']], 1,
        'Name checking happens while validating the certificate during TLS.', '核对名称发生在 TLS 阶段验证证书时。'),
      Q('From 15 March 2026, what is the maximum lifetime of a new public TLS certificate?', '2026 年 3 月 15 日起，新签发的公开 TLS 证书最长有效期是？',
        [['398 days', '398 天'], ['200 days', '200 天'], ['47 days', '47 天']], 1,
        'CA/Browser Forum ballot SC-081 set 200 days from March 2026, 100 days from 2027 and 47 days from 2029.', 'CA/Browser Forum 的 SC-081 决议规定：2026 年 3 月起 200 天，2027 年起 100 天，2029 年起 47 天。'),
    ],
  },
};
