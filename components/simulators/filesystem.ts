
export interface File {
  type: 'file';
  content: string;
}

export interface Directory {
  type: 'directory';
  children: { [key: string]: File | Directory };
}

export type FileSystemNode = File | Directory;

export const ubuntuFileSystem: Directory = {
  type: 'directory',
  children: {
    'home': {
      type: 'directory',
      children: {
        'visitor': {
          type: 'directory',
          children: {
            'Documents': { type: 'directory', children: {} },
            'Downloads': { type: 'directory', children: {} },
            'Music': { type: 'directory', children: {} },
            'Pictures': { type: 'directory', children: {} },
            'Projects': {
              type: 'directory',
              children: {
                'portfolio': {
                  type: 'directory',
                  children: {
                    'README.md': {
                      type: 'file',
                      content: '# Portfolio Project\nThis is the source code for my personal portfolio website.'
                    }
                  }
                }
              }
            },
            'Desktop': { type: 'directory', children: {} },
            'welcome.txt': {
              type: 'file',
              content: 'Welcome to the Ubuntu Simulator! Type `help` to see available commands.'
            }
          }
        }
      }
    },
    'etc': { type: 'directory', children: { 'hosts': { type: 'file', content: '127.0.0.1 localhost' } } },
    'var': { type: 'directory', children: {} },
    'bin': { type: 'directory', children: {} }
  }
};

export const windowsFileSystem: Directory = {
  type: 'directory',
  children: {
    'C:': {
      type: 'directory',
      children: {
        'Users': {
          type: 'directory',
          children: {
            'Visitor': {
              type: 'directory',
              children: {
                'Documents': {
                    type: 'directory',
                    children: {
                        'Project_Brief.docx': { type: 'file', content: 'This is a mock project brief file.' }
                    }
                },
                'Downloads': { type: 'directory', children: {} },
                'Desktop': { type: 'directory', children: {} },
                'Pictures': { type: 'directory', children: {} },
                'profile.txt': {
                  type: 'file',
                  content: 'Welcome to the Windows Simulator! Type `help` to see the list of commands.'
                }
              }
            }
          }
        },
        'Windows': { type: 'directory', children: {} },
        'Program Files': { type: 'directory', children: {} }
      }
    }
  }
};

export const macOsFileSystem: Directory = {
  type: 'directory',
  children: {
    'Users': {
      type: 'directory',
      children: {
        'visitor': {
          type: 'directory',
          children: {
            'Applications': { type: 'directory', children: {} },
            'Desktop': { type: 'directory', children: {} },
            'Documents': { type: 'directory', children: {} },
            'Downloads': { type: 'directory', children: {} },
            'Library': { type: 'directory', children: {} },
            'Movies': { type: 'directory', children: {} },
            'Music': { type: 'directory', children: {} },
            'Pictures': { type: 'directory', children: {} },
            'Public': { type: 'directory', children: {} },
          }
        }
      }
    },
    'System': { type: 'directory', children: {
        'Library': { type: 'directory', children: {} }
    } },
    'Applications': { type: 'directory', children: {} }
  }
};

export const kaliFileSystem: Directory = {
  type: 'directory',
  children: {
    'root': {
      type: 'directory',
      children: {
        'tools': {
          type: 'directory',
          children: {
            'nmap.txt': {
              type: 'file',
              content: 'Nmap (Network Mapper) is a free and open-source utility for network discovery and security auditing.\n\nUsage: nmap [Scan Type(s)] [Options] {target specification}\n\nExample: `nmap -sV -p 1-1000 192.168.1.1` - Scans for open ports and service versions on a target IP.'
            },
            'metasploit.txt': {
              type: 'file',
              content: 'The Metasploit Framework is a powerful tool for developing, testing, and executing exploit code against a remote target machine.\n\nUsage: `msfconsole`\n\nThis command starts the Metasploit Framework console, which is the primary interface for most tasks.'
            },
            'wireshark.txt': {
              type: 'file',
              content: 'Wireshark is a free and open-source packet analyzer used for network troubleshooting and analysis.\n\nNote: Wireshark is a graphical tool and is not typically run from a command line like this. It provides a detailed look at network traffic in real-time.'
            },
            'burpsuite.txt': {
              type: 'file',
              content: 'Burp Suite is a graphical tool for testing Web application security.\n\nNote: Like Wireshark, Burp Suite is a GUI-based tool essential for web app penetration testing to intercept and manipulate web traffic.'
            }
          }
        },
        'Desktop': { type: 'directory', children: {} },
        'Documents': { type: 'directory', children: {} },
        'Downloads': { type: 'directory', children: {} },
        'readme.txt': {
          type: 'file',
          content: 'Welcome, root. This is a simulated Kali Linux environment. Use `ls tools` and `cat tools/[filename]` to learn about the available utilities.'
        }
      }
    },
    'etc': { type: 'directory', children: { 'hosts': { type: 'file', content: '127.0.0.1 localhost' } } },
    'var': { type: 'directory', children: {} },
    'bin': { type: 'directory', children: {} }
  }
};

export const archFileSystem: Directory = {
  type: 'directory',
  children: {
    'home': {
      type: 'directory',
      children: {
        'zen': {
          type: 'directory',
          children: {
            'hypr': {
              type: 'directory',
              children: {
                'hyprland.conf': {
                  type: 'file',
                  content: '# Hyprland Configuration File (Zen Rolling)\nautostart = waybar\nmonitor=,preferred,auto,1\ninput { kb_layout = us }\n'
                }
              }
            },
            'projects': {
              type: 'directory',
              children: {
                'rust_agent': {
                  type: 'directory',
                  children: {
                    'main.rs': {
                      type: 'file',
                      content: 'fn main() {\n    println!("Arch Linux Zen Kernel 6.10: High-performance async runtime active.");\n}'
                    }
                  }
                }
              }
            },
            'welcome.txt': {
              type: 'file',
              content: 'Arch Linux (Zen Kernel). Type `neofetch`, `pacman -Syu`, or `htop` in terminal.'
            }
          }
        }
      }
    },
    'etc': { type: 'directory', children: { 'pacman.conf': { type: 'file', content: '[options]\nParallelDownloads = 5\n[core]\n[extra]\n[multilib]' } } },
    'bin': { type: 'directory', children: {} }
  }
};

export const alpineFileSystem: Directory = {
  type: 'directory',
  children: {
    'root': {
      type: 'directory',
      children: {
        'docker-compose.yml': {
          type: 'file',
          content: 'version: "3.9"\nservices:\n  redis:\n    image: redis:alpine\n    ports:\n      - "6379:6379"\n  agent_service:\n    image: jincx/agent-worker:edge\n    restart: always'
        },
        'status.sh': {
          type: 'file',
          content: '#!/bin/sh\necho "Alpine v3.20 musl micro-kernel. Memory footprint: 12MB. 100% operational."'
        },
        'motd': {
          type: 'file',
          content: 'Welcome to Alpine Linux v3.20 (musl libc / busybox). Ultra-lean edge container VM.'
        }
      }
    },
    'etc': { type: 'directory', children: { 'apk': { type: 'directory', children: { 'repositories': { type: 'file', content: 'https://dl-cdn.alpinelinux.org/alpine/v3.20/main' } } } } },
    'bin': { type: 'directory', children: {} }
  }
};
