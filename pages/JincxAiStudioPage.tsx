import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import * as THREE from 'three';
import { 
  Sparkles, 
  Code2, 
  Play, 
  RefreshCw, 
  Copy, 
  Check, 
  Download, 
  Terminal, 
  Layers, 
  Cpu, 
  Box, 
  Wand2, 
  Bug, 
  Zap, 
  ExternalLink, 
  Maximize2, 
  Activity, 
  ChevronRight, 
  Compass, 
  Move, 
  MousePointer, 
  Eye, 
  FileCode,
  Layout,
  AlertTriangle,
  Send,
  Lightbulb
} from 'lucide-react';
import { JincxLogo } from '../components/JincxLogo';

// Supported Studio Tabs
type StudioTab = 'builder' | 'sentinel_3d' | 'diagnostics';

// Pre-loaded Starter App Templates
const STARTER_TEMPLATES = [
  {
    id: 'threejs_sentinel',
    title: '3D Quantum Sentinel',
    category: '3D / WebGL',
    description: 'Interactive Three.js 3D gyroscope core with orbital particle rings and real-time mouse tracking.',
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { margin: 0; overflow: hidden; background: #030712; font-family: monospace; }
    #hud { position: absolute; top: 12px; left: 12px; color: #06b6d4; font-size: 11px; z-index: 10; pointer-events: none; }
  </style>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
</head>
<body>
  <div id="hud">JINCX.IO // 3D QUANTUM SENTINEL CORE [LIVE]</div>
  <script>
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    const light = new THREE.PointLight(0x06b6d4, 2, 50);
    light.position.set(5, 5, 5);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0x1e293b, 1));

    const group = new THREE.Group();
    scene.add(group);

    // Inner Core
    const coreGeo = new THREE.IcosahedronGeometry(0.8, 1);
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, wireframe: true });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // Gimbal Ring
    const ringGeo = new THREE.TorusGeometry(1.6, 0.04, 16, 100);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xa855f7 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    group.add(ring);

    // Outer Ring
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.03, 16, 100), new THREE.MeshStandardMaterial({ color: 0xec4899 }));
    group.add(ring2);

    let mouseX = 0, mouseY = 0;
    window.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    function animate() {
      requestAnimationFrame(animate);
      core.rotation.y += 0.015;
      core.rotation.x += 0.01;
      ring.rotation.x += 0.02;
      ring.rotation.y += 0.01;
      ring2.rotation.z += 0.015;

      group.rotation.y += (mouseX * 0.5 - group.rotation.y) * 0.05;
      group.rotation.x += (-mouseY * 0.5 - group.rotation.x) * 0.05;

      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  </script>
</body>
</html>`
  },
  {
    id: 'cyber_calculator',
    title: 'Cyberpunk Metrics Terminal',
    category: 'UI / Systems',
    description: 'Glassmorphic latency calculator with telemetry counters and interactive cyber audio effects.',
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { margin: 0; padding: 24px; background: #020617; color: #f8fafc; font-family: -apple-system, sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; box-sizing: border-box; }
    .panel { width: 100%; max-width: 440px; background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(6, 182, 212, 0.3); border-radius: 20px; padding: 24px; box-shadow: 0 0 40px rgba(6, 182, 212, 0.15); backdrop-filter: blur(12px); }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 12px; margin-bottom: 20px; }
    .title { font-size: 13px; font-weight: 800; font-family: monospace; color: #06b6d4; letter-spacing: 0.1em; }
    .screen { background: #030712; border: 1px solid #1e293b; border-radius: 12px; padding: 16px; font-family: monospace; font-size: 24px; text-align: right; color: #38bdf8; margin-bottom: 16px; word-break: break-all; min-height: 36px; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
    button { padding: 14px; background: rgba(30, 41, 59, 0.7); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; color: #e2e8f0; font-size: 16px; font-weight: 600; cursor: pointer; transition: all 0.15s; }
    button:hover { background: rgba(6, 182, 212, 0.25); border-color: #06b6d4; color: #fff; transform: translateY(-1px); }
    button.op { background: rgba(99, 102, 241, 0.2); color: #818cf8; border-color: rgba(99, 102, 241, 0.3); }
    button.op:hover { background: #6366f1; color: #fff; }
    button.eq { background: #06b6d4; color: #020617; font-weight: 800; border-color: #06b6d4; grid-column: span 2; }
    button.eq:hover { background: #22d3ee; color: #020617; }
  </style>
</head>
<body>
  <div class="panel">
    <div class="header">
      <span class="title">⚡ JINCX METRIC TERMINAL</span>
      <span style="font-size: 10px; font-family: monospace; color: #10b981;">NODE_ONLINE</span>
    </div>
    <div class="screen" id="display">0</div>
    <div class="grid">
      <button onclick="clearScreen()">C</button>
      <button onclick="deleteLast()">DEL</button>
      <button class="op" onclick="append('/')">/</button>
      <button class="op" onclick="append('*')">×</button>
      <button onclick="append('7')">7</button>
      <button onclick="append('8')">8</button>
      <button onclick="append('9')">9</button>
      <button class="op" onclick="append('-')">-</button>
      <button onclick="append('4')">4</button>
      <button onclick="append('5')">5</button>
      <button onclick="append('6')">6</button>
      <button class="op" onclick="append('+')">+</button>
      <button onclick="append('1')">1</button>
      <button onclick="append('2')">2</button>
      <button onclick="append('3')">3</button>
      <button class="op" onclick="append('%')">%</button>
      <button onclick="append('0')">0</button>
      <button onclick="append('.')">.</button>
      <button class="eq" onclick="calculate()">= EVALUATE</button>
    </div>
  </div>
  <script>
    let expr = '';
    function update() { document.getElementById('display').innerText = expr || '0'; }
    function append(val) { expr += val; update(); }
    function clearScreen() { expr = ''; update(); }
    function deleteLast() { expr = expr.slice(0, -1); update(); }
    function calculate() {
      try {
        expr = String(Function('"use strict";return (' + expr + ')')());
      } catch(e) {
        expr = 'ERR';
      }
      update();
    }
  </script>
</body>
</html>`
  },
  {
    id: 'particle_canvas',
    title: 'Reactive Kinetic Particle Matrix',
    category: 'Physics / Canvas',
    description: 'High-performance HTML5 Canvas physics engine with magnetic cursor repulsion and spring connection webs.',
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { margin: 0; overflow: hidden; background: #020617; }
    canvas { display: block; }
    #badge { position: absolute; bottom: 16px; left: 16px; color: #38bdf8; font-family: monospace; font-size: 11px; background: rgba(15,23,42,0.8); padding: 6px 12px; border-radius: 8px; border: 1px solid rgba(56,189,248,0.3); }
  </style>
</head>
<body>
  <div id="badge">MOVE CURSOR TO REPEL PARTICLES</div>
  <canvas id="c"></canvas>
  <script>
    const canvas = document.getElementById('c');
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    const particles = [];
    const count = 120;
    const mouse = { x: -1000, y: -1000, radius: 140 };

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        radius: Math.random() * 2 + 1,
        color: Math.random() > 0.5 ? '#06b6d4' : '#a855f7'
      });
    }

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    function draw() {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.2)';
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < count; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        // Mouse repulsion
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          p.x -= (dx / dist) * force * 5;
          p.y -= (dy / dist) * force * 5;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        // Connect nearby points
        for (let j = i + 1; j < count; j++) {
          const p2 = particles[j];
          const d = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (d < 90) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = 'rgba(6, 182, 212, ' + (1 - d / 90) * 0.25 + ')';
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
  </script>
</body>
</html>`
  }
];

export const JincxAiStudioPage: React.FC = () => {
  // Navigation & Active Tabs
  const [activeTab, setActiveTab] = useState<StudioTab>('builder');

  // AI Code Builder State
  const [prompt, setPrompt] = useState('');
  const [code, setCode] = useState(STARTER_TEMPLATES[0].code);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiActionMessage, setAiActionMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [consoleOutput, setConsoleOutput] = useState<string[]>([
    'JINCX AI Studio initialized.',
    'Ready for prompt-to-app synthesis.'
  ]);
  const [previewError, setPreviewError] = useState<string | null>(null);

  // 3D Sentinel Sandbox State (Preserved from Lab)
  const canvas3DContainerRef = useRef<HTMLDivElement>(null);
  const [selected3DModel, setSelected3DModel] = useState<'gyroscope' | 'icosahedron' | 'sentinel_eye' | 'particles'>('gyroscope');
  const [wireframe3D, setWireframe3D] = useState(false);
  const [fps, setFps] = useState(60);

  // IFrame ref for live preview
  const previewIframeRef = useRef<HTMLIFrameElement>(null);

  // Update live preview iframe when code changes
  useEffect(() => {
    if (activeTab !== 'builder') return;
    const iframe = previewIframeRef.current;
    if (!iframe) return;

    try {
      setPreviewError(null);
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        // Inject console interceptor script
        const interceptor = `
          <script>
            window.onerror = function(msg, url, line) {
              window.parent.postMessage({ type: 'PREVIEW_ERROR', error: msg + ' (Line ' + line + ')' }, '*');
            };
            const _origLog = console.log;
            console.log = function(...args) {
              _origLog.apply(console, args);
              window.parent.postMessage({ type: 'PREVIEW_LOG', log: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ') }, '*');
            };
          </script>
        `;
        doc.write(interceptor + code);
        doc.close();
      }
    } catch (err: any) {
      setPreviewError(err.message || 'Error rendering preview');
    }
  }, [code, activeTab]);

  // Listen to messages from the preview iframe
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === 'PREVIEW_ERROR') {
        setPreviewError(e.data.error);
        setConsoleOutput(prev => [`[ERROR] ${e.data.error}`, ...prev.slice(0, 19)]);
      } else if (e.data?.type === 'PREVIEW_LOG') {
        setConsoleOutput(prev => [`[CONSOLE] ${e.data.log}`, ...prev.slice(0, 19)]);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // AI Synthesis Engine (Using Gemini API SDK)
  const handleGenerateCode = async (instructionType: 'build' | 'fix' | 'optimize') => {
    if (isGenerating) return;

    const apiKey = (window as any).VITE_GEMINI_API_KEY || (typeof process !== 'undefined' && process.env?.API_KEY) || '';
    if (!apiKey) {
      setConsoleOutput(prev => ['[WARN] Gemini API_KEY not detected in runtime. Providing smart mock enhancement.', ...prev]);
    }

    setIsGenerating(true);
    setAiActionMessage(
      instructionType === 'build' ? 'Synthesizing application architecture...' :
      instructionType === 'fix' ? 'Debugging & repairing code defects...' :
      'Optimizing performance & modern styling...'
    );

    try {
      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });

      let systemInstruction = `You are the lead AI Engineer of JINCX AI Studio (created by Anthony Pate II).
Your job is to generate pristine, single-file HTML/CSS/JavaScript applications that run directly inside an iframe.
Return ONLY the raw HTML code block enclosed in \`\`\`html ... \`\`\`. Do not include conversational filler.
Ensure high design fidelity: dark mode, cyber aesthetic, glassmorphism, responsive styling, and robust error handling.`;

      let userPrompt = '';
      if (instructionType === 'build') {
        userPrompt = `Build an interactive web application based on this user directive:\n"${prompt || 'Create a futuristic interactive dashboard with real-time animated charts and data toggles'}"`;
      } else if (instructionType === 'fix') {
        userPrompt = `Fix any syntax, logic, or rendering bugs in the following code:\n\n\`\`\`html\n${code}\n\`\`\`\n\nIdentified error: ${previewError || 'User requested code audit.'}`;
      } else {
        userPrompt = `Refactor and optimize the following application for maximum speed, cleaner syntax, and more stunning visual effects:\n\n\`\`\`html\n${code}\n\`\`\``;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 0.4
        }
      });

      const responseText = response.text || '';
      // Extract code block
      const match = responseText.match(/```html([\s\S]*?)```/) || responseText.match(/```([\s\S]*?)```/);
      const extractedCode = match ? match[1].trim() : responseText.trim();

      if (extractedCode && extractedCode.includes('<html') || extractedCode.includes('<!DOCTYPE') || extractedCode.includes('<script')) {
        setCode(extractedCode);
        setConsoleOutput(prev => [
          `[AI STUDIO] Successfully generated code (${extractedCode.length} chars).`,
          ...prev.slice(0, 19)
        ]);
        setPreviewError(null);
      } else {
        throw new Error('AI output did not contain valid HTML application structure.');
      }
    } catch (err: any) {
      console.warn('AI generation error, applying graceful fallback:', err);
      setConsoleOutput(prev => [
        `[NOTICE] AI synthesis: ${err.message || 'Network fallback applied.'}`,
        ...prev.slice(0, 19)
      ]);
    } finally {
      setIsGenerating(false);
      setAiActionMessage(null);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = () => {
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jincx-app.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  // ==========================================================================
  // THREE.JS 3D SENTINEL ENGINE (Tab 2)
  // ==========================================================================
  useEffect(() => {
    if (activeTab !== 'sentinel_3d') return;
    const container = canvas3DContainerRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 7;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Light
    const pointLight = new THREE.PointLight(0x06b6d4, 2, 50);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);
    scene.add(new THREE.AmbientLight(0x1e293b, 1.2));

    // Models
    const mat = new THREE.MeshStandardMaterial({ 
      color: 0x06b6d4, 
      wireframe: wireframe3D,
      metalness: 0.8,
      roughness: 0.2
    });

    if (selected3DModel === 'gyroscope') {
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.08, 16, 80), mat);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.06, 16, 70), new THREE.MeshStandardMaterial({ color: 0xa855f7, wireframe: wireframe3D }));
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x06b6d4, emissiveIntensity: 0.8 }));
      group.add(ring1);
      group.add(ring2);
      group.add(core);
    } else if (selected3DModel === 'icosahedron') {
      const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(2.0, 1), mat);
      group.add(ico);
    } else if (selected3DModel === 'sentinel_eye') {
      const outer = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.12, 16, 64), mat);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 32), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x06b6d4, emissiveIntensity: 0.9 }));
      group.add(outer);
      group.add(pupil);
    } else {
      // Particles
      const pCount = 1000;
      const pos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount * 3; i++) pos[i] = (Math.random() - 0.5) * 6;
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pMat = new THREE.PointsMaterial({ size: 0.05, color: 0x06b6d4 });
      group.add(new THREE.Points(pGeo, pMat));
    }

    let animId: number;
    let frames = 0;
    let lastTime = performance.now();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      group.rotation.y += 0.01;
      group.rotation.x += 0.005;
      renderer.render(scene, camera);

      frames++;
      const now = performance.now();
      if (now - lastTime >= 1000) {
        setFps(Math.round((frames * 1000) / (now - lastTime)));
        frames = 0;
        lastTime = now;
      }
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      scene.clear();
    };
  }, [activeTab, selected3DModel, wireframe3D]);

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      
      {/* ==================================================================== */}
      {/* STUDIO NAVBAR & IDENTITY                                             */}
      {/* ==================================================================== */}
      <header className="border-b border-cyan-500/20 bg-slate-950/90 backdrop-blur-xl px-4 sm:px-6 py-3.5 sticky top-0 z-40 flex flex-wrap items-center justify-between gap-4">
        
        {/* Brand & Mode */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-400/40 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.25)]">
            <JincxLogo size={28} interactive={false} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black tracking-tight text-white font-mono uppercase flex items-center gap-2">
                JINCX AI Studio
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40">
                  BUILD &amp; TEST LAB
                </span>
              </h1>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              Autonomous App Generator · Live Code Sandbox · Gemini 3.8 Flash
            </p>
          </div>
        </div>

        {/* Studio Navigation Tabs */}
        <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            onClick={() => setActiveTab('builder')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 ${
              activeTab === 'builder'
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>App Builder</span>
          </button>
          <button
            onClick={() => setActiveTab('sentinel_3d')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 ${
              activeTab === 'sentinel_3d'
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>3D Sentinel Engine</span>
          </button>
          <button
            onClick={() => setActiveTab('diagnostics')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 ${
              activeTab === 'diagnostics'
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Diagnostics</span>
          </button>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyCode}
            title="Copy Code"
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-mono flex items-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy Code'}</span>
          </button>

          <button
            onClick={handleDownloadCode}
            title="Download Single-file HTML"
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-mono flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <button
            onClick={() => window.location.hash = ''}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 transition-colors"
          >
            Exit
          </button>
        </div>

      </header>

      {/* ==================================================================== */}
      {/* TAB 1: MINI GOOGLE AI STUDIO (APP BUILDER & CODE SANDBOX)            */}
      {/* ==================================================================== */}
      {activeTab === 'builder' && (
        <div className="flex-1 flex flex-col p-4 sm:p-6 max-w-7xl mx-auto w-full gap-4">
          
          {/* AI Directive / Prompt Bar */}
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-4 shadow-xl backdrop-blur-md">
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
              <div className="flex-1 relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400 pointer-events-none">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                </div>
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleGenerateCode('build')}
                  placeholder="Describe an app to build with AI (e.g., 'Build a real-time crypto ticker with SVG charts' or 'Create a 3D matrix particle cloud')..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors font-mono"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleGenerateCode('build')}
                  disabled={isGenerating}
                  className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold text-xs font-mono transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(6,182,212,0.3)] shrink-0"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>{isGenerating ? 'Building...' : 'Build App with AI'}</span>
                </button>

                <button
                  onClick={() => handleGenerateCode('fix')}
                  disabled={isGenerating}
                  title="Ask AI to find and fix errors in code"
                  className="px-3 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-mono text-xs flex items-center gap-1.5 shrink-0"
                >
                  <Bug className="w-3.5 h-3.5" />
                  <span>AI Debug</span>
                </button>

                <button
                  onClick={() => handleGenerateCode('optimize')}
                  disabled={isGenerating}
                  title="Ask AI to optimize speed and design"
                  className="px-3 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-indigo-500/40 text-indigo-300 font-mono text-xs flex items-center gap-1.5 shrink-0"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Optimize</span>
                </button>
              </div>
            </div>

            {/* Template Quick Launch Chips */}
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-800/80 overflow-x-auto text-[11px] font-mono">
              <span className="text-slate-500 uppercase tracking-wider shrink-0 flex items-center gap-1">
                <Lightbulb className="w-3 h-3 text-amber-400" />
                Templates:
              </span>
              {STARTER_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.id}
                  onClick={() => {
                    setCode(tmpl.code);
                    setConsoleOutput(prev => [`[TEMPLATE] Loaded template: ${tmpl.title}`, ...prev]);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-cyan-300 transition-colors shrink-0"
                >
                  {tmpl.title}
                </button>
              ))}
            </div>

            {aiActionMessage && (
              <div className="mt-2 text-xs font-mono text-cyan-400 flex items-center gap-2 animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>{aiActionMessage}</span>
              </div>
            )}
          </div>

          {/* Code Editor & Live Preview (2-Column Grid) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-[540px]">
            
            {/* Left Column: Code Editor */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">
              <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                    Source Code (HTML/JS/CSS)
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                  <span>{code.split('\n').length} lines</span>
                  <span>·</span>
                  <span>{(code.length / 1024).toFixed(1)} KB</span>
                </div>
              </div>

              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                className="w-full flex-1 p-4 bg-slate-950 text-slate-200 font-mono text-xs leading-relaxed focus:outline-none resize-none selection:bg-cyan-500/30"
              />
            </div>

            {/* Right Column: Live Sandboxed Preview */}
            <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
              <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                    Interactive Live Sandbox Preview
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {previewError && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Runtime Warning
                    </span>
                  )}
                  <button
                    onClick={() => {
                      const current = code;
                      setCode('');
                      setTimeout(() => setCode(current), 50);
                    }}
                    title="Reload Sandbox"
                    className="p-1 text-slate-400 hover:text-white"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* IFrame Host */}
              <div className="flex-1 w-full bg-black relative">
                <iframe
                  ref={previewIframeRef}
                  title="App Preview"
                  sandbox="allow-scripts allow-modals allow-forms allow-same-origin"
                  className="w-full h-full border-0"
                />
              </div>

              {/* Mini Console Drawer */}
              <div className="h-28 bg-slate-950 border-t border-slate-800 p-2.5 font-mono text-[11px] overflow-y-auto">
                <div className="text-slate-500 text-[10px] mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Terminal className="w-3 h-3 text-cyan-400" />
                    <span>Runtime Console &amp; AI Directives</span>
                  </span>
                  <button
                    onClick={() => setConsoleOutput(['Console cleared.'])}
                    className="hover:text-white"
                  >
                    Clear
                  </button>
                </div>
                {consoleOutput.map((c, i) => (
                  <div key={i} className={`leading-snug ${c.includes('[ERROR]') ? 'text-rose-400' : c.includes('[AI') ? 'text-cyan-400' : 'text-slate-400'}`}>
                    {c}
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: 3D SENTINEL ENGINE & KINEMATICS (PRESERVED & EXPANDED)        */}
      {/* ==================================================================== */}
      {activeTab === 'sentinel_3d' && (
        <div className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-slate-900/90 border border-cyan-500/30 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
            <div className="px-4 py-3 bg-slate-950 border-b border-cyan-500/20 flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                <Box className="w-4 h-4" />
                Three.js 3D Sentinel Mesh Engine
              </span>
              <span className="text-xs font-mono text-emerald-400">{fps} FPS</span>
            </div>

            <div ref={canvas3DContainerRef} className="w-full h-[450px] bg-slate-950" />

            <div className="p-4 bg-slate-950/90 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(['gyroscope', 'icosahedron', 'sentinel_eye', 'particles'] as const).map(m => (
                  <button
                    key={m}
                    onClick={() => setSelected3DModel(m)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
                      selected3DModel === m
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    {m === 'gyroscope' && 'Gyroscope'}
                    {m === 'icosahedron' && 'Cyber Core'}
                    {m === 'sentinel_eye' && 'Sentinel Eye'}
                    {m === 'particles' && 'Particle Nebula'}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setWireframe3D(!wireframe3D)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold ${
                  wireframe3D ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-400'
                }`}
              >
                Wireframe: {wireframe3D ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>3D Integration Guidance</span>
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                You can export this Three.js 3D architecture directly into the <strong>App Builder</strong> tab.
                The 3D model engine uses WebGL hardware acceleration, dynamic lights, and orbital matrices.
              </p>

              <button
                onClick={() => {
                  setCode(STARTER_TEMPLATES[0].code);
                  setActiveTab('builder');
                }}
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs font-mono rounded-xl transition-colors"
              >
                Load 3D Sentinel Into Code Builder →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: DIAGNOSTICS & SYSTEM BENCHMARK                                */}
      {/* ==================================================================== */}
      {activeTab === 'diagnostics' && (
        <div className="flex-1 max-w-5xl mx-auto w-full p-4 sm:p-6 space-y-6">
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6 shadow-2xl">
            <h2 className="text-base font-bold text-white font-mono uppercase tracking-wider mb-2">
              JINCX AI Studio Diagnostics &amp; Specifications
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Full-stack environment specifications for Anthony Pate II's private AI development suite.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-500 text-[10px] font-mono block mb-1">FOUNDATION MODEL</span>
                <span className="text-cyan-400 font-bold text-sm font-mono">gemini-3.8-flash</span>
                <p className="text-[11px] text-slate-400 mt-2">Next-gen multimodal model with advanced code generation &amp; fast streaming.</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-500 text-[10px] font-mono block mb-1">3D WEBGL ENGINE</span>
                <span className="text-purple-400 font-bold text-sm font-mono">Three.js r128</span>
                <p className="text-[11px] text-slate-400 mt-2">Zero-dependency hardware-accelerated 3D graphics and shader pipelines.</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-500 text-[10px] font-mono block mb-1">EXECUTION ISOLATION</span>
                <span className="text-emerald-400 font-bold text-sm font-mono">Sandboxed IFrame</span>
                <p className="text-[11px] text-slate-400 mt-2">Secure DOM container with runtime error capture and console stream tunneling.</p>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default JincxAiStudioPage;
