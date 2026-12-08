import { b, M, Q, T, type Teaching } from './teaching-types';

// Systems track (s01–s12).
export const teachingSystems: Record<string, Teaching> = {
  s01: {
    analogy: b(
      'A server is like a restaurant kitchen. The operating system is the building and utilities. Services are the cooks, and listening ports are the serving hatches. A cook being “on shift” (running) does not prove food reaches the table.',
      '服务器像餐厅厨房：操作系统是房子和水电，服务是厨师，监听端口是出菜窗口。厨师“在岗”（Running）不代表菜真的端上了桌。',
    ),
    terms: [
      T('Service / daemon', '服务 / 守护进程', 'A program that runs in the background, often started at boot.', '在后台运行的程序，通常随系统启动。'),
      T('Listening port', '监听端口', 'A port where a service waits for incoming connections.', '服务等待外部连接的端口。'),
      T('Baseline', '基线', 'A record of normal state (versions, disk, services) to compare against later.', '对正常状态（版本、磁盘、服务）的记录，供日后对比。'),
    ],
    mistakes: [
      M('Running means users can use it.', '服务是 Running，用户就能用。',
        'Also check the listening address, firewall and an actual request.', '还要检查监听地址、防火墙和一次真实请求。'),
      M('Log in as administrator for everything.', '所有操作都用管理员登录。',
        'Use a normal account and elevate only when needed.', '平时用普通账号，需要时再提权。'),
      M('A reboot that fixes it is the root cause.', '重启能解决，就算找到根因了。',
        'Collect logs and metrics first, or the same fault will return.', '要先收集日志和指标，否则同样的故障还会再来。'),
    ],
    quiz: [
      Q('Which Linux command lists TCP ports that are listening?', '哪个 Linux 命令列出正在监听的 TCP 端口？',
        [['ss -lnt', 'ss -lnt'], ['df -h', 'df -h'], ['free -h', 'free -h']], 0,
        'ss -lnt shows listening TCP sockets with numeric ports.', 'ss -lnt 以数字形式显示正在监听的 TCP 套接字。'),
      Q('On a directory, what does Linux execute permission allow?', '在 Linux 目录上，执行（x）权限允许什么？',
        [['Running the directory as a program', '把目录当程序运行'], ['Entering and traversing it', '进入并穿过该目录'], ['Deleting the directory', '删除该目录']], 1,
        'Execute on a directory controls traversal, e.g. cd into it.', '目录的执行权限控制能否进入，例如 cd 进去。'),
    ],
  },
  s12: {
    analogy: b(
      'Time zones are like the same football match shown on clocks in London and Singapore: different numbers, same moment. NTP is the referee’s whistle that keeps every clock in step.',
      '时区像同一场球赛在伦敦和新加坡的钟上显示不同时间：数字不同，但是同一时刻。NTP 像裁判的哨声，让所有钟保持同步。',
    ),
    terms: [
      T('UTC', 'UTC', 'Coordinated Universal Time, the common reference for logs.', '协调世界时，日志对比的通用基准。'),
      T('Clock offset', '时钟偏差', 'How far a device clock is ahead of or behind the reference.', '设备时钟比参考时间快或慢多少。'),
      T('NTS', 'NTS', 'Network Time Security (RFC 8915), which adds authentication to NTP.', '网络时间安全（RFC 8915），为 NTP 增加认证。'),
    ],
    mistakes: [
      M('Different displayed times mean the clock is wrong.', '显示时间不同，说明时钟错了。',
        'Convert both to UTC first; the difference may only be the time zone.', '先都换算成 UTC，差异可能只是时区不同。'),
      M('Setting the clock by hand keeps it correct.', '手动设好时间就会一直准。',
        'Clocks drift. Only a working time source keeps them synchronised.', '时钟会漂移，只有可用的时间源才能持续同步。'),
      M('A collector’s receive time equals the event time.', '日志服务器的接收时间就是事件发生时间。',
        'Delivery can add delay; compare against the device’s own timestamp.', '传输会有延迟，要对照设备自身的时间戳。'),
    ],
    quiz: [
      Q('A log shows 09:30 SGT. What is that in UTC?', '日志显示 09:30 SGT，换算成 UTC 是？',
        [['01:30 UTC', '01:30 UTC'], ['17:30 UTC', '17:30 UTC'], ['09:30 UTC', '09:30 UTC']], 0,
        'SGT is UTC+8, so subtract eight hours.', 'SGT 是 UTC+8，所以减去 8 小时。'),
      Q('Which Cisco IOS XE command checks whether NTP is synchronised?', '哪条 Cisco IOS XE 命令检查 NTP 是否已同步？',
        [['show ip route', 'show ip route'], ['show ntp status', 'show ntp status'], ['show vlan brief', 'show vlan brief']], 1,
        'show ntp status reports the synchronisation state.', 'show ntp status 会显示同步状态。'),
    ],
  },
  s09: {
    analogy: b(
      'Checking a web service is like checking a shop. Is the shop open (unit active)? Is the door unlocked and facing the street, or only the back office (listening address)? Can a customer actually buy something (HTTP request)?',
      '检查一个网站服务就像检查一家店：店开着吗（unit active）？门开着，是朝向大街，还是只朝向后台办公室（监听地址）？顾客真的能买到东西吗（HTTP 请求）？',
    ),
    terms: [
      T('systemd unit', 'systemd 单元', 'The definition systemd uses to start and supervise a service.', 'systemd 用来启动和管理服务的定义文件。'),
      T('journalctl', 'journalctl', 'Reads logs collected by systemd’s journal.', '读取 systemd 日志系统收集的日志。'),
      T('Loopback (127.0.0.1)', '环回地址（127.0.0.1）', 'An address that only the local machine can reach.', '只有本机自己能访问的地址。'),
    ],
    mistakes: [
      M('Active (running) proves the website works.', 'active (running) 就证明网站能用。',
        'Check what it listens on and send a real request.', '要看它监听在哪里，再发一次真实请求。'),
      M('Listening on 127.0.0.1 is reachable from the LAN.', '监听在 127.0.0.1 上，局域网也能访问。',
        'Loopback is local only; remote clients need a non-loopback address.', '环回地址只限本机，远程客户端需要非环回地址。'),
      M('Read the whole log from the beginning.', '从头读完整个日志。',
        'Filter to the unit and the incident time window, then find the first error.', '先按单元和故障时间段过滤，再找第一条错误。'),
    ],
    quiz: [
      Q('Which command shows nginx logs from the last 15 minutes?', '哪条命令显示 nginx 最近 15 分钟的日志？',
        [['journalctl -u nginx --since "15 minutes ago"', 'journalctl -u nginx --since "15 minutes ago"'], ['ss -lnt', 'ss -lnt'], ['systemctl --failed', 'systemctl --failed']], 0,
        '-u picks the unit and --since limits the time window.', '-u 选择单元，--since 限定时间范围。'),
      Q('ss shows 0.0.0.0:80. Who can reach that socket?', 'ss 显示 0.0.0.0:80，谁能连到这个套接字？',
        [['Only localhost', '只有本机'], ['Any address on the host, subject to firewall rules', '主机上的任意地址，取决于防火墙规则'], ['No one', '谁都不能']], 1,
        '0.0.0.0 means all IPv4 addresses on the host; a firewall may still block it.', '0.0.0.0 表示本机所有 IPv4 地址，但防火墙仍可能拦截。'),
    ],
  },
  s02: {
    analogy: b(
      'Active Directory is like a company’s HR records and ID badge office. DNS is the internal phone book that tells your laptop where that office is. If the phone book is wrong, nobody can get a badge checked, even though the office is open.',
      'Active Directory 像公司的人事档案和工牌办公室，DNS 是内部电话簿，告诉电脑办公室在哪。电话簿写错了，即使办公室开着，也没人能核验工牌。',
    ),
    terms: [
      T('Domain controller', '域控制器', 'A server that holds the directory and handles sign-in for the domain.', '保存目录数据并处理域内登录的服务器。'),
      T('SRV record', 'SRV 记录', 'A DNS record that says which host offers a service, used to find domain controllers.', '说明哪台主机提供某项服务的 DNS 记录，用来查找域控。'),
      T('Clock skew', '时钟偏差', 'Time difference between machines; Kerberos allows 5 minutes by default.', '机器之间的时间差，Kerberos 默认允许 5 分钟。'),
    ],
    mistakes: [
      M('Add 8.8.8.8 as a second DNS server on domain PCs.', '给域内电脑加 8.8.8.8 当备用 DNS。',
        'Public DNS cannot answer for your AD zones; use internal DNS with forwarders.', '公共 DNS 无法解析 AD 区域，应使用带转发的内部 DNS。'),
      M('Logon failures mean recreate the user account.', '登录失败就重建用户账号。',
        'Check DNS, time and domain-controller reachability first.', '先检查 DNS、时间和域控可达性。'),
      M('Joining the domain grants access to everything.', '加入域就能访问所有资源。',
        'Membership enables central accounts; each resource still authorises access.', '加入域只是启用集中账号，每个资源仍要单独授权。'),
    ],
    quiz: [
      Q('A client’s clock is 10 minutes off from the domain controller. What is likely?', '客户端时钟与域控相差 10 分钟，最可能出现什么？',
        [['Faster logons', '登录更快'], ['Kerberos authentication failures', 'Kerberos 认证失败'], ['No effect', '没有影响']], 1,
        'The default Kerberos tolerance is 5 minutes.', 'Kerberos 默认容忍度是 5 分钟。'),
      Q('Which command finds a domain controller for ad.example.test?', '哪条命令为 ad.example.test 查找域控？',
        [['nltest /dsgetdc:ad.example.test', 'nltest /dsgetdc:ad.example.test'], ['ping 8.8.8.8', 'ping 8.8.8.8'], ['ipconfig /release', 'ipconfig /release']], 0,
        'nltest /dsgetdc asks Windows to locate a domain controller.', 'nltest /dsgetdc 让 Windows 定位一台域控。'),
    ],
  },
  s10: {
    analogy: b(
      'Diagnosing a Windows connection is like phoning a shop. First find the number (DNS). Then see whether the line connects (TCP port test). Finally ask whether they can actually help you (the application request).',
      '排查 Windows 网络像给一家店打电话：先查到号码（DNS），再看能否接通（TCP 端口测试），最后问对方能不能真的帮你办事（应用请求）。',
    ),
    terms: [
      T('Resolve-DnsName', 'Resolve-DnsName', 'A PowerShell cmdlet that queries DNS directly.', '直接查询 DNS 的 PowerShell 命令。'),
      T('Test-NetConnection', 'Test-NetConnection', 'Tests ICMP or, with -Port, a TCP connection.', '测试 ICMP，加 -Port 时测试 TCP 连接。'),
      T('TcpTestSucceeded', 'TcpTestSucceeded', 'True when the TCP connection to the port was established.', '与该端口建立 TCP 连接成功时为 True。'),
    ],
    mistakes: [
      M('A failed ping means the port is closed.', 'ping 不通就说明端口没开。',
        'ICMP and TCP are separate; test the port with -Port.', 'ICMP 和 TCP 是两回事，要用 -Port 测端口。'),
      M('A successful TCP test means the website works.', 'TCP 测试成功就说明网站正常。',
        'It proves the connection; the application can still return errors.', '它只证明连接建立了，应用仍可能返回错误。'),
      M('The PC uses whichever adapter you are looking at.', '电脑会用你正在看的那块网卡。',
        'With Wi-Fi, Ethernet and VPN together, check which interface and source address were used.', 'Wi-Fi、有线、VPN 同时在线时，要确认实际使用的接口和源地址。'),
    ],
    quiz: [
      Q('Resolve-DnsName fails but Test-NetConnection to the server’s IP on 443 succeeds. Where is the problem?', 'Resolve-DnsName 失败，但对服务器 IP 的 443 端口测试成功。问题在哪？',
        [['Name resolution', '名字解析'], ['The network cable', '网线'], ['The TCP port', 'TCP 端口']], 0,
        'The port is reachable by IP, so focus on DNS.', '按 IP 能连通端口，应集中排查 DNS。'),
      Q('Which cmdlet shows IP address, gateway and DNS servers per interface?', '哪个命令按接口显示 IP、网关和 DNS？',
        [['Get-Service', 'Get-Service'], ['Get-NetIPConfiguration', 'Get-NetIPConfiguration'], ['Get-FileHash', 'Get-FileHash']], 1,
        'Get-NetIPConfiguration summarises each interface’s settings.', 'Get-NetIPConfiguration 汇总每个接口的配置。'),
    ],
  },
  s03: {
    analogy: b(
      'File permissions over the network are like a building with a gate and an office door. The share permission is the gate; NTFS is the office door. You need both keys, and the stricter lock wins.',
      '网络共享的权限像一栋楼有大门和办公室门：共享权限是大门，NTFS 权限是办公室门。两把钥匙都要有，最严格的那把锁说了算。',
    ),
    terms: [
      T('Security group', '安全组', 'A group used to grant permissions to many users at once.', '用来一次性给多个用户授权的组。'),
      T('Effective access', '有效访问', 'The permissions a user actually ends up with after all rules combine.', '所有规则叠加之后，用户最终真正拥有的权限。'),
      T('OU', '组织单位（OU）', 'A container in AD that GPOs can be linked to.', 'AD 中可以链接组策略的容器。'),
    ],
    mistakes: [
      M('Granting rights to individual users is simpler.', '直接给单个用户授权更简单。',
        'Grant to groups; changing membership is easier and auditable.', '应授权给组，调整成员更方便，也便于审计。'),
      M('If NTFS allows it, the network share allows it.', 'NTFS 允许了，网络共享就一定允许。',
        'Over SMB both share and NTFS permissions apply; the most restrictive wins.', '通过 SMB 访问时共享和 NTFS 权限同时生效，取最严格的。'),
      M('A linked GPO is definitely applied.', '链接了 GPO 就一定生效了。',
        'Filtering, inheritance and user vs computer settings matter. Check with gpresult.', '筛选、继承以及用户/计算机配置都会影响结果，要用 gpresult 确认。'),
    ],
    quiz: [
      Q('Share permission is Read; NTFS is Modify. What can the user do over the network?', '共享权限是读取，NTFS 是修改。用户通过网络能做什么？',
        [['Read only', '只能读取'], ['Modify', '修改'], ['Full control', '完全控制']], 0,
        'The more restrictive of the two applies over SMB.', '通过 SMB 访问时取两者中更严格的。'),
      Q('Which command shows the Group Policy actually applied to the current user and computer?', '哪条命令显示当前用户和计算机实际应用的组策略？',
        [['gpupdate', 'gpupdate'], ['gpresult /r', 'gpresult /r'], ['Get-SmbShare', 'Get-SmbShare']], 1,
        'gpresult reports the resulting set of policy.', 'gpresult 会报告最终生效的策略集。'),
    ],
  },
  s04: {
    analogy: b(
      'A snapshot is like a bookmark in a book; a backup is a photocopy kept in another building. If the book burns, the bookmark goes with it.',
      '快照像书里的书签，备份像存放在另一栋楼里的复印件。书被烧了，书签也跟着没了。',
    ),
    terms: [
      T('Checkpoint / snapshot', '检查点 / 快照', 'A point-in-time state that depends on the original disk.', '依赖原始磁盘的某一时刻状态。'),
      T('RPO', 'RPO', 'How much data, measured in time, you can afford to lose.', '可以接受丢失多少数据（按时间衡量）。'),
      T('RTO', 'RTO', 'How long you can take to restore service.', '恢复服务最多可以花多长时间。'),
    ],
    mistakes: [
      M('RAID is a backup.', 'RAID 就是备份。',
        'RAID survives some disk failures, not deletion, ransomware or losing the site.', 'RAID 只能扛住部分磁盘故障，挡不住误删、勒索软件或机房损毁。'),
      M('Checkpoints are enough protection.', '有检查点就够了。',
        'They live on the same storage; keep independent, preferably offline or immutable, copies.', '它们和原数据在同一存储上，还需要独立的、最好离线或不可篡改的副本。'),
      M('A successful backup job proves recovery.', '备份任务成功就证明能恢复。',
        'Only a test restore with data verification proves it.', '只有做过恢复测试并验证数据，才能证明。'),
    ],
    quiz: [
      Q('Which Hyper-V virtual switch type connects VMs to the physical network?', '哪种 Hyper-V 虚拟交换机让虚拟机连到物理网络？',
        [['Private', '专用（Private）'], ['Internal', '内部（Internal）'], ['External', '外部（External）']], 2,
        'External switches bind to a physical adapter.', '外部交换机绑定到一块物理网卡。'),
      Q('How do you prove a restored file is identical to the original?', '怎样证明恢复的文件与原文件完全一致？',
        [['Compare file hashes', '比较文件哈希'], ['Check the file name', '看文件名'], ['Open it once', '打开一次看看']], 0,
        'Matching SHA-256 hashes show the content is identical.', 'SHA-256 哈希一致说明内容完全相同。'),
    ],
  },
  s05: {
    analogy: b(
      'Windows LAPS is like a hotel giving every room its own changing door code instead of one master code for the whole building. If one code leaks, the thief gets one room, not all of them.',
      'Windows LAPS 像酒店给每个房间设置会定期更换的独立门锁密码，而不是全楼共用一个万能密码。一个密码泄露，小偷也只能进一间房。',
    ),
    terms: [
      T('Windows LAPS', 'Windows LAPS', 'Built-in Windows feature that rotates and stores local admin passwords.', 'Windows 内置功能，负责轮换并保存本地管理员密码。'),
      T('FSMO roles', 'FSMO 角色', 'Special AD tasks that only one domain controller performs at a time.', '同一时间只由一台域控执行的特殊 AD 任务。'),
      T('Certificate template', '证书模板', 'AD CS settings that decide who may request which kind of certificate.', 'AD CS 中决定谁能申请哪类证书的设置。'),
    ],
    mistakes: [
      M('One local admin password on every PC is fine if it is strong.', '每台电脑用同一个强密码当本地管理员没问题。',
        'One leak unlocks every machine. Use Windows LAPS for unique, rotating passwords.', '一处泄露就能打开所有机器，应使用 Windows LAPS 为每台设置不同且轮换的密码。'),
      M('A domain trust gives access to every file.', '建立域信任就能访问所有文件。',
        'Trust creates an authentication path; resources still need authorisation.', '信任只建立认证路径，资源仍需单独授权。'),
      M('Install the old LAPS MSI on new machines.', '在新电脑上安装旧版 LAPS MSI。',
        'Legacy Microsoft LAPS is deprecated from Windows 11 23H2; use built-in Windows LAPS.', '旧版 Microsoft LAPS 从 Windows 11 23H2 起已弃用，应使用内置的 Windows LAPS。'),
    ],
    quiz: [
      Q('Which command summarises AD replication health across domain controllers?', '哪条命令汇总各域控的 AD 复制健康状况？',
        [['repadmin /replsummary', 'repadmin /replsummary'], ['gpresult /r', 'gpresult /r'], ['nslookup', 'nslookup']], 0,
        'repadmin /replsummary lists replication failures and their times.', 'repadmin /replsummary 会列出复制失败及其时间。'),
      Q('A certificate is valid in dates but issued for a different name. Should it be trusted for this site?', '证书在有效期内，但签发给了另一个名称。这个网站应该信任它吗？',
        [['Yes, dates are what matter', '应该，只看日期'], ['No; the name must match too', '不应该，名称也必须匹配'], ['Only on weekends', '只有周末可以']], 1,
        'Validation checks name, dates, chain and revocation together.', '验证要同时检查名称、日期、证书链和吊销状态。'),
    ],
  },
  s06: {
    analogy: b(
      'A failover cluster is like a relay team that hands the baton over if a runner falls. Disaster recovery is having a whole second team and track ready if the stadium floods. Neither helps if the baton itself was already broken (corrupted data).',
      '故障转移群集像接力队：一名队员摔倒，另一名立刻接棒。灾难恢复像体育场被淹时，另有整支队伍和跑道待命。如果接力棒本身已经坏了（数据损坏），两者都帮不上忙。',
    ),
    terms: [
      T('Quorum', '仲裁（Quorum）', 'The voting rule that decides which cluster nodes may keep running.', '决定哪些群集节点可以继续运行的投票规则。'),
      T('Split-brain', '脑裂', 'Two parts of a cluster both believe they are in charge.', '群集的两部分都认为自己才是主节点。'),
      T('Recovery runbook', '恢复手册', 'Ordered steps to restore services and verify them.', '按顺序恢复服务并验证的操作步骤。'),
    ],
    mistakes: [
      M('A cluster protects against data corruption.', '群集可以防止数据损坏。',
        'It fails workloads over; corrupted data moves with them. You still need historical backups.', '它只负责切换工作负载，损坏的数据会一起切过去，仍需历史备份。'),
      M('Replication is the same as backup.', '复制就等于备份。',
        'Replication copies deletions and corruption too.', '复制会把误删和损坏也一并复制过去。'),
      M('Restore the application first.', '先恢复应用程序。',
        'Restore dependencies in order: network, identity, DNS, storage, database, then the app.', '按依赖顺序恢复：网络、身份、DNS、存储、数据库，最后才是应用。'),
    ],
    quiz: [
      Q('A system needs data loss under 1 hour and service back within 4 hours. Which is the RTO?', '系统要求数据丢失不超过 1 小时、4 小时内恢复服务。哪个是 RTO？',
        [['1 hour', '1 小时'], ['4 hours', '4 小时'], ['5 hours', '5 小时']], 1,
        'RTO is the recovery-time target; RPO is the 1-hour data-loss limit.', 'RTO 是恢复时间目标，1 小时的数据丢失上限是 RPO。'),
      Q('What does quorum mainly prevent?', '仲裁主要防止什么？',
        [['Split-brain', '脑裂'], ['Slow disks', '磁盘变慢'], ['DNS errors', 'DNS 错误']], 0,
        'Only the side with quorum keeps serving, so two masters cannot coexist.', '只有拥有仲裁的一方继续服务，避免同时出现两个主节点。'),
    ],
  },
  s07: {
    analogy: b(
      'A script is a list of instructions you follow once. Configuration management is a house rule (“the light must be off”) checked every time. Terraform is the building plan that tracks which rooms exist. A plan is the estimate you read before the builders start knocking down walls.',
      '脚本像一份照做一次的清单；配置管理像家规（“灯必须关着”），每次检查都要符合；Terraform 像记录有哪些房间的建筑图纸。plan 是施工队动手拆墙之前你要先看的报价单。',
    ),
    terms: [
      T('Idempotence', '幂等性', 'Running again produces no extra changes once the desired state is reached.', '达到期望状态后，再次执行不会产生额外变化。'),
      T('Terraform state', 'Terraform 状态', 'Terraform’s record of real resources; it can contain secrets.', 'Terraform 对真实资源的记录，可能包含敏感信息。'),
      T('Plan / apply', 'plan / apply', 'Plan previews changes; apply carries them out.', 'plan 预览变更，apply 执行变更。'),
    ],
    mistakes: [
      M('Skip the plan when the change is small.', '改动小就不用看 plan。',
        'Small edits can trigger replacements or deletions; always read the plan.', '小修改也可能触发重建或删除，务必先看 plan。'),
      M('Any shell command in Ansible is idempotent.', 'Ansible 里的任何 shell 命令都是幂等的。',
        'Raw commands run every time; prefer modules that check state.', '原始命令每次都会执行，应优先使用会检查状态的模块。'),
      M('Storing passwords in the script is fine in a private repo.', '私有仓库里把密码写进脚本没关系。',
        'Use a secret store; repositories get cloned and shared.', '应使用密钥管理工具，仓库总会被克隆和共享。'),
    ],
    quiz: [
      Q('A Terraform plan shows “-/+ destroy and then create replacement” for a database. What should you do?', 'Terraform plan 对数据库显示 “-/+ destroy and then create replacement”，应该怎么做？',
        [['Apply immediately', '立即 apply'], ['Stop and understand why it will be replaced', '先停下来，弄清为什么会重建'], ['Delete the state file', '删除状态文件']], 1,
        'Replacement can mean data loss; find the cause first.', '重建可能导致数据丢失，要先找出原因。'),
      Q('What does PowerShell pass between pipeline commands?', 'PowerShell 管道中传递的是什么？',
        [['Objects', '对象'], ['Plain text only', '只有纯文本'], ['Images', '图片']], 0,
        'PowerShell pipes objects with properties; Bash typically pipes text.', 'PowerShell 传递带属性的对象，Bash 通常传递文本。'),
    ],
  },
  s11: {
    analogy: b(
      'An error budget is like a monthly phone data allowance. If the target is 99%, 1% of requests may fail. Once most of the allowance is used, you slow down risky releases, just as you stop streaming videos near your data limit.',
      '错误预算像每月的手机流量包：目标 99% 就意味着有 1% 的请求可以失败。额度快用完时，就要放慢有风险的发布，就像流量快用完时停止看视频一样。',
    ),
    terms: [
      T('SLI', 'SLI', 'Service level indicator: good events divided by eligible events.', '服务水平指标：合格事件数除以有效事件数。'),
      T('SLO', 'SLO', 'Service level objective: the target for an SLI over a time window.', '服务水平目标：某个时间窗口内 SLI 要达到的目标。'),
      T('Error budget', '错误预算', 'The number of failures the SLO still allows in the window.', 'SLO 在该时间窗口内仍允许的失败次数。'),
    ],
    mistakes: [
      M('An SLO is a promise of 100%.', 'SLO 就是承诺 100% 可用。',
        'It deliberately allows a small failure rate that the team can spend.', '它有意允许少量失败，团队可以“花掉”这部分预算。'),
      M('A percentage alone is a complete report.', '只报一个百分比就够了。',
        'State the window, the count and what counted as good.', '要说明时间窗口、样本数量，以及什么算合格。'),
      M('Slow but successful requests count as good.', '慢但成功的请求也算合格。',
        'Only if your SLI says so. Here, late confirmations count as failures.', '要看 SLI 的定义；本课中超时的确认算作失败。'),
    ],
    quiz: [
      Q('With 5,000 eligible requests and a 99.5% target, how many may fail?', '5,000 个有效请求、目标 99.5%，最多允许失败多少个？',
        [['5', '5'], ['25', '25'], ['50', '50']], 1,
        '0.5% of 5,000 is 25.', '5,000 的 0.5% 是 25。'),
      Q('900 of 1,000 requests were good. What is the SLI?', '1,000 个请求中 900 个合格，SLI 是多少？',
        [['90%', '90%'], ['99%', '99%'], ['9%', '9%']], 0,
        '900 ÷ 1,000 = 90%.', '900 ÷ 1,000 = 90%。'),
    ],
  },
  s08: {
    analogy: b(
      'Observability is like a car dashboard. Metrics are the gauges, logs are the trip diary and traces follow one journey stop by stop. A good alert is the warning light that tells you what to do, not one that flashes all the time.',
      '可观测性像汽车仪表盘：指标是仪表，日志是行车日记，链路追踪逐站记录一次行程。好的告警像会告诉你该怎么做的警示灯，而不是一直在闪的灯。',
    ),
    terms: [
      T('Metric', '指标', 'A number recorded over time, such as error rate or latency.', '随时间记录的数值，例如错误率或延迟。'),
      T('Cardinality', '基数（Cardinality）', 'How many distinct label combinations a metric has; too many overloads the system.', '一个指标有多少种不同的标签组合，过多会拖垮系统。'),
      T('OpenTelemetry', 'OpenTelemetry', 'An open standard for collecting traces, metrics and logs.', '采集链路、指标和日志的开放标准。'),
    ],
    mistakes: [
      M('High CPU means users are affected.', 'CPU 高就说明用户受影响。',
        'Alert on user-facing signals: errors, latency and availability.', '应基于面向用户的信号告警：错误、延迟和可用性。'),
      M('Use user IDs as metric labels for detail.', '用用户 ID 当指标标签，信息更详细。',
        'Unbounded labels explode cardinality; put such detail in logs or traces.', '无上限的标签会让基数暴增，这类细节应放在日志或链路里。'),
      M('“A reboot fixed it” closes the incident.', '“重启好了”就可以关闭故障单。',
        'Record timeline, evidence, root cause and prevention.', '要记录时间线、证据、根因和预防措施。'),
    ],
    quiz: [
      Q('Which signal best shows that users can use a web service?', '哪个信号最能说明用户能正常使用网站服务？',
        [['VM power state', '虚拟机电源状态'], ['Successful HTTP requests with acceptable latency', '延迟可接受的成功 HTTP 请求'], ['Disk model number', '磁盘型号']], 1,
        'A real request is closest to the user’s experience.', '真实请求最接近用户的实际体验。'),
      Q('Which tool is commonly used to collect time-series metrics?', '哪个工具常用于采集时间序列指标？',
        [['Prometheus', 'Prometheus'], ['Terraform', 'Terraform'], ['Wireshark', 'Wireshark']], 0,
        'Prometheus scrapes and stores time-series metrics.', 'Prometheus 负责抓取并存储时间序列指标。'),
    ],
  },
};
