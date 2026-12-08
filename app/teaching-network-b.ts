import { b, M, Q, T, type Teaching } from './teaching-types';

// Network track, intermediate to professional (n04–n12, n18, n19).
export const teachingNetworkB: Record<string, Teaching> = {
  n04: {
    analogy: b(
      'VLANs are like separate floors in one building: people on the same floor talk freely, but going to another floor needs the lift (a router). A trunk is the lift shaft that carries every floor. STP is the rule that closes some corridors so people cannot walk in circles forever.',
      'VLAN 像同一栋楼里的不同楼层：同层的人可以直接交谈，去别的楼层要坐电梯（路由器）。Trunk 是承载所有楼层的电梯井。STP 是一条规则，关掉部分走廊，避免人永远绕圈走。',
    ),
    terms: [
      T('Access port', 'Access 端口', 'A switch port that belongs to one VLAN, usually for an end device.', '只属于一个 VLAN 的交换机端口，通常接终端设备。'),
      T('802.1Q tag', '802.1Q 标签', 'A 4-byte field added on a trunk to mark which VLAN a frame belongs to.', '在 Trunk 上为帧加上的 4 字节字段，标明它属于哪个 VLAN。'),
      T('Root bridge', '根桥', 'The switch STP elects as the reference point; all paths are calculated towards it.', 'STP 选出的参考交换机，所有路径都朝它计算。'),
    ],
    mistakes: [
      M('VLANs alone are a security policy.', '划分 VLAN 本身就是安全策略。',
        'VLANs separate broadcast domains. Control between them still needs ACLs or a firewall.', 'VLAN 只是分隔广播域，它们之间的访问控制仍需 ACL 或防火墙。'),
      M('Turning off STP fixes a blocked port.', '关掉 STP 就能解决端口被阻塞的问题。',
        'The block prevents a loop. Disabling STP can melt the network with a broadcast storm.', '阻塞是为了防环路。关闭 STP 可能引发广播风暴，让整个网络瘫痪。'),
      M('Any switch can be root; it does not matter.', '哪台交换机当根桥都无所谓。',
        'Pick the root deliberately (usually a core switch) so traffic takes sensible paths.', '应有意选择根桥（通常是核心交换机），让流量走合理的路径。'),
    ],
    quiz: [
      Q('Two PCs in different VLANs cannot reach each other. What is usually missing?', '两台在不同 VLAN 的电脑互相访问不了，通常缺少什么？',
        [['A longer cable', '更长的网线'], ['Layer 3 routing between the VLANs', 'VLAN 之间的三层路由'], ['A new MAC address', '新的 MAC 地址']], 1,
        'Inter-VLAN traffic needs a router subinterface or an SVI on a Layer 3 switch.', 'VLAN 间通信需要路由器子接口或三层交换机的 SVI。'),
      Q('Why do Ethernet loops cause storms while IP loops eventually stop?', '为什么以太网环路会造成风暴，而 IP 环路最终会停止？',
        [['Ethernet frames have no TTL', '以太网帧没有 TTL'], ['IP is slower', 'IP 更慢'], ['Switches have no memory', '交换机没有内存']], 0,
        'IP packets expire when the TTL reaches zero; Ethernet frames can circulate forever.', 'IP 包在 TTL 减到 0 时失效，以太网帧却可以无限循环。'),
    ],
  },
  n05: {
    analogy: b(
      'A routing table is like road signs. The most specific sign wins: “Orchard Road No. 5” beats “Orchard area”, which beats “All other destinations” (the default route). OSPF is the radio traffic report that keeps every router’s map up to date.',
      '路由表像路牌：越具体的路牌越优先。“乌节路 5 号”优先于“乌节地区”，再优先于“其他所有方向”（默认路由）。OSPF 像交通电台，让每台路由器的地图保持最新。',
    ),
    terms: [
      T('Longest prefix match', '最长前缀匹配', 'Choose the matching route with the most specific prefix.', '在匹配的路由中，选前缀最长、最具体的那条。'),
      T('Adjacency', '邻接关系', 'Two OSPF routers that have fully synchronised their link-state databases.', '两台 OSPF 路由器完成了链路状态数据库的同步。'),
      T('Administrative distance', '管理距离', 'A trust ranking used to choose between routing sources for the same prefix.', '同一前缀来自不同路由来源时，用来比较可信度的数值。'),
    ],
    mistakes: [
      M('A lower administrative distance beats a longer prefix.', '管理距离小就能压过更长的前缀。',
        'Longest prefix is checked first. AD only decides between routes for the identical prefix.', '先比最长前缀。管理距离只在前缀完全相同时才起作用。'),
      M('If the link is up, OSPF must be up.', '链路是 up 的，OSPF 就一定正常。',
        'Area, timers, authentication, network type or MTU mismatches can still block adjacency.', '区域、计时器、认证、网络类型或 MTU 不一致，都会阻止邻接建立。'),
      M('A route in the table proves traffic works.', '路由表里有路由，就证明流量通了。',
        'Verify the return path and the actual traffic too.', '还要验证回程路径和实际流量。'),
    ],
    quiz: [
      Q('Routes 10.0.0.0/8, 10.1.0.0/16 and 0.0.0.0/0 exist. Which forwards traffic to 10.1.5.9?', '路由表有 10.0.0.0/8、10.1.0.0/16 和 0.0.0.0/0。去往 10.1.5.9 的流量走哪条？',
        [['0.0.0.0/0', '0.0.0.0/0'], ['10.0.0.0/8', '10.0.0.0/8'], ['10.1.0.0/16', '10.1.0.0/16']], 2,
        'The /16 is the longest matching prefix.', '/16 是匹配中最长的前缀。'),
      Q('Two OSPF routers stay stuck in EXSTART. What is a classic cause?', '两台 OSPF 路由器一直停在 EXSTART 状态，经典原因是？',
        [['MTU mismatch', 'MTU 不一致'], ['Different hostnames', '主机名不同'], ['Too many VLANs', 'VLAN 太多']], 0,
        'Mismatched interface MTU often stalls the database exchange.', '接口 MTU 不一致常会让数据库交换卡住。'),
    ],
  },
  n06: {
    analogy: b(
      'An ACL is the guard with a guest list, checked from top to bottom. NAT is the receptionist who puts the company’s main phone number on every outgoing call. The receptionist hides extensions but does not decide who is allowed in.',
      'ACL 像拿着名单的保安，从上到下逐条核对；NAT 像前台，把所有外呼电话都显示成公司总机号码。前台能隐藏分机号，但不负责决定谁可以进门。',
    ),
    terms: [
      T('Implicit deny', '隐式拒绝', 'Traffic that matches no ACL entry is dropped by default on most platforms.', '大多数平台上，不匹配任何 ACL 条目的流量默认被丢弃。'),
      T('PAT', 'PAT（端口地址转换）', 'Many inside hosts share one public address, told apart by port numbers.', '多个内网主机共用一个公网地址，用端口号区分。'),
      T('SNR', '信噪比（SNR）', 'How far the wanted signal stands above background noise; higher is better.', '有效信号比背景噪声高出多少，越高越好。'),
    ],
    mistakes: [
      M('ACL order does not matter.', 'ACL 条目的顺序无所谓。',
        'Entries are checked top-down and the first match wins, so a broad permit can hide a later deny.', '条目从上到下检查，命中第一条就停止，宽泛的放行会让后面的拒绝失效。'),
      M('NAT is a firewall.', 'NAT 就是防火墙。',
        'NAT changes addresses. Access decisions still need explicit security policy.', 'NAT 只是改地址，访问决策仍需明确的安全策略。'),
      M('Strong Wi-Fi signal means a good connection.', 'Wi-Fi 信号格满就代表连接好。',
        'Interference, busy channels and roaming can ruin a strong signal. Look at SNR and utilisation.', '干扰、信道拥挤和漫游都会拖垮强信号，要看 SNR 和信道利用率。'),
    ],
    quiz: [
      Q('An ACL has “permit ip any any” as line 1 and “deny host 10.1.1.5” as line 2. What happens to 10.1.1.5?', 'ACL 第 1 行是 permit ip any any，第 2 行是 deny host 10.1.1.5。10.1.1.5 的流量会怎样？',
        [['It is denied', '被拒绝'], ['It is permitted', '被放行'], ['The ACL is rejected', 'ACL 无法保存']], 1,
        'Line 1 matches first, so the deny is never reached.', '第 1 行先匹配，第 2 行的拒绝永远不会生效。'),
      Q('What security does the 6 GHz band (Wi-Fi 6E/7) require?', '6 GHz 频段（Wi-Fi 6E/7）要求使用哪种安全机制？',
        [['WEP', 'WEP'], ['WPA2 only', '仅 WPA2'], ['WPA3', 'WPA3']], 2,
        'The Wi-Fi Alliance requires WPA3 for 6 GHz; WPA2-only clients cannot join there.', 'Wi-Fi 联盟要求 6 GHz 使用 WPA3，只支持 WPA2 的设备无法接入。'),
    ],
  },
  n07: {
    analogy: b(
      'BGP is like airlines agreeing which routes they will sell to each other. Local Preference is your company’s travel policy (“prefer airline A”). AS Path is the list of transfer airports, and a route reflector is the travel agent who passes offers around so every office need not call every other office.',
      'BGP 像航空公司之间约定互相代售哪些航线：Local Preference 像公司差旅政策（“优先选 A 航空”），AS Path 是中转机场列表，路由反射器像旅行社，把报价转给各个办公室，免得每个办公室都要互相打电话。',
    ),
    terms: [
      T('Autonomous system (AS)', '自治系统（AS）', 'A network under one routing policy, identified by an AS number.', '由同一路由策略管理的网络，用 AS 号标识。'),
      T('Local Preference', '本地优先级', 'An iBGP attribute; the higher value is the preferred exit for the whole AS.', 'iBGP 属性，数值越高，越被整个 AS 选为出口。'),
      T('RPKI', 'RPKI', 'Signed records that let routers check whether an AS may originate a prefix.', '一种签名记录，让路由器校验某个 AS 是否有权宣告某个前缀。'),
    ],
    mistakes: [
      M('An Established session means routes are working.', '会话是 Established 就说明路由没问题。',
        'Check which prefixes were received, accepted and installed, and whether the next hop is reachable.', '还要看收到、接受和安装了哪些前缀，以及下一跳是否可达。'),
      M('A route reflector forwards all the traffic.', '路由反射器会转发所有业务流量。',
        'It reflects route information; data usually follows the BGP next hop, not the reflector.', '它反射的是路由信息，数据通常按 BGP 下一跳走，不经过反射器。'),
      M('Advertising whatever you learn is harmless.', '学到什么就宣告什么，没有风险。',
        'Unfiltered advertising causes route leaks. Use explicit prefix lists and maximum-prefix limits.', '不加过滤地宣告会造成路由泄露，要用明确的前缀列表和最大前缀限制。'),
    ],
    quiz: [
      Q('Which Local Preference value wins: 100 or 200?', 'Local Preference 是 100 和 200，哪个优先？',
        [['100', '100'], ['200', '200'], ['Neither; it is random', '都不是，随机选择']], 1,
        'Higher Local Preference is preferred.', 'Local Preference 越高越优先。'),
      Q('BGP sessions run over which transport?', 'BGP 会话基于哪种传输协议？',
        [['TCP', 'TCP'], ['UDP', 'UDP'], ['ICMP', 'ICMP']], 0,
        'BGP uses TCP port 179.', 'BGP 使用 TCP 179 端口。'),
    ],
  },
  n08: {
    analogy: b(
      'Two roads into a village are not much use if both cross the same bridge. High availability is about finding the shared bridge. IPv6 is like moving from short local phone numbers to full international numbers: longer, and with new rules for finding neighbours.',
      '进村有两条路，如果都要过同一座桥，冗余就没多大用。高可用的关键是找出那座“共用的桥”。IPv6 像从短号码换成完整的国际号码：更长，找邻居的规则也不同。',
    ),
    terms: [
      T('Failure domain', '故障域', 'Everything that stops working when one component fails.', '某个组件故障时，会一起受影响的全部范围。'),
      T('Link-local address', '链路本地地址', 'An IPv6 address in fe80::/10, valid only on one link.', '属于 fe80::/10 的 IPv6 地址，只在同一条链路上有效。'),
      T('SLAAC', 'SLAAC', 'IPv6 hosts build their own address from router advertisements.', 'IPv6 主机根据路由器通告自行生成地址。'),
    ],
    mistakes: [
      M('Two links mean no single point of failure.', '有两条链路就没有单点故障。',
        'Check shared power, shared upstream devices and shared conduits.', '要检查是否共用电源、上游设备或管道。'),
      M('Block all ICMPv6 for safety.', '为了安全，屏蔽所有 ICMPv6。',
        'IPv6 needs ICMPv6 for neighbour discovery, router advertisements and path MTU.', 'IPv6 依赖 ICMPv6 完成邻居发现、路由器通告和路径 MTU 发现。'),
      M('If IPv4 works, IPv6 works too.', 'IPv4 能用，IPv6 也一定能用。',
        'Test AAAA records, routes, firewall rules and listeners for IPv6 separately.', '要单独测试 IPv6 的 AAAA 记录、路由、防火墙规则和服务监听。'),
    ],
    quiz: [
      Q('How many bits long is an IPv6 address?', 'IPv6 地址有多少位？',
        [['32', '32'], ['64', '64'], ['128', '128']], 2,
        'IPv6 addresses are 128 bits.', 'IPv6 地址是 128 位。'),
      Q('Does IPv6 have broadcast?', 'IPv6 有广播吗？',
        [['Yes, same as IPv4', '有，和 IPv4 一样'], ['No; it uses multicast instead', '没有，改用组播'], ['Only on Wi-Fi', '只在 Wi-Fi 上有']], 1,
        'IPv6 replaces broadcast with multicast, for example in neighbour discovery.', 'IPv6 用组播取代广播，例如邻居发现就使用组播。'),
    ],
  },
  n09: {
    analogy: b(
      'A VRF is like separate filing cabinets in one office: two clients can both have a folder named “10.0.0.0” without mixing them up. MPLS labels are like coloured routing slips on internal mail: they keep things apart, but they do not lock the envelope (no encryption).',
      'VRF 像同一间办公室里的不同文件柜：两个客户都可以有名为“10.0.0.0”的文件夹而不会混淆。MPLS 标签像内部邮件上的彩色路由单：能把邮件分开，但不会给信封上锁（不加密）。',
    ),
    terms: [
      T('VRF', 'VRF', 'A separate routing table instance on one device.', '同一台设备上相互独立的路由表实例。'),
      T('Route distinguisher (RD)', '路由区分符（RD）', 'A value that makes overlapping customer prefixes unique inside the provider.', '让运营商内部重叠的客户前缀变得唯一的标识。'),
      T('Route target (RT)', '路由目标（RT）', 'A tag that controls which VRFs import or export a route.', '控制哪些 VRF 导入或导出某条路由的标签。'),
    ],
    mistakes: [
      M('A private line or MPLS is encrypted.', '专线或 MPLS 本身是加密的。',
        'Isolation is not encryption. Add IPsec or MACsec where confidentiality matters.', '隔离不等于加密，需要保密时要另加 IPsec 或 MACsec。'),
      M('Overlapping addresses are fine once connected to the cloud.', '地址重叠也没关系，连上云就行。',
        'Overlaps break routing between those networks; plan non-overlapping ranges first.', '地址重叠会让网络间无法正确路由，要先规划不重叠的地址段。'),
      M('SD-WAN removes the need for a working underlay.', '有了 SD-WAN 就不需要底层网络可达了。',
        'SD-WAN tunnels ride on the underlay; if the underlay fails, so do the tunnels.', 'SD-WAN 隧道建立在底层网络之上，底层断了隧道也会断。'),
    ],
    quiz: [
      Q('Which value controls which VRFs import a VPN route?', '哪个值控制哪些 VRF 导入某条 VPN 路由？',
        [['Route target', '路由目标（RT）'], ['TTL', 'TTL'], ['VLAN ID', 'VLAN ID']], 0,
        'Route targets are matched on import and export.', '导入和导出时按 RT 进行匹配。'),
      Q('Two tenants both use 10.10.0.0/16. Can they share one routing table?', '两个租户都用 10.10.0.0/16，能放进同一张路由表吗？',
        [['Yes, if bandwidth allows', '可以，只要带宽够'], ['No; keep them in separate VRFs or translate addresses', '不行，要分到不同 VRF 或做地址转换'], ['Yes, with a longer cable', '可以，换长网线就行']], 1,
        'One table cannot tell two identical prefixes apart.', '一张路由表无法区分两个完全相同的前缀。'),
    ],
  },
  n18: {
    analogy: b(
      'An SD-WAN control log is like a hotel’s door-lock record for several rooms. A “room 3 locked” entry is only closed by the next “room 3 unlocked”, not by room 5 opening.',
      'SD-WAN 控制连接日志像酒店几个房间的门锁记录：“3 号房锁上”只能由下一条“3 号房打开”来结束，5 号房开门不算。',
    ),
    terms: [
      T('SD-WAN Manager', 'SD-WAN Manager', 'Cisco’s management component, formerly vManage.', '思科的管理组件，旧称 vManage。'),
      T('SD-WAN Controller', 'SD-WAN Controller', 'Distributes routing and policy information, formerly vSmart.', '分发路由和策略信息，旧称 vSmart。'),
      T('SD-WAN Validator', 'SD-WAN Validator', 'Authenticates devices when they join the fabric, formerly vBond.', '设备加入网络时负责认证，旧称 vBond。'),
    ],
    mistakes: [
      M('Any “up” after a “down” ends the outage.', '只要“down”后面出现“up”，故障就结束了。',
        'Match the same device, peer and transport before calculating an interval.', '要匹配同一设备、同一对端、同一链路，才能计算中断时长。'),
      M('A Manager session down means users lost service.', 'Manager 会话断了，就说明用户业务中断。',
        'It describes management connectivity. Measure application traffic separately.', '它只说明管理连接的状态，业务影响要另外测量。'),
      M('Times from different devices can be compared as written.', '不同设备的时间可以直接比较。',
        'Convert everything to one time zone (UTC) and check clock sync first.', '先统一换算成同一时区（UTC），并确认时钟已同步。'),
    ],
    quiz: [
      Q('Manager on WAN-A goes down at 10:00:00 and up at 10:02:30. How long was it down?', 'WAN-A 上的 Manager 会话 10:00:00 中断、10:02:30 恢复，中断多久？',
        [['90 seconds', '90 秒'], ['150 seconds', '150 秒'], ['230 seconds', '230 秒']], 1,
        '2 minutes 30 seconds is 150 seconds.', '2 分 30 秒就是 150 秒。'),
      Q('Which component was formerly called vBond?', '哪个组件旧称 vBond？',
        [['SD-WAN Validator', 'SD-WAN Validator'], ['SD-WAN Manager', 'SD-WAN Manager'], ['SD-WAN Controller', 'SD-WAN Controller']], 0,
        'Cisco renamed vBond to SD-WAN Validator.', '思科把 vBond 改名为 SD-WAN Validator。'),
    ],
  },
  n10: {
    analogy: b(
      'VXLAN is like shipping a whole room’s furniture inside a container. The container travels on ordinary roads (the IP underlay), while EVPN is the shipping database that says which warehouse each item lives in.',
      'VXLAN 像把整间房的家具装进集装箱：集装箱走的是普通公路（IP 底层网络），EVPN 则是物流数据库，记录每件物品在哪个仓库。',
    ),
    terms: [
      T('VTEP', 'VTEP', 'The device that wraps and unwraps VXLAN traffic.', '负责封装和解封装 VXLAN 流量的设备。'),
      T('VNI', 'VNI', 'A 24-bit VXLAN network identifier, so about 16 million segments are possible.', '24 位的 VXLAN 网络标识，可支持约 1600 万个网段。'),
      T('Underlay / overlay', '底层 / 叠加网络', 'The physical IP network versus the virtual networks built on top of it.', '物理 IP 网络，以及在其上构建的虚拟网络。'),
    ],
    mistakes: [
      M('Troubleshoot EVPN routes first.', '排障先看 EVPN 路由。',
        'First prove the underlay: VTEP loopbacks reachable and MTU large enough.', '先确认底层：VTEP 环回地址可达、MTU 足够大。'),
      M('VXLAN adds no overhead.', 'VXLAN 不会增加开销。',
        'Encapsulation adds about 50 bytes, so the underlay MTU must be raised.', '封装大约增加 50 字节，底层 MTU 必须相应调大。'),
      M('VXLAN by itself tells switches where hosts are.', 'VXLAN 自己就知道主机在哪里。',
        'VXLAN only carries frames; EVPN (or flooding) supplies the location information.', 'VXLAN 只负责运送帧，位置信息由 EVPN（或泛洪学习）提供。'),
    ],
    quiz: [
      Q('Which EVPN route type advertises a host’s MAC (and optionally IP)?', '哪种 EVPN 路由类型宣告主机的 MAC（可选带 IP）？',
        [['Type 2', 'Type 2'], ['Type 3', 'Type 3'], ['Type 5', 'Type 5']], 0,
        'Type 2 is the MAC/IP advertisement route.', 'Type 2 是 MAC/IP 通告路由。'),
      Q('Hosts cannot talk across leaves and the underlay MTU is 1500. What should you suspect?', '跨 Leaf 的主机无法通信，底层 MTU 是 1500，首先怀疑什么？',
        [['DNS', 'DNS'], ['Encapsulated frames are too large', '封装后的帧超出 MTU'], ['The VNI is too short', 'VNI 太短']], 1,
        'VXLAN overhead pushes full-size frames beyond 1500 bytes.', 'VXLAN 的开销会让满长帧超过 1500 字节。'),
    ],
  },
  n11: {
    analogy: b(
      'Network automation is like a recipe for a kitchen robot. First have it read the fridge (collect state). Then cook one dish (small change), and taste it (verify) before feeding the whole restaurant.',
      '网络自动化像给厨房机器人写菜谱：先让它看看冰箱里有什么（收集状态），再做一道菜（小范围变更），尝过味道（验证）之后，才给整间餐厅上菜。',
    ),
    terms: [
      T('Inventory', '清单（Inventory）', 'Ansible’s list of hosts and groups to act on.', 'Ansible 要操作的主机和分组列表。'),
      T('Idempotent', '幂等', 'Running the same task again makes no further changes.', '同一任务重复执行，不会再产生额外变化。'),
      T('Streaming telemetry', '流式遥测', 'Devices push structured data on a schedule instead of being polled.', '设备按计划主动推送结构化数据，而不是被动轮询。'),
    ],
    mistakes: [
      M('Exit code 0 means the change worked.', '退出码是 0 就说明变更成功。',
        'It means commands ran. Verify neighbours, routes and real traffic afterwards.', '它只说明命令执行了，之后还要验证邻居、路由和实际流量。'),
      M('Start automation with bulk changes to save time.', '一上来就做批量变更最省时间。',
        'Start read-only, then change a small scope you can roll back.', '先做只读采集，再在可回退的小范围内变更。'),
      M('Screen scraping is as reliable as APIs.', '解析屏幕输出和用 API 一样可靠。',
        'Text output changes between versions; structured models (YANG, JSON) are more stable.', '文字输出会随版本变化，结构化模型（YANG、JSON）更稳定。'),
    ],
    quiz: [
      Q('What should the first task in a new automation project usually be?', '新的自动化项目，第一个任务通常应该是？',
        [['Push configuration to all devices', '向所有设备推送配置'], ['A read-only query such as show version', '只读查询，例如 show version'], ['Delete old logs', '删除旧日志']], 1,
        'Read-only tasks prove connectivity and credentials safely.', '只读任务能安全地验证连接和凭据。'),
      Q('Which language describes network data models used with NETCONF?', '哪种语言用于描述 NETCONF 使用的网络数据模型？',
        [['YAML', 'YAML'], ['HTML', 'HTML'], ['YANG', 'YANG']], 2,
        'YANG defines the data models; NETCONF and gNMI transport them.', 'YANG 定义数据模型，NETCONF 和 gNMI 负责传输。'),
    ],
  },
  n19: {
    analogy: b(
      'Upgrading with little storage is like moving house with a small van. Before you book, count what is already in the van and measure the new sofa. Labels such as “in use” and “default” on one box are still one box.',
      '存储空间不足时升级，就像用小货车搬家：订车前先清点车里已有什么，再量一下新沙发。同一个箱子上贴着“正在用”和“默认”两张标签，它也还是一个箱子。',
    ),
    terms: [
      T('Active image', '活动镜像', 'The software version currently running.', '当前正在运行的软件版本。'),
      T('Default image', '默认镜像', 'The version the device will boot by default.', '设备默认启动的版本。'),
      T('GiB vs GB', 'GiB 与 GB', '1 GiB = 1024³ bytes; 1 GB = 1000³ bytes. Use the same unit on both sides.', '1 GiB = 1024³ 字节，1 GB = 1000³ 字节，两边要用同一单位。'),
    ],
    mistakes: [
      M('The default image is an old one you can delete.', '默认镜像就是可以删的旧镜像。',
        'One version can be both active and default. Count distinct versions first.', '同一个版本可以同时是活动镜像和默认镜像，要先数清有几个不同的版本。'),
      M('If the download file fits, the upgrade fits.', '下载文件放得下，升级就没问题。',
        'Staging and extraction can need more space than the file itself.', '暂存和解压可能需要比文件本身更多的空间。'),
      M('Free space anywhere on the device counts.', '设备上任何地方的空闲空间都算数。',
        'Check the filesystem that this upgrade method actually uses.', '要检查这种升级方式实际使用的那个文件系统。'),
    ],
    quiz: [
      Q('Required space is 3.2 GiB and free space is 2.5 GiB. What is the shortfall?', '所需空间 3.2 GiB，可用 2.5 GiB，还差多少？',
        [['0.7 GiB', '0.7 GiB'], ['5.7 GiB', '5.7 GiB'], ['No shortfall', '不缺']], 0,
        '3.2 − 2.5 = 0.7 GiB.', '3.2 − 2.5 = 0.7 GiB。'),
      Q('The only installed image is active and default. What should you do before deleting anything?', '设备只有一个镜像，既是活动镜像也是默认镜像。删除任何东西之前应该？',
        [['Delete it to free space', '删掉它腾空间'], ['Escalate with the inventory and storage report', '附上镜像清单和空间报告上报'], ['Reboot twice', '重启两次']], 1,
        'There is no obsolete image to remove; check the supported upgrade path.', '并没有可删除的旧镜像，应确认受支持的升级路径。'),
    ],
  },
  n12: {
    analogy: b(
      'A network design is like an architect’s plan. It must say how people move, where the locked doors are, and what happens if a stairway is blocked. Zero Trust is a building where every room checks your badge, not just the front door.',
      '网络设计像建筑师的图纸：要说明人员怎么走、哪些门上锁、某个楼梯堵住时怎么办。零信任像一栋每个房间都要刷卡的大楼，而不只是大门刷卡。',
    ),
    terms: [
      T('Trust boundary', '信任边界', 'A line where traffic must be checked before it crosses.', '流量跨过之前必须接受检查的边界。'),
      T('Least privilege', '最小权限', 'Give each user or system only the access it needs.', '只给每个用户或系统完成工作所需的最少权限。'),
      T('Runbook', '运行手册', 'Step-by-step instructions for operating or recovering a system.', '运维或恢复系统的分步操作说明。'),
    ],
    mistakes: [
      M('Zero Trust is a product you can buy.', '零信任是一款可以买来的产品。',
        'It is an approach: evaluate identity, device and policy for every resource request.', '它是一种思路：每次访问资源都评估身份、设备和策略。'),
      M('More protocols make a more professional design.', '用的协议越多，设计越专业。',
        'Add complexity only when a requirement needs it; simpler designs fail less.', '只有需求需要时才增加复杂度，简单的设计更少出错。'),
      M('If it works in normal conditions, the design is proven.', '正常情况下能用，设计就验证完了。',
        'Inject failures and record recovery time; that is what proves a design.', '要主动制造故障并记录恢复时间，这才是验证设计。'),
    ],
    quiz: [
      Q('Which question best tests a high-availability design?', '哪个问题最能检验高可用设计？',
        [['How many devices did we buy?', '买了多少台设备？'], ['What happens to the service when this link fails?', '这条链路断开时，业务会怎样？'], ['Which brand is it?', '是什么品牌？']], 1,
        'Availability is about service behaviour during failure.', '高可用关注的是故障发生时业务的表现。'),
      Q('In Zero Trust, an employee on the office LAN requests a finance app. What decides access?', '零信任下，员工在办公网内访问财务应用，由什么决定能否访问？',
        [['Being on the office network', '是否在办公网内'], ['Identity, device posture and policy', '身份、设备状态和策略'], ['The cable type', '网线类型']], 1,
        'Network location alone grants no implicit trust.', '仅凭网络位置不会获得隐式信任。'),
    ],
  },
};
