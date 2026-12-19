import { Course } from './types';

export const ALL_COURSES: Course[] = [
  // ==========================================
  // 1. BASIC COMPUTER KNOWLEDGE & CONCEPTS
  // ==========================================
  {
    id: 'comp-basics-101',
    title: 'Computer Hardware & Architecture Essentials',
    description: 'Understand how CPUs, RAM, storage drives, motherboards, PSUs, and system buses communicate to power modern computing.',
    icon: '💡',
    bgColor: 'bg-gradient-to-br from-amber-500 to-orange-600',
    category: 'Computer Basics',
    level: 'Beginner',
    duration: '45 mins',
    skills: ['CPU Architecture', 'RAM vs Storage', 'Motherboards & Buses', 'Power Delivery', 'I/O Interfaces'],
    modules: [
      { title: 'The Core Compute Engine (CPU & ALU)', duration: '10 min', summary: 'Clock cycles, multi-core processing, cache hierarchy (L1/L2/L3).' },
      { title: 'Volatile vs Non-Volatile Memory (RAM, NVMe, SSD)', duration: '12 min', summary: 'DDR5 memory timings, NVMe PCIe lanes, and storage bottlenecks.' },
      { title: 'Motherboard Topology & Expansion Buses', duration: '13 min', summary: 'Chipsets, PCIe Gen 4/5 throughput, VRM phases, and SATA vs M.2.' },
      { title: 'Power, Cooling & Diagnostic Indicators', duration: '10 min', summary: 'PSU 80 Plus ratings, thermal throttling, POST status LEDs.' }
    ],
    labCheatSheet: [
      'dxdiag - Windows DirectX Diagnostic Tool for full hardware overview',
      'msinfo32 - System Information utility (BIOS version, motherboard, RAM)',
      'wmic cpu get name, maxclockspeed, numberofcores - Quick CPU specs',
      'lscpu (Linux) - Detailed processor architecture breakdown'
    ],
    content: `
      <h2>1. Understanding the Von Neumann Architecture</h2>
      <p>Every modern computer is built upon fundamental architectural building blocks that work in synchronized harmony to fetch, decode, execute, and store instructions.</p>

      <h3>Core Hardware Components:</h3>
      <ul>
        <li><strong>Central Processing Unit (CPU):</strong> The brain of the computer that processes calculations via the Arithmetic Logic Unit (ALU) and coordinates system timing with Control Units. Modern CPUs feature multi-core threading and multi-level caching (L1, L2, and shared L3 cache) to minimize RAM latency.</li>
        <li><strong>Random Access Memory (RAM):</strong> High-speed, volatile temporary workspace. Once power is disconnected, all data in RAM is cleared. DDR5 operates at speeds exceeding 6000 MT/s over dual 32-bit sub-channels.</li>
        <li><strong>Non-Volatile Storage (SSD / NVMe / HDD):</strong> Long-term data retention. Modern NVMe (Non-Volatile Memory Express) SSDs communicate directly over PCIe lanes, achieving read speeds of 7,000+ MB/s compared to legacy SATA HDDs (150 MB/s).</li>
        <li><strong>Motherboard & Chipset:</strong> The central circuit board connecting all peripherals through dedicated buses (PCIe, USB, DMI).</li>
        <li><strong>Power Supply Unit (PSU):</strong> Converts AC wall power into regulated DC voltages (+12V, +5V, +3.3V) with safety rails against over-voltage and short circuits.</li>
      </ul>

      <h3>Binary & Data Storage Fundamentals</h3>
      <p>Computers process all information as electrical signals representing binary states: 0 (Off/Low Voltage) and 1 (On/High Voltage).</p>
      <ul>
        <li><strong>1 Bit:</strong> The smallest unit of digital data.</li>
        <li><strong>1 Byte (8 Bits):</strong> Represents a single ASCII character (e.g., 'A' = 01000001).</li>
        <li><strong>1 Kilobyte (KB):</strong> 1,024 Bytes.</li>
        <li><strong>1 Megabyte (MB):</strong> 1,024 KB (~1 high-res text document or song).</li>
        <li><strong>1 Gigabyte (GB):</strong> 1,024 MB (~Operating memory buffer).</li>
        <li><strong>1 Terabyte (TB):</strong> 1,024 GB (Modern mass storage volume).</li>
      </ul>
    `
  },
  {
    id: 'os-file-systems-101',
    title: 'Operating Systems & File Systems Demystified',
    description: 'Master how kernels manage system processes, memory paging, file systems (NTFS, ext4, APFS), and file permission security.',
    icon: '🗂️',
    bgColor: 'bg-gradient-to-br from-emerald-500 to-teal-700',
    category: 'Computer Basics',
    level: 'Beginner',
    duration: '50 mins',
    skills: ['Kernel Operations', 'Process Scheduling', 'NTFS vs ext4', 'File Permissions & ACLs', 'Memory Paging'],
    modules: [
      { title: 'The Kernel: Bridge between Hardware & Software', duration: '12 min', summary: 'Monolithic vs microkernels, user space vs kernel space (Ring 0 vs Ring 3).' },
      { title: 'Process & Memory Management', duration: '13 min', summary: 'Task Scheduler, context switching, virtual memory, and the swap/pagefile.' },
      { title: 'File System Architectures (NTFS, ext4, FAT32, exFAT)', duration: '15 min', summary: 'Inodes, Master File Table (MFT), journaling, and disk sectors.' },
      { title: 'Permissions, Access Control & Ownership', duration: '10 min', summary: 'Windows ACLs, Linux chmod/chown (Read, Write, Execute octal notations).' }
    ],
    labCheatSheet: [
      'tasklist / v - List all running Windows processes and memory consumption',
      'ps aux --sort=-%mem (Linux) - Top memory consuming processes',
      'icacls "C:\\Path\\To\\Folder" - View Windows NTFS permissions and security descriptors',
      'chmod 755 filename.sh (Linux) - Set rwxr-xr-x file permissions'
    ],
    content: `
      <h2>1. The Role of the Operating System Kernel</h2>
      <p>The Operating System (OS) is the foundational software layer that translates user interactions and application logic into direct hardware instructions. At its core sits the <strong>Kernel</strong>, executing with highest hardware privileges (Ring 0).</p>

      <h3>Kernel Responsibilities:</h3>
      <ul>
        <li><strong>Process Management:</strong> Allocating CPU time slices via preemptive scheduling so multiple applications appear to run simultaneously.</li>
        <li><strong>Memory Management & Virtual Memory:</strong> Isolating application address spaces. When RAM fills up, the OS swaps idle pages to the disk (<code>pagefile.sys</code> on Windows, <code>swap</code> on Linux).</li>
        <li><strong>Device Drivers:</strong> Translating standardized OS requests into device-specific firmware commands.</li>
      </ul>

      <h3>File System Comparison:</h3>
      <table>
        <thead>
          <tr>
            <th>File System</th>
            <th>Primary OS</th>
            <th>Max File Size</th>
            <th>Key Features</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>NTFS</strong></td>
            <td>Windows</td>
            <td>16 TB</td>
            <td>Journaling, file compression, granular ACL permissions, BitLocker support</td>
          </tr>
          <tr>
            <td><strong>ext4</strong></td>
            <td>Linux</td>
            <td>16 TB</td>
            <td>High-performance journaling, extent-based allocation, delayed allocation</td>
          </tr>
          <tr>
            <td><strong>FAT32</strong></td>
            <td>Universal</td>
            <td>4 GB</td>
            <td>High cross-platform compatibility, but lacks file journaling or permissions</td>
          </tr>
          <tr>
            <td><strong>exFAT</strong></td>
            <td>Universal / Flash</td>
            <td>128 PB</td>
            <td>Optimized for SD cards and external drives without 4GB file cap</td>
          </tr>
        </tbody>
      </table>
    `
  },
  {
    id: 'cyber-hygiene-networking-101',
    title: 'Networking & Everyday Cyber Hygiene',
    description: 'Learn the fundamentals of IP addressing, DNS resolution, Wi-Fi security, phishing defense, password managers, and multi-factor auth.',
    icon: '🛡️',
    bgColor: 'bg-gradient-to-br from-cyan-600 to-blue-700',
    category: 'Computer Basics',
    level: 'Beginner',
    duration: '40 mins',
    skills: ['IP Addresses & Subnets', 'DNS Resolution', 'Wi-Fi Encryption (WPA3)', 'MFA / 2FA Security', 'Phishing Defense'],
    modules: [
      { title: 'How Data Travels Across the Internet', duration: '10 min', summary: 'Packets, routers, switches, gateways, and NAT (Network Address Translation).' },
      { title: 'DNS: The Phonebook of the Web', duration: '10 min', summary: 'Root nameservers, TLDs, authoritative DNS, and DNS cache flushing.' },
      { title: 'Securing Home & Office Networks', duration: '10 min', summary: 'WPA2 vs WPA3, SSID isolation, guest VLANs, and firewall basics.' },
      { title: 'Everyday Cyber Defense Playbook', duration: '10 min', summary: 'Spotting spear-phishing, hardware security keys (FIDO2/YubiKey), and password vaults.' }
    ],
    labCheatSheet: [
      'ipconfig /all (Windows) - Display IP, MAC Address, DHCP Server, and DNS Servers',
      'ip a (Linux) - Display network interfaces and IP allocation',
      'nslookup example.com - Query DNS servers for host IP mappings',
      'ping 8.8.8.8 - Test basic Layer 3 IP connectivity to Google DNS'
    ],
    content: `
      <h2>1. The Anatomy of an Internet Connection</h2>
      <p>When you type a URL into a browser, your computer performs an instantaneous chain of network operations across the global Internet infrastructure.</p>

      <h3>The Network Path:</h3>
      <ol>
        <li><strong>Local IP & Gateway:</strong> Your device gets a private IP (e.g. <code>192.168.1.50</code>) from the router DHCP server.</li>
        <li><strong>DNS Resolution:</strong> The computer asks a DNS resolver (e.g. <code>1.1.1.1</code> or <code>8.8.8.8</code>) to translate the human-readable domain name into an IP address.</li>
        <li><strong>NAT (Network Address Translation):</strong> Your router replaces your private IP with its single public IP before sending packets over your ISP line.</li>
        <li><strong>TLS Handshake:</strong> Your browser and the remote server negotiate an encrypted HTTPS connection using cryptographic certificates.</li>
      </ol>

      <h3>Crucial Cyber Hygiene Rules:</h3>
      <ul>
        <li><strong>Multi-Factor Authentication (MFA):</strong> Always prefer Authenticator Apps (TOTP) or Hardware Security Keys (FIDO2 WebAuthn) over SMS verification.</li>
        <li><strong>Password Vaults:</strong> Never reuse passwords. Utilize zero-knowledge password managers with 16+ character randomized passphrases.</li>
        <li><strong>Phishing Identification:</strong> Always inspect the actual sender domain name, check for spoofed subdomains (e.g. <code>paypal.security-verify.com</code> vs <code>paypal.com</code>), and never execute unexpected attachments.</li>
      </ul>
    `
  },

  // ==========================================
  // 2. HELP DESK SPECIALIST TRACK
  // ==========================================
  {
    id: 'helpdesk-triage-101',
    title: 'Help Desk Tier 1 & Incident Triage Mastery',
    description: 'Master incident ticketing workflows (ServiceNow / Jira), SLA management, user empathy, active listening, and first-contact resolution.',
    icon: '🎧',
    bgColor: 'bg-gradient-to-br from-indigo-600 to-blue-700',
    category: 'Help Desk',
    level: 'Beginner',
    duration: '60 mins',
    skills: ['ServiceNow Ticketing', 'ITIL SLA Triage', 'Active Listening & De-escalation', 'First Contact Resolution (FCR)', 'Technical Documentation'],
    modules: [
      { title: 'The Lifecycle of an IT Service Ticket', duration: '15 min', summary: 'New, In Progress, Pending User, Escalated, Resolved, Closed states.' },
      { title: 'Incident Priority Matrix (Urgency vs Impact)', duration: '15 min', summary: 'Categorizing P1 (Critical Outage) down to P4 (Minor Request).' },
      { title: 'User Communication & De-escalation Strategies', duration: '15 min', summary: 'Translating technical jargon into clear steps and handling distressed callers.' },
      { title: 'Creating High-Impact Knowledge Base (KB) Articles', duration: '15 min', summary: 'Writing standard operating procedures (SOPs) for repeatable solutions.' }
    ],
    labCheatSheet: [
      'Steps to document: Problem statement, Error code, Steps reproduced, Troubleshooting performed, Final resolution.',
      'SLA Timers: P1 = 15 min response / 2h resolution; P2 = 1h response / 4h resolution; P3 = 4h response / 24h resolution.',
      'Quick remote access shortcut: Windows Key + Ctrl + Q (Launches Microsoft Quick Assist instantly)'
    ],
    content: `
      <h2>1. The Role of a Tier 1 Help Desk Specialist</h2>
      <p>As a Help Desk Specialist, you are the face of IT for the entire organization. Your primary objective is achieving high First-Contact Resolution (FCR) while delivering empathetic, efficient customer service.</p>

      <h3>The ITIL Incident Lifecycle:</h3>
      <ol>
        <li><strong>Incident Logging:</strong> Record caller details, affected system, location, and exact symptoms.</li>
        <li><strong>Categorization & Prioritization:</strong> Assign correct categorization (e.g. Hardware > Peripheral > Printer) and priority based on <em>Impact</em> (how many users affected) and <em>Urgency</em> (business deadline).</li>
        <li><strong>Initial Diagnosis:</strong> Verify if this is an individual user issue or a broader outage. Walk through standard diagnostic playbooks.</li>
        <li><strong>Resolution & Documentation:</strong> If resolved, record root cause and fix steps. If unresolved within SLA threshold (e.g., 15 minutes), escalate cleanly to Tier 2 with all diagnostic logs attached.</li>
      </ol>

      <h3>Handling Difficult User Conversations:</h3>
      <ul>
        <li><strong>Acknowledge & Validate:</strong> "I understand how frustrating it is to have your presentation interrupted right before your meeting. Let's fix this together."</li>
        <li><strong>Avoid Blame Language:</strong> Instead of "What did you do wrong?", ask "What was the last action taken right before the error appeared?"</li>
        <li><strong>Clear Instructions:</strong> Guide non-technical users step-by-step (e.g. "Look for the blue icon in the bottom right corner of your screen next to the clock").</li>
      </ul>
    `
  },
  {
    id: 'helpdesk-troubleshooting-methodology',
    title: 'Diagnostic Playbooks & Troubleshooting Theory',
    description: 'Master the 6-step CompTIA A+ diagnostic methodology, remote desktop assistance tools, Windows Event Viewer analysis, and boot recovery.',
    icon: '🔍',
    bgColor: 'bg-gradient-to-br from-violet-600 to-indigo-800',
    category: 'Help Desk',
    level: 'Intermediate',
    duration: '75 mins',
    skills: ['6-Step Troubleshooting Theory', 'Windows Event Viewer', 'Remote Support (RDP/Quick Assist)', 'Network Connectivity Diagnostics', 'Safe Mode Boot'],
    modules: [
      { title: 'CompTIA 6-Step Troubleshooting Framework', duration: '20 min', summary: 'Identify problem, establish theory, test theory, establish plan of action, verify functionality, document findings.' },
      { title: 'Windows Event Viewer & BSOD Analysis', duration: '20 min', summary: 'Decoding System/Application logs, Event IDs 41 (Kernel-Power), 1000 (App Crash).' },
      { title: 'Remote Diagnostic Tooling in Practice', duration: '20 min', summary: 'Quick Assist, RDP session management, shadow sessions, and remote CMD execution.' },
      { title: 'Interactive Help Desk Scenario Drills', duration: '15 min', summary: 'Simulating Outlook sync failures, printer spooler lockups, and IP address conflicts.' }
    ],
    labCheatSheet: [
      'eventvwr.msc - Open Windows Event Viewer',
      'net stop spooler && net start spooler - Restart frozen Windows Print Spooler',
      'sfc /scannow - Scan and repair corrupted Windows system files',
      'DISM /Online /Cleanup-Image /RestoreHealth - Repair damaged Windows component store',
      'ipconfig /release && ipconfig /renew - Re-obtain IP lease from DHCP'
    ],
    content: `
      <h2>1. The 6-Step CompTIA Troubleshooting Methodology</h2>
      <p>Structured problem solving eliminates guesswork and prevents accidental system damage.</p>

      <ol>
        <li><strong>Step 1: Identify the Problem</strong>
          <ul>
            <li>Gather user information, identify symptoms, question users, determine if anything has changed recently.</li>
            <li>Review system backups and environmental factors.</li>
          </ul>
        </li>
        <li><strong>Step 2: Establish a Theory of Probable Cause</strong>
          <ul>
            <li>Question the obvious (is the cable plugged in? is the switch powered on?).</li>
            <li>Consider multiple approaches (divide-and-conquer from Layer 1 physical up to Layer 7 application).</li>
          </ul>
        </li>
        <li><strong>Step 3: Test the Theory to Determine Cause</strong>
          <ul>
            <li>Once confirmed, determine next steps to resolve the issue. If the theory is not confirmed, re-establish a new theory or escalate.</li>
          </ul>
        </li>
        <li><strong>Step 4: Establish a Plan of Action & Implement the Solution</strong>
          <ul>
            <li>Consider corporate policies, downtime windows, and potential side-effects on other systems.</li>
          </ul>
        </li>
        <li><strong>Step 5: Verify Full System Functionality & Implement Preventive Measures</strong>
          <ul>
            <li>Have the user perform their actual workflow in front of you to confirm success.</li>
          </ul>
        </li>
        <li><strong>Step 6: Document Findings, Actions, and Outcomes</strong>
          <ul>
            <li>Update ticketing system and knowledge base so colleagues can solve the issue faster in the future.</li>
          </ul>
        </li>
      </ol>
    `
  },
  {
    id: 'helpdesk-ad-identity',
    title: 'Active Directory, Entra ID & User Provisioning',
    description: 'Learn enterprise identity management: creating users, resetting credentials, managing Organizational Units (OUs), Security Groups, and MFA.',
    icon: '👥',
    bgColor: 'bg-gradient-to-br from-blue-600 to-cyan-700',
    category: 'Help Desk',
    level: 'Intermediate',
    duration: '65 mins',
    skills: ['Active Directory Users & Computers (ADUC)', 'Microsoft Entra ID (Azure AD)', 'Group Policy (GPO)', 'RBAC Access Provisioning', 'MFA Reset Workflows'],
    modules: [
      { title: 'On-Premises Active Directory Architecture', duration: '15 min', summary: 'Domain Controllers, Kerberos authentication, OUs, and security groups.' },
      { title: 'Cloud Identity with Microsoft Entra ID', duration: '15 min', summary: 'Hybrid identity sync (Entra Connect), cloud-only users, and self-service password reset (SSPR).' },
      { title: 'User Onboarding & Offboarding Lifecycle', duration: '20 min', summary: 'Standardized provisioning checklists, licensing allocation, and mailbox delegation.' },
      { title: 'Troubleshooting Authentication & Lockout Issues', duration: '15 min', summary: 'Identifying bad password count, locked accounts, and cached credentials.' }
    ],
    labCheatSheet: [
      'dsa.msc - Launch Active Directory Users and Computers',
      'gpupdate /force - Force immediate Group Policy refresh on client endpoint',
      'gpresult /r - View applied Computer and User Group Policy Objects (GPOs)',
      'net user username /domain - Inspect user account lockout status and password expiration in AD',
      'whoami /groups - Display security groups the current logged-in user belongs to'
    ],
    content: `
      <h2>1. Enterprise Identity Fundamentals</h2>
      <p>Active Directory Domain Services (AD DS) and Microsoft Entra ID (formerly Azure Active Directory) form the identity backbone of 90%+ of global enterprise environments.</p>

      <h3>Core Active Directory Objects:</h3>
      <ul>
        <li><strong>Users & Service Accounts:</strong> Identity accounts assigned to humans or automated services.</li>
        <li><strong>Organizational Units (OUs):</strong> Logical containers used to organize accounts by department or location (e.g. <code>OU=Finance,OU=HQ,DC=company,DC=local</code>) and apply Group Policies.</li>
        <li><strong>Security Groups:</strong> Collections of users granted access permissions to fileshares, printers, or applications (Role-Based Access Control - RBAC).</li>
      </ul>

      <h3>Standard User Onboarding Checklist:</h3>
      <ol>
        <li>Verify approved HR ticket and manager sign-off.</li>
        <li>Create user in designated department OU following corporate naming conventions (e.g., <code>first.last@company.com</code>).</li>
        <li>Add user to baseline security groups (e.g., <code>SG-HQ-Users</code>, <code>SG-Finance-Read</code>).</li>
        <li>Assign Microsoft 365 license (E3/E5/Business Premium).</li>
        <li>Require password change on first logon and register for Microsoft Authenticator MFA.</li>
      </ol>
    `
  },

  // ==========================================
  // 3. IT OPERATIONS TRACK
  // ==========================================
  {
    id: 'itops-infra-fundamentals',
    title: 'IT Operations & Infrastructure Fundamentals',
    description: 'Understand enterprise ITIL 4 frameworks, service level agreements (SLAs), change management, high availability, and uptime monitoring.',
    icon: '⚙️',
    bgColor: 'bg-gradient-to-br from-slate-700 to-slate-900',
    category: 'IT Operations',
    level: 'Intermediate',
    duration: '70 mins',
    skills: ['ITIL 4 Framework', 'Change Advisory Boards (CAB)', 'High Availability & Redundancy', 'Monitoring & Alerting', 'Disaster Recovery (RPO/RTO)'],
    modules: [
      { title: 'The ITIL 4 Service Value System', duration: '20 min', summary: 'Service management, continuous improvement, and customer value co-creation.' },
      { title: 'Incident, Problem & Change Management', duration: '20 min', summary: 'Separating incident firefighting from root-cause problem investigation and CAB approvals.' },
      { title: 'Designing High Availability (N+1, Active-Active)', duration: '15 min', summary: 'Eliminating single points of failure (SPOF) across power, compute, and networking.' },
      { title: 'Disaster Recovery: RTO vs RPO Metrics', duration: '15 min', summary: 'Recovery Time Objective (RTO) vs Recovery Point Objective (RPO) planning.' }
    ],
    labCheatSheet: [
      'RTO (Recovery Time Objective): Maximum acceptable downtime before business disruption.',
      'RPO (Recovery Point Objective): Maximum acceptable data loss window measured in time.',
      'Change Management steps: Request for Change (RFC), Risk Assessment, Rollback Plan, CAB Approval, Implementation, Post-Implementation Review (PIR).'
    ],
    content: `
      <h2>1. The Foundation of IT Operations</h2>
      <p>IT Operations (ITOps) is responsible for the day-to-day administration, monitoring, maintenance, and availability of all organizational infrastructure, hardware, and services.</p>

      <h3>The ITIL 4 Core Practices:</h3>
      <ul>
        <li><strong>Incident Management:</strong> Rapid restoration of normal service operation with minimal business disruption.</li>
        <li><strong>Problem Management:</strong> Finding and eliminating the root cause of recurring incidents to prevent future outages.</li>
        <li><strong>Change Enablement / CAB:</strong> Reviewing proposed system modifications to assess risk, ensure testing validation, and mandate strict rollback procedures before execution.</li>
      </ul>

      <h3>Eliminating Single Points of Failure (SPOF):</h3>
      <p>Enterprise infrastructure relies on redundancy across every tier: dual power supplies (A+B power feeds), RAID 10 disk mirroring, teamed NICs (LACP), and multi-region cloud failovers.</p>
    `
  },
  {
    id: 'itops-powershell-automation',
    title: 'Automation & Scripting with PowerShell & Bash',
    description: 'Automate repetitive administration tasks, user batch creations, server health reports, and remote configuration via PowerShell and Bash.',
    icon: '⚡',
    bgColor: 'bg-gradient-to-br from-blue-700 to-indigo-900',
    category: 'IT Operations',
    level: 'Advanced',
    duration: '80 mins',
    skills: ['PowerShell Scripting', 'Bash Shell Scripting', 'Remote Management (WinRM / SSH)', 'Task Scheduling & Cron Jobs', 'Log Parsing & Telemetry'],
    modules: [
      { title: 'PowerShell Core Concepts: Objects over Text', duration: '20 min', summary: 'Cmdlet syntax (Verb-Noun), pipelines, filtering with Where-Object and Select-Object.' },
      { title: 'Automating Active Directory with PowerShell', duration: '20 min', summary: 'Bulk provisioning with Import-Csv, New-ADUser, and automated group assignments.' },
      { title: 'Linux Bash Administration & Automation', duration: '20 min', summary: 'Variables, conditional loops, cron scheduling, and grep/awk/sed text wrangling.' },
      { title: 'Remote Automation at Scale', duration: '20 min', summary: 'Invoke-Command across 100+ endpoints via PowerShell Remoting and Ansible basics.' }
    ],
    labCheatSheet: [
      'Get-Service | Where-Object {$_.Status -eq "Stopped" -and $_.StartType -eq "Automatic"} - Find crashed auto services',
      'Import-Csv users.csv | ForEach-Object { New-ADUser -Name $_.Name -AccountPassword (ConvertTo-SecureString $_.Pass -AsPlainText -Force) -Enabled $true }',
      '0 2 * * * /scripts/backup.sh > /var/log/backup.log 2>&1 (Linux Cron - Runs daily at 2:00 AM)',
      'crontab -l - View active cron jobs on Linux server'
    ],
    content: `
      <h2>1. The Power of Automation in IT Operations</h2>
      <p>Modern IT professionals never perform a manual task more than twice without scripting it. Automation eliminates human error, ensures consistency, and allows small teams to manage thousands of endpoints.</p>

      <h3>PowerShell Object Pipeline:</h3>
      <p>Unlike traditional Unix shells that pass unstructured plaintext streams, PowerShell passes rich .NET objects containing properties and methods down the pipeline.</p>

      <pre><code># Find all user accounts inactive for more than 90 days and disable them
$CutoffDate = (Get-Date).AddDays(-90)
Get-ADUser -Filter {LastLogonDate -lt $CutoffDate -and Enabled -eq $true} -Properties LastLogonDate | 
    Select-Object Name, UserPrincipalName, LastLogonDate | 
    ForEach-Object {
        Write-Output "Disabling stale account: $($_.Name)"
        Disable-ADAccount -Identity $_.UserPrincipalName
    }</code></pre>
    `
  },
  {
    id: 'itops-network-operations',
    title: 'Network Operations, DNS, DHCP & Monitoring',
    description: 'Deep dive into enterprise routing, VLAN switching, DHCP scope management, DNS zone configuration, and SNMP/Syslog monitoring.',
    icon: '🌐',
    bgColor: 'bg-gradient-to-br from-cyan-700 to-slate-900',
    category: 'IT Operations',
    level: 'Advanced',
    duration: '85 mins',
    skills: ['TCP/IP & Subnetting', 'VLAN Segmentation', 'DHCP Scope Management', 'DNS Records (A, CNAME, MX, TXT)', 'SNMP & Syslog Telemetry'],
    modules: [
      { title: 'Enterprise TCP/IP Subnetting & CIDR Notation', duration: '25 min', summary: 'Calculating /24, /26, /28 subnets, network addresses, and broadcast domains.' },
      { title: 'VLANs & 802.1Q Trunking', duration: '20 min', summary: 'Isolating voice, corporate, guest, and IoT traffic across managed switches.' },
      { title: 'Enterprise DNS & DHCP Infrastructure', duration: '20 min', summary: 'DHCP DORA process, lease durations, split-brain DNS, and SPF/DKIM TXT records.' },
      { title: 'Network Observability & Packet Analysis', duration: '20 min', summary: 'Wireshark packet capture analysis, SNMP trap polling, and Syslog servers.' }
    ],
    labCheatSheet: [
      'tracert -d 8.8.8.8 (Windows) / traceroute (Linux) - Trace hop-by-hop packet route',
      'netstat -ano | findstr :443 - Check listening ports and associated Process IDs (PID)',
      'Resolve-DnsName -Name internal.corp.net -Server 10.0.0.1 - Query specific DNS server in PowerShell',
      'tcpdump -i eth0 port 53 -n (Linux) - Live inspect all DNS traffic on interface'
    ],
    content: `
      <h2>1. The 7 Layers of the OSI Reference Model</h2>
      <p>When troubleshooting network outages, systematic engineers isolate issues from bottom (Physical) to top (Application):</p>

      <ul>
        <li><strong>Layer 1 (Physical):</strong> Ethernet cables, fiber optic transceivers, wireless radio frequency.</li>
        <li><strong>Layer 2 (Data Link):</strong> MAC addresses, network switches, VLAN tagging (802.1Q).</li>
        <li><strong>Layer 3 (Network):</strong> IP addressing, routers, packet routing protocols (BGP, OSPF).</li>
        <li><strong>Layer 4 (Transport):</strong> TCP (reliable, connection-oriented) vs UDP (fast, connectionless).</li>
        <li><strong>Layer 5-7 (Session, Presentation, Application):</strong> TLS encryption, HTTP/HTTPS, DNS, SSH, DHCP.</li>
      </ul>
    `
  },

  // ==========================================
  // 4. DESKTOP ANALYST TRACK
  // ==========================================
  {
    id: 'desktop-hardware-diagnostics',
    title: 'Enterprise Hardware Diagnostics & Repair',
    description: 'Diagnose component-level hardware faults: RAM corruption (MemTest86), SSD SMART degradation, motherboard POST codes, and BitLocker recovery.',
    icon: '🖥️',
    bgColor: 'bg-gradient-to-br from-teal-600 to-cyan-800',
    category: 'Desktop Analyst',
    level: 'Intermediate',
    duration: '70 mins',
    skills: ['POST Beep / LED Diagnostics', 'MemTest86 Memory Audits', 'SMART Drive Telemetry', 'BitLocker TPM Management', 'Thermal & Power Benchmarking'],
    modules: [
      { title: 'The Power-On Self-Test (POST) Sequence', duration: '15 min', summary: 'Decoding Dell/HP/Lenovo diagnostic LED flash codes and motherboard beeps.' },
      { title: 'Memory Fault Isolation & Stress Testing', duration: '20 min', summary: 'Isolating intermittent BSODs (MEMORY_MANAGEMENT) using Windows Memory Diagnostic and MemTest86.' },
      { title: 'Storage Drive Health & SMART Parameters', duration: '15 min', summary: 'Reallocated sector counts, wear-level indicators, and CrystalDiskInfo telemetry.' },
      { title: 'BitLocker Drive Encryption & TPM 2.0', duration: '20 min', summary: 'Managing Platform Configuration Registers (PCRs), BitLocker recovery keys, and clearing TPM.' }
    ],
    labCheatSheet: [
      'manage-bde -status C: - Inspect BitLocker encryption status and protection method',
      'manage-bde -protectors -get C: - Retrieve the 48-digit numerical BitLocker Recovery Key',
      'wmic diskdrive get model, status, statusinfo - Check drive SMART pass/fail condition',
      'mdsched.exe - Launch Windows Memory Diagnostic tool on next reboot'
    ],
    content: `
      <h2>1. Hardware Diagnostics in Enterprise Fleet Management</h2>
      <p>As a Desktop Analyst, you maintain the physical and operational integrity of hundreds to thousands of laptops, workstations, and executive endpoints.</p>

      <h3>Diagnostic Step-by-Step for No-POST / No-Boot:</h3>
      <ol>
        <li><strong>Perform a Hard Reset:</strong> Disconnect AC power, remove external peripherals, hold the power button for 30 seconds to drain motherboard capacitors (fleapower).</li>
        <li><strong>Observe LED Blink Codes:</strong> Note the sequence (e.g. Dell 3 Amber, 5 White = Motherboard RTC failure; 2 Amber, 4 White = Memory RAM failure).</li>
        <li><strong>Minimum-to-POST Test:</strong> Disconnect all non-essential components (extra RAM sticks, secondary drives, discrete GPU) to isolate the failing part.</li>
      </ol>
    `
  },
  {
    id: 'desktop-imaging-intune',
    title: 'Modern Endpoint Management & Windows Autopilot',
    description: 'Provision and manage enterprise fleets with Microsoft Intune, Windows Autopilot, SCCM, policy configuration profiles, and app packaging.',
    icon: '📦',
    bgColor: 'bg-gradient-to-br from-indigo-700 to-purple-900',
    category: 'Desktop Analyst',
    level: 'Advanced',
    duration: '80 mins',
    skills: ['Microsoft Intune Endpoint Manager', 'Windows Autopilot OOBE', 'Win32 App Packaging (.intunewin)', 'Configuration Profiles & Compliance', 'Zero-Touch Provisioning'],
    modules: [
      { title: 'The Evolution: Monolithic Golden Images vs Cloud Autopilot', duration: '20 min', summary: 'Why modern IT replaced Sysprep/Ghost images with cloud-driven declarative policies.' },
      { title: 'Windows Autopilot Deployment Lifecycle', duration: '20 min', summary: 'Hardware Hash harvesting, enrollment status pages (ESP), and user-driven Azure AD join.' },
      { title: 'Application Packaging with Intune Win32 App Prep Tool', duration: '20 min', summary: 'Converting .exe / .msi installers into .intunewin packages with detection rules.' },
      { title: 'Compliance Policies & Conditional Access', duration: '20 min', summary: 'Enforcing BitLocker, minimum OS build, and EDR antivirus before granting corporate access.' }
    ],
    labCheatSheet: [
      'Get-WindowsAutoPilotInfo.ps1 -Online - Collect and upload hardware hash directly to Intune tenant',
      'C:\\ProgramData\\Microsoft\\IntuneManagementExtension\\Logs\\IntuneManagementExtension.log - Primary Intune client log file',
      'winget install --id Microsoft.VisualStudioCode --silent - Silent application deployment via Windows Package Manager'
    ],
    content: `
      <h2>1. Zero-Touch Deployment with Windows Autopilot</h2>
      <p>Traditional IT required hours of manual technician time imaging a device with USB drives. With Microsoft Intune and Windows Autopilot, a brand new laptop is shipped directly from the factory to the user's home.</p>

      <h3>The Autopilot Sequence:</h3>
      <ol>
        <li>User powers on laptop and connects to Wi-Fi.</li>
        <li>Windows contacts Microsoft Cloud, identifies the machine hardware hash, and applies company branding.</li>
        <li>User signs in with company email and MFA.</li>
        <li>Intune automatically installs corporate software, configures BitLocker encryption, applies Wi-Fi certificates, and locks down the device in minutes.</li>
      </ol>
    `
  },
  {
    id: 'desktop-security-edr',
    title: 'Endpoint Security, EDR & Malware Remediation',
    description: 'Isolate compromised endpoints, analyze malicious startup persistence, inspect registry keys, and configure Microsoft Defender for Endpoint.',
    icon: '🔒',
    bgColor: 'bg-gradient-to-br from-rose-600 to-red-900',
    category: 'Desktop Analyst',
    level: 'Advanced',
    duration: '75 mins',
    skills: ['EDR Alert Triage', 'Endpoint Network Isolation', 'Autoruns & Registry Persistence', 'Threat Remediation', 'Secure Boot & TPM Policies'],
    modules: [
      { title: 'Endpoint Detection & Response (EDR) Architecture', duration: '20 min', summary: 'Behavioral telemetry vs traditional signature-based antivirus scanners.' },
      { title: 'Investigating Persistence Mechanisms', duration: '20 min', summary: 'Scheduled tasks, Run/RunOnce registry keys, startup folder scripts, and WMI event subscriptions.' },
      { title: 'Incident Containment & Machine Isolation', duration: '15 min', summary: 'Cutting network connectivity while maintaining cloud EDR communication tunnel.' },
      { title: 'Root Cause Analysis & Fleet Remediation', duration: '20 min', summary: 'Collecting forensic triage packages and applying global hash blacklists.' }
    ],
    labCheatSheet: [
      'autorunsc.exe -a * -m -v (Sysinternals) - Scan all endpoint startup locations and check VirusTotal signatures',
      'reg query "HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" - Inspect machine startup registry entries',
      'Get-MpThreatDetection - PowerShell command to list all recent Defender threat alerts'
    ],
    content: `
      <h2>1. Responding to Active Endpoint Threats</h2>
      <p>When an EDR sensor flags an active threat (such as ransomware or credential dumping), Desktop Analysts must act swiftly to contain the infection before lateral movement occurs across the network.</p>

      <h3>The Rapid Containment Playbook:</h3>
      <ol>
        <li><strong>Isolate Immediately:</strong> Use EDR dashboard to sever network access (allowing only security telemetry).</li>
        <li><strong>Do NOT Power Off:</strong> Powering off wipes volatile RAM memory containing active malware payloads and encryption keys needed for forensic analysis.</li>
        <li><strong>Collect Memory & Triage Logs:</strong> Dump process memory trees and examine parent-child execution (e.g. <code>WINWORD.EXE</code> spawning <code>powershell.exe</code> with base64 encoded flags).</li>
        <li><strong>Eradicate & Re-image:</strong> Wipe and re-provision the endpoint to guarantee total removal of persistent rootkits.</li>
      </ol>
    `
  },

  // ==========================================
  // 5. WEB & SOFTWARE ENGINEERING
  // ==========================================
  {
    id: 'web-101',
    title: 'Web Development 101: Modern HTML, CSS & JavaScript',
    description: 'Learn modern responsive layouts with Flexbox and CSS Grid, semantic HTML5, and foundational JavaScript DOM manipulation.',
    icon: '🌐',
    bgColor: 'bg-gradient-to-br from-blue-500 to-indigo-600',
    category: 'Web Development',
    level: 'Beginner',
    duration: '60 mins',
    skills: ['Semantic HTML5', 'CSS Grid & Flexbox', 'JavaScript ES6+', 'DOM API', 'Responsive Design'],
    modules: [
      { title: 'Semantic Web & Accessibility (a11y)', duration: '15 min', summary: 'Building accessible structures with ARIA landmarks and semantic markup.' },
      { title: 'Modern CSS Layouts (Grid, Flexbox, Tailwind)', duration: '20 min', summary: 'Fluid container systems, mobile-first responsive breakpoints, and CSS variables.' },
      { title: 'JavaScript Fundamentals & Async Operations', duration: '25 min', summary: 'Promises, Async/Await, Fetch API, and Event Loop mechanics.' }
    ],
    labCheatSheet: [
      'document.querySelector(".target").addEventListener("click", e => ...)',
      'fetch("https://api.example.com/data").then(res => res.json())',
      'display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));'
    ],
    content: `
      <h2>1. The Core Trio of the Modern Web</h2>
      <p>Every website is powered by HTML for structure, CSS for presentation, and JavaScript for interactive behavior.</p>

      <h3>Key Web Standards:</h3>
      <ul>
        <li><strong>HTML5 Semantic Tags:</strong> Using <code>&lt;main&gt;</code>, <code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;section&gt;</code>, and <code>&lt;article&gt;</code> improves search engine indexing and screen reader accessibility.</li>
        <li><strong>Responsive CSS:</strong> Utilizing CSS Grid and media queries ensures seamless viewing across mobile smartphones, tablets, and ultra-wide desktop monitors.</li>
        <li><strong>Asynchronous JavaScript:</strong> Interacting with RESTful APIs using modern <code>async/await</code> syntax to render dynamic content without page refreshes.</li>
      </ul>
    `
  },
  {
    id: 'react-mastery',
    title: 'React 19 & High-Performance State Architecture',
    description: 'Master component composition, custom hooks, React 19 Server Actions, optimistic UI updates, and performance memoization.',
    icon: '⚛️',
    bgColor: 'bg-gradient-to-br from-indigo-600 to-purple-800',
    category: 'Web Development',
    level: 'Advanced',
    duration: '90 mins',
    skills: ['React 19 Hooks', 'Custom Hook Design', 'Optimistic UI', 'Component Lifecycle', 'Performance Profiling'],
    modules: [
      { title: 'React Core Philosophy & Virtual DOM Reconciliation', duration: '20 min', summary: 'Fiber architecture, batching updates, and pure functional rendering.' },
      { title: 'Custom Hooks & State Management', duration: '25 min', summary: 'Encapsulating complex data logic and building resilient custom hooks.' },
      { title: 'React 19 Server Actions & Optimistic Hooks', duration: '25 min', summary: 'useOptimistic, useActionState, and seamless form mutations.' },
      { title: 'Memory Leaks & Performance Tuning', duration: '20 min', summary: 'React DevTools profiler, useCallback, useMemo, and virtualization.' }
    ],
    labCheatSheet: [
      'const [optimisticState, setOptimisticState] = useOptimistic(state, updateFn);',
      'const value = useMemo(() => computeExpensiveValue(a, b), [a, b]);',
      'const debouncedCallback = useCallback(() => handler(), [deps]);'
    ],
    content: `
      <h2>1. Modern Component Architecture in React</h2>
      <p>React enables declarative, component-driven user interfaces. With React 19, actions and optimistic mutations unify client-side state with asynchronous backend transactions.</p>
    `
  },
  {
    id: 'system-design',
    title: 'Enterprise System Design & Distributed Scalability',
    description: 'Architect resilient multi-region cloud services, caching tiers (Redis), database sharding, rate limiters, and event-driven message queues (Kafka).',
    icon: '🏗️',
    bgColor: 'bg-gradient-to-br from-purple-700 to-pink-900',
    category: 'Systems & Cloud',
    level: 'Expert',
    duration: '100 mins',
    skills: ['CAP Theorem', 'Distributed Caching (Redis)', 'Message Queues (Kafka / SQS)', 'Database Sharding & Replication', 'Load Balancing Algorithms'],
    modules: [
      { title: 'Distributed Systems Foundations & CAP Theorem', duration: '25 min', summary: 'Consistency, Availability, and Partition Tolerance trade-offs in global networks.' },
      { title: 'Scalable Caching & Database Sharding', duration: '25 min', summary: 'Write-through vs Cache-aside patterns with Redis, consistent hashing, and primary-replica replication.' },
      { title: 'Event-Driven Architectures with Message Queues', duration: '25 min', summary: 'Decoupling services with Apache Kafka, RabbitMQ, and handling dead-letter queues.' },
      { title: 'System Design Interview Blueprint', duration: '25 min', summary: 'Designing a real-time collaborative workspace with WebSockets and CRDTs.' }
    ],
    labCheatSheet: [
      'Consistent Hashing ring formula: Minimizes key redistribution when nodes are added/removed',
      'Token Bucket Rate Limiter: Allows burst traffic up to capacity while refilling at constant rate',
      'Circuit Breaker Pattern: Closed -> Open -> Half-Open states to prevent cascading microservice collapse'
    ],
    content: `
      <h2>1. Principles of High-Scale System Design</h2>
      <p>When scaling applications to millions of concurrent users, single-server architectures fail. Distributed systems require stateless application tiers, distributed in-memory caching, read replicas, and asynchronous event streaming.</p>
    `
  }
];

export const BEGINNER_COURSES = ALL_COURSES.filter(c => c.level === 'Beginner');
export const ADVANCED_COURSES = ALL_COURSES.filter(c => c.level === 'Intermediate' || c.level === 'Advanced');
export const EXPERT_COURSES = ALL_COURSES.filter(c => c.level === 'Expert');
