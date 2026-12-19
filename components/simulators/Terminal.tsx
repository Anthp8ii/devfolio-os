import React, { useState, useEffect, useRef } from 'react';
import { Directory, FileSystemNode } from './filesystem';

interface TerminalProps {
    user: string;
    hostname: string;
    initialPath: string[];
    fileSystem: Directory;
    promptSymbol: string;
    welcomeMessage: string;
}

const Terminal: React.FC<TerminalProps> = ({ user, hostname, initialPath, fileSystem, promptSymbol, welcomeMessage }) => {
    const [lines, setLines] = useState<React.ReactNode[]>([welcomeMessage]);
    const [currentPath, setCurrentPath] = useState<string[]>(initialPath);
    const [history, setHistory] = useState<string[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const inputRef = useRef<HTMLInputElement>(null);
    const terminalBodyRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        inputRef.current?.focus();
        if (terminalBodyRef.current) {
            terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
        }
    }, [lines]);

    const getNodeFromPath = (path: string[], fs: Directory): FileSystemNode | null => {
        let node: FileSystemNode = fs;
        // Handle root case for windows 'C:'
        const pathParts = promptSymbol === '>' && path[0] === 'C:' ? path.slice(1) : path;
        
        for (const part of pathParts) {
            if (node.type === 'directory' && Object.prototype.hasOwnProperty.call(node.children, part)) {
                node = node.children[part];
            } else {
                return null;
            }
        }
        return node;
    };
    
    const resolvePath = (rawPath: string): string[] | null => {
        const isWindows = promptSymbol === '>';
        const separator = isWindows ? '\\' : '/';

        if (rawPath === '~' || rawPath === '') {
            return initialPath;
        }
        
        let newPathParts;
        if (isWindows ? /^[a-zA-Z]:\\/.test(rawPath) : rawPath.startsWith('/')) {
             newPathParts = isWindows ? rawPath.split(separator) : rawPath.split(separator).filter(p => p);
        } else {
            newPathParts = [...currentPath];
            const parts = rawPath.split(separator).filter(p => p);
            for(const part of parts){
                 if (part === '..') {
                    if (newPathParts.length > (isWindows ? 1 : (initialPath.length > 0 ? 1 : 0))) newPathParts.pop();
                } else if (part !== '.') {
                    newPathParts.push(part);
                }
            }
        }
        
        const node = getNodeFromPath(newPathParts, fileSystem);
        if (node && node.type === 'directory') {
            return newPathParts;
        }
        
        return null;
    }

    const executeCommand = (command: string) => {
        const [cmd, ...args] = command.trim().split(/\s+/);
        let output: React.ReactNode[] = [];

        const currentNode = getNodeFromPath(currentPath, fileSystem);

        if (!currentNode || currentNode.type !== 'directory') {
            output.push(<span className="text-red-400">Error: Current path is not a directory. Please reset.</span>);
            setLines(prev => [...prev, ...output]);
            return;
        }

        switch (cmd.toLowerCase()) {
            case 'help':
                output.push(
                    <div className="space-y-1 text-slate-300 font-mono text-xs">
                        <div className="text-cyan-400 font-bold">⚡ Available JINCX VM Hypervisor Commands:</div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 text-[11px] pt-1">
                            <span><code className="text-amber-400">ls / dir</code> - List files</span>
                            <span><code className="text-amber-400">cd [path]</code> - Change directory</span>
                            <span><code className="text-amber-400">pwd</code> - Print working directory</span>
                            <span><code className="text-amber-400">cat [file]</code> - View file contents</span>
                            <span><code className="text-amber-400">neofetch</code> - OS & System telemetry</span>
                            <span><code className="text-amber-400">htop / top</code> - Process monitor</span>
                            <span><code className="text-amber-400">ps aux</code> - Process snapshot</span>
                            <span><code className="text-amber-400">uname -a</code> - Kernel version</span>
                            <span><code className="text-amber-400">uptime</code> - System uptime & load</span>
                            <span><code className="text-amber-400">ping [host]</code> - Network ICMP check</span>
                            <span><code className="text-amber-400">curl [url]</code> - HTTP client request</span>
                            <span><code className="text-amber-400">ip a / ifconfig</code> - Network interfaces</span>
                            <span><code className="text-amber-400">docker ps</code> - Container daemon</span>
                            <span><code className="text-amber-400">nmap [host]</code> - Port & security scan</span>
                            <span><code className="text-amber-400">whoami</code> - Active user session</span>
                            <span><code className="text-amber-400">date</code> - System timestamp</span>
                            <span><code className="text-amber-400">clear / cls</code> - Clear terminal screen</span>
                        </div>
                    </div>
                );
                break;
            case 'neofetch':
                output.push(
                    <div className="font-mono text-xs text-slate-200 flex flex-col sm:flex-row gap-4 py-2 border-y border-white/10 my-2">
                        <pre className="text-cyan-400 font-bold leading-none select-none text-[10px]">
{hostname === 'kali' ? `
       .---.
      /     \\
     | () () |
      \\  -  /
       \`---\`
   KALI CYBER
` : hostname === 'zen' ? `
      /\\
     /  \\
    /\\   \\
   /      \\
  /   ,,   \\
 /   |  |  -\\
/_-''    ''-_\\
   ARCH LINUX
` : hostname === 'alpine' ? `
   /\\ /\\
  /  /  \\
 /  /    \\
/  /  /\\  \\
  /  /  \\  \\
 /__/    \\__\\
  ALPINE MUSL
` : `
     _
    (_) >
   /    \\
  |      |
   \\____/
  JINCX VM
`}
                        </pre>
                        <div className="space-y-0.5 text-[11px]">
                            <div className="text-emerald-400 font-bold">{user}@{hostname}</div>
                            <div className="text-slate-500">----------------------</div>
                            <div><strong className="text-slate-400">OS:</strong> {hostname === 'kali' ? 'Kali GNU/Linux Rolling 2026' : hostname === 'zen' ? 'Arch Linux (Zen Kernel 6.10)' : hostname === 'alpine' ? 'Alpine Linux v3.20 (musl)' : hostname === 'macos' ? 'macOS Sequoia 15.3 (Darwin arm64)' : hostname === 'win' || promptSymbol === '>' ? 'Windows 11 Enterprise (24H2)' : 'Ubuntu 24.04.1 LTS (Noble Numbat)'}</div>
                            <div><strong className="text-slate-400">Host:</strong> JINCX WebAssembly Hypervisor v3.4</div>
                            <div><strong className="text-slate-400">Kernel:</strong> {hostname === 'kali' ? '6.6.9-kali1-amd64' : hostname === 'zen' ? '6.10.4-zen1-1-zen' : hostname === 'alpine' ? '6.6.32-0-virt' : '6.8.0-40-generic'}</div>
                            <div><strong className="text-slate-400">Uptime:</strong> 4 days, 16 hours, 28 mins</div>
                            <div><strong className="text-slate-400">Packages:</strong> 1842 (dpkg), 14 (flatpak), 8 (docker)</div>
                            <div><strong className="text-slate-400">Shell:</strong> {promptSymbol === '#' ? 'bash 5.2.21' : promptSymbol === '>' ? 'PowerShell 7.4.2' : 'zsh 5.9'}</div>
                            <div><strong className="text-slate-400">CPU:</strong> AMD EPYC 9654 (8 vCPUs @ 3.80GHz)</div>
                            <div><strong className="text-slate-400">Memory:</strong> 3,421MiB / 16,384MiB (20%)</div>
                            <div className="flex gap-1 pt-1.5">
                                <span className="w-3 h-3 bg-red-500 rounded-sm inline-block" />
                                <span className="w-3 h-3 bg-green-500 rounded-sm inline-block" />
                                <span className="w-3 h-3 bg-yellow-500 rounded-sm inline-block" />
                                <span className="w-3 h-3 bg-blue-500 rounded-sm inline-block" />
                                <span className="w-3 h-3 bg-purple-500 rounded-sm inline-block" />
                                <span className="w-3 h-3 bg-cyan-500 rounded-sm inline-block" />
                                <span className="w-3 h-3 bg-white rounded-sm inline-block" />
                            </div>
                        </div>
                    </div>
                );
                break;
            case 'uname':
            case 'uname -a':
                output.push(
                    <div className="font-mono text-xs text-slate-300">
                        {`Linux ${hostname} 6.8.0-40-generic #40-Ubuntu SMP PREEMPT_DYNAMIC Sun Jan 25 14:20:00 UTC 2026 x86_64 x86_64 x86_64 GNU/Linux`}
                    </div>
                );
                break;
            case 'uptime':
                output.push(
                    <div className="font-mono text-xs text-slate-300">
                        {` 13:08:42 up 4 days, 16:28,  1 user,  load average: 0.12, 0.08, 0.04`}
                    </div>
                );
                break;
            case 'top':
            case 'htop':
                output.push(
                    <div className="font-mono text-xs text-slate-200 bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex justify-between text-cyan-400 font-bold border-b border-slate-800 pb-1">
                            <span>Tasks: 104 total, 2 running, 102 sleeping</span>
                            <span>Mem: 3.4G / 16.0G</span>
                        </div>
                        <div className="grid grid-cols-6 font-bold text-slate-400 text-[11px] pt-1">
                            <span>PID</span>
                            <span>USER</span>
                            <span>PR</span>
                            <span>%CPU</span>
                            <span>%MEM</span>
                            <span>COMMAND</span>
                        </div>
                        <div className="grid grid-cols-6 text-[11px] text-emerald-400 font-mono">
                            <span>1</span><span>root</span><span>20</span><span>0.1</span><span>0.4</span><span>systemd</span>
                        </div>
                        <div className="grid grid-cols-6 text-[11px] text-slate-300 font-mono">
                            <span>842</span><span>visitor</span><span>20</span><span>1.2</span><span>2.1</span><span>dockerd</span>
                        </div>
                        <div className="grid grid-cols-6 text-[11px] text-slate-300 font-mono">
                            <span>1024</span><span>visitor</span><span>20</span><span>4.8</span><span>8.5</span><span>code-server</span>
                        </div>
                        <div className="grid grid-cols-6 text-[11px] text-slate-300 font-mono">
                            <span>1840</span><span>visitor</span><span>20</span><span>0.0</span><span>1.2</span><span>bash</span>
                        </div>
                    </div>
                );
                break;
            case 'ps':
            case 'ps aux':
                output.push(
                    <div className="font-mono text-xs text-slate-300 space-y-0.5">
                        <div className="text-slate-500 font-bold">USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND</div>
                        <div>root         1  0.0  0.1 168240 12044 ?        Ss   Jan25   0:04 /sbin/init</div>
                        <div>root       412  0.0  0.2  72104 18240 ?        S    Jan25   0:01 /lib/systemd/systemd-journald</div>
                        <div>{user}     1042  0.1  0.4  14210  4210 pts/0    Ss   13:00   0:00 -{promptSymbol === '>' ? 'powershell' : 'bash'}</div>
                        <div>{user}     1098  0.0  0.1  11280  2840 pts/0    R+   13:08   0:00 ps aux</div>
                    </div>
                );
                break;
            case 'ping':
                output.push(
                    <div className="font-mono text-xs text-slate-300 space-y-0.5">
                        <div className="text-slate-400">PING {args[0] || 'jincx.io'} (104.21.55.2): 56 data bytes</div>
                        <div>64 bytes from 104.21.55.2: icmp_seq=0 ttl=57 time=12.4 ms</div>
                        <div>64 bytes from 104.21.55.2: icmp_seq=1 ttl=57 time=11.8 ms</div>
                        <div>64 bytes from 104.21.55.2: icmp_seq=2 ttl=57 time=12.1 ms</div>
                        <div className="text-emerald-400 font-bold pt-1">--- {args[0] || 'jincx.io'} ping statistics --- 3 packets transmitted, 3 received, 0% packet loss</div>
                    </div>
                );
                break;
            case 'curl':
            case 'wget':
                output.push(
                    <div className="font-mono text-xs text-slate-300 bg-slate-950 p-2 rounded border border-slate-800">
                        <div className="text-emerald-400 font-bold mb-1">HTTP/2 200 OK</div>
                        <div className="text-slate-400 text-[10px]">server: JINCX-Edge-Gateway</div>
                        <div className="text-slate-400 text-[10px]">content-type: application/json; charset=utf-8</div>
                        <pre className="text-cyan-300 text-xs mt-1">
{`{
  "status": "success",
  "endpoint": "${args[0] || 'https://api.jincx.io/health'}",
  "mesh_node": "us-east1-worker-04",
  "latency_ms": 14.2,
  "zero_trust": true
}`}
                        </pre>
                    </div>
                );
                break;
            case 'ip':
            case 'ifconfig':
                output.push(
                    <div className="font-mono text-xs text-slate-300 space-y-1">
                        <div><strong className="text-cyan-400">eth0:</strong> flags=4163&lt;UP,BROADCAST,RUNNING,MULTICAST&gt; mtu 1500</div>
                        <div className="pl-4">inet 192.168.122.45  netmask 255.255.255.0  broadcast 192.168.122.255</div>
                        <div className="pl-4 text-slate-500">ether 52:54:00:1a:2b:3c  txqueuelen 1000  (Virtual TAP)</div>
                        <div><strong className="text-cyan-400">lo:</strong> flags=73&lt;UP,LOOPBACK,RUNNING&gt; mtu 65536</div>
                        <div className="pl-4">inet 127.0.0.1  netmask 255.0.0.0</div>
                    </div>
                );
                break;
            case 'docker':
                output.push(
                    <div className="font-mono text-xs text-slate-300 space-y-1">
                        <div className="text-slate-400 font-bold">CONTAINER ID   IMAGE                 COMMAND                  CREATED         STATUS         PORTS                    NAMES</div>
                        <div>e3b8a1c90f24   redis:7-alpine        "docker-entrypoint.s…"   2 days ago      Up 48 hours    0.0.0.0:6379-&gt;6379/tcp   jincx-redis-cache</div>
                        <div>99a41b52cf81   node:20-slim          "npm run start"          3 days ago      Up 72 hours    0.0.0.0:3000-&gt;3000/tcp   agent-gateway-core</div>
                    </div>
                );
                break;
            case 'nmap':
                output.push(
                    <div className="font-mono text-xs text-slate-300 space-y-1">
                        <div className="text-cyan-400 font-bold">Starting Nmap 7.94 ( https://nmap.org ) at 2026-01-26 13:08 UTC</div>
                        <div className="text-slate-400">Nmap scan report for {args[0] || '192.168.122.1'}</div>
                        <div className="text-slate-400">Host is up (0.00042s latency).</div>
                        <div className="pt-1">PORT     STATE SERVICE VERSION</div>
                        <div className="text-emerald-400">22/tcp   open  ssh     OpenSSH 9.6p1 Ubuntu</div>
                        <div className="text-emerald-400">80/tcp   open  http    nginx/1.24.0</div>
                        <div className="text-emerald-400">443/tcp  open  ssl/http Cloudflare Gateway</div>
                        <div className="text-emerald-400">5432/tcp open  pgsql   PostgreSQL 16.2</div>
                        <div className="text-slate-400 pt-1">Nmap done: 1 IP address (1 host up) scanned in 0.84 seconds</div>
                    </div>
                );
                break;
            case 'pacman':
            case 'apt':
            case 'apk':
                output.push(
                    <div className="font-mono text-xs text-slate-300 space-y-0.5">
                        <div className="text-cyan-400">Hit:1 https://archive.ubuntu.com/ubuntu noble InRelease</div>
                        <div className="text-cyan-400">Get:2 https://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]</div>
                        <div>Reading package lists... Done</div>
                        <div className="text-emerald-400 font-bold">All 1,842 packages are up to date. Zero vulnerabilities found.</div>
                    </div>
                );
                break;
            case 'reboot':
                output.push(
                    <div className="font-mono text-xs text-amber-400 font-bold animate-pulse">
                        Broadcast message from root@system: The system is rebooting now! Virtual BIOS re-initializing...
                    </div>
                );
                setTimeout(() => {
                    setLines([welcomeMessage]);
                }, 1500);
                break;
            case 'ls':
            case 'dir':
                output.push(<div className="flex flex-wrap gap-x-4">{Object.keys(currentNode.children).map(key => <span key={key} className={currentNode.children[key].type === 'directory' ? 'text-blue-400' : 'text-slate-300'}>{key}</span>)}</div>);
                break;
            case 'pwd':
                output.push(promptSymbol === '>' ? currentPath.join('\\') : '/' + currentPath.join('/'));
                break;
            case 'cd':
                if (args.length === 0) {
                     setCurrentPath(initialPath);
                } else {
                    const newPath = resolvePath(args[0]);
                    if (newPath) {
                        setCurrentPath(newPath);
                    } else {
                        output.push(<span className="text-red-400">{`Cannot find path '${args[0]}' because it does not exist.`}</span>);
                    }
                }
                break;
            case 'echo':
                output.push(args.join(' '));
                break;
            case 'cat':
            case 'type':
                 if (args.length > 0) {
                    const node = currentNode.children[args[0]];
                    if (node && node.type === 'file') {
                        output.push(<div className="whitespace-pre-wrap">{node.content}</div>);
                    } else if (node && node.type === 'directory') {
                         output.push(<span className="text-red-400">{`cat: ${args[0]}: Is a directory`}</span>);
                    } else {
                         output.push(<span className="text-red-400">{`cat: ${args[0]}: No such file`}</span>);
                    }
                }
                break;
            case 'clear':
            case 'cls':
                setLines([]);
                return;
            case 'whoami':
                output.push(user);
                break;
            case 'date':
                output.push(new Date().toString());
                break;
            case 'history':
                output.push(<div className="flex flex-col">{history.slice().reverse().map((h, i) => (
                    <span key={i}>{`${i + 1}  ${h}`}</span>
                ))}</div>);
                break;
            case '':
                break;
            default:
                output.push(<span className="text-red-400">{`'${cmd}' is not recognized as an internal or external command.`}</span>);
                break;
        }

        setLines(prev => [...prev, ...output]);
    };

    const getDisplayPath = () => {
        if (promptSymbol === '>') {
            return currentPath.join('\\');
        }

        const pathStr = '/' + currentPath.join('/');
        const homeStr = '/' + initialPath.join('/');
        
        if (pathStr === homeStr) return '~';
        if (pathStr.startsWith(homeStr + '/')) return '~' + pathStr.substring(homeStr.length);
        
        return pathStr;
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const command = e.currentTarget.value;
            const prompt = (
                <div className="flex">
                    {(promptSymbol === '$' || promptSymbol === '#') && <><span className="text-green-400">{user}@{hostname}</span><span className="text-slate-300">:</span></>}
                    <span className="text-blue-400">{getDisplayPath()}</span>
                    <span className="text-slate-300">{promptSymbol}</span>
                    <span className="ml-2">{command}</span>
                </div>
            );
            setLines(prev => [...prev, prompt]);

            if (command.trim() !== '') {
                setHistory(prev => [command, ...prev]);
            }
            setHistoryIndex(-1);
            executeCommand(command);
            e.currentTarget.value = '';
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (historyIndex < history.length - 1) {
                const newIndex = historyIndex + 1;
                setHistoryIndex(newIndex);
                e.currentTarget.value = history[newIndex];
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex > 0) {
                const newIndex = historyIndex - 1;
                setHistoryIndex(newIndex);
                e.currentTarget.value = history[newIndex];
            } else {
                setHistoryIndex(-1);
                e.currentTarget.value = '';
            }
        }
    };
    
    return (
        <div ref={terminalBodyRef} className="p-2 h-full overflow-y-scroll bg-transparent" onClick={() => inputRef.current?.focus()}>
            {lines.map((line, index) => <div key={index} className="break-words">{line}</div>)}
            <div className="flex">
                <span>
                    {(promptSymbol === '$' || promptSymbol === '#') && <><span className="text-green-400">{user}@{hostname}</span><span className="text-slate-300">:</span></>}
                    <span className="text-blue-400">{getDisplayPath()}</span>
                    <span className="text-slate-300">{promptSymbol}&nbsp;</span>
                </span>
                <input
                    ref={inputRef}
                    type="text"
                    onKeyDown={handleKeyDown}
                    className="flex-1 bg-transparent text-slate-300 outline-none w-full"
                    autoFocus
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                />
            </div>
        </div>
    );
};

export default Terminal;