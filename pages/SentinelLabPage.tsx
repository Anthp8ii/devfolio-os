import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { 
  Cpu, 
  RotateCw, 
  Layers, 
  Sparkles, 
  Move, 
  MousePointer, 
  Play, 
  Pause, 
  Volume2, 
  Zap, 
  ShieldCheck, 
  Terminal, 
  Compass, 
  Eye, 
  Box, 
  Activity, 
  RefreshCw, 
  ExternalLink,
  ChevronRight,
  Info
} from 'lucide-react';
import { JincxLogo } from '../components/JincxLogo';

// Supported 3D Models in Three.js Sandbox
type ModelType = 'gyroscope' | 'icosahedron' | 'sentinel_eye' | 'particle_nebula' | 'torus_knot';
type OrbMotionMode = 'autonomous' | 'tether' | 'throw' | 'stationary';

interface LabTelemetry {
  fps: number;
  drawCalls: number;
  polyCount: number;
  activeModel: string;
  orbMode: OrbMotionMode;
  orbSpeed: number;
  clickCount: number;
  lastEvent: string;
}

export const SentinelLabPage: React.FC = () => {
  // 3D Canvas State
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const [selectedModel, setSelectedModel] = useState<ModelType>('gyroscope');
  const [wireframe, setWireframe] = useState(false);
  const [rotationSpeed, setRotationSpeed] = useState(1.0);
  const [themeColor, setThemeColor] = useState('#06b6d4'); // Cyan JINCX
  const [particleDensity, setParticleDensity] = useState(1200);

  // 2D Sentinel Sandbox State
  const sandboxRef = useRef<HTMLDivElement>(null);
  const [orbMode, setOrbMode] = useState<OrbMotionMode>('autonomous');
  const [orbPos, setOrbPos] = useState({ x: 250, y: 180 });
  const [orbVel, setOrbVel] = useState({ vx: 2.2, vy: 1.8 });
  const [isOrbDragging, setIsOrbDragging] = useState(false);
  const [wallBounces, setWallBounces] = useState(0);
  const [orbSpeedSetting, setOrbSpeedSetting] = useState(1.5);
  const [trail, setTrail] = useState<{ x: number; y: number }[]>([]);

  // Click vs Drag Diagnostics
  const [clickDiagnostics, setClickDiagnostics] = useState<{
    status: 'idle' | 'pointerdown' | 'dragging' | 'single_clicked' | 'drag_released';
    duration: number;
    distance: number;
    thresholdMet: boolean;
  }>({
    status: 'idle',
    duration: 0,
    distance: 0,
    thresholdMet: false
  });
  const [clickCount, setClickCount] = useState(0);
  const [isConsoleSimOpen, setIsConsoleSimOpen] = useState(false);
  const [eventLog, setEventLog] = useState<string[]>([
    'SYSTEM: JINCX Sentinel 3D Lab initialized.',
    'DIAGNOSTICS: Three.js WebGL engine mounted.',
    'PHYSICS: Kinetic boundary collision engine armed.'
  ]);

  // Telemetry
  const [telemetry, setTelemetry] = useState<LabTelemetry>({
    fps: 60,
    drawCalls: 1,
    polyCount: 1840,
    activeModel: 'gyroscope',
    orbMode: 'autonomous',
    orbSpeed: 1.5,
    clickCount: 0,
    lastEvent: 'Ready'
  });

  const appendLog = useCallback((msg: string) => {
    setEventLog(prev => [
      `[${new Date().toLocaleTimeString()}] ${msg}`,
      ...prev.slice(0, 19)
    ]);
  }, []);

  // Web Audio Synthesizer for click confirmation chime
  const playSynthesizedTone = (type: 'click' | 'bounce' | 'mode') => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'bounce') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      }
    } catch (e) {
      // Audio context may be restricted before user gesture
    }
  };

  // ==========================================================================
  // THREE.JS 3D ENGINE INITIALIZATION & SCENE GRAPH
  // ==========================================================================
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;

    let width = container.clientWidth || 600;
    let height = container.clientHeight || 450;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712); // Slate 950 deep cyber

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(new THREE.Color(themeColor), 2, 50);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xa855f7, 1.5, 50); // Violet secondary
    pointLight2.position.set(-5, -5, -3);
    scene.add(pointLight2);

    // Root Group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    let polyCount = 0;

    // Build Model Objects based on selectedModel
    const materialColor = new THREE.Color(themeColor);

    if (selectedModel === 'gyroscope') {
      // Triple Concentric Rings + Central Plasma Orb
      const ringMat1 = new THREE.MeshStandardMaterial({ 
        color: materialColor, 
        wireframe, 
        metalness: 0.8, 
        roughness: 0.2, 
        emissive: materialColor, 
        emissiveIntensity: 0.25 
      });
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.08, 16, 100), ringMat1);
      rootGroup.add(ring1);

      const ringMat2 = new THREE.MeshStandardMaterial({ 
        color: 0x818cf8, 
        wireframe, 
        metalness: 0.8, 
        roughness: 0.3,
        emissive: 0x4f46e5,
        emissiveIntensity: 0.2
      });
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.07, 16, 80), ringMat2);
      rootGroup.add(ring2);

      const ringMat3 = new THREE.MeshStandardMaterial({ 
        color: 0xec4899, 
        wireframe, 
        metalness: 0.9, 
        roughness: 0.1,
        emissive: 0xdb2777,
        emissiveIntensity: 0.3
      });
      const ring3 = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.06, 16, 60), ringMat3);
      rootGroup.add(ring3);

      // Central Orb Core
      const coreGeo = new THREE.SphereGeometry(0.65, 32, 32);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: materialColor,
        emissiveIntensity: 0.9,
        wireframe
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      rootGroup.add(core);

      polyCount = 16 * 100 + 16 * 80 + 16 * 60 + 32 * 32;
    } else if (selectedModel === 'icosahedron') {
      // Cyber Icosahedron Core with Vertex Glow
      const icoGeo = new THREE.IcosahedronGeometry(2.0, 2);
      const icoMat = new THREE.MeshStandardMaterial({
        color: materialColor,
        wireframe: true,
        emissive: materialColor,
        emissiveIntensity: 0.4
      });
      const ico = new THREE.Mesh(icoGeo, icoMat);
      rootGroup.add(ico);

      const innerOcta = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.1, 1),
        new THREE.MeshStandardMaterial({
          color: 0xa855f7,
          wireframe: false,
          roughness: 0.2,
          metalness: 0.9,
          emissive: 0x7c3aed,
          emissiveIntensity: 0.5
        })
      );
      rootGroup.add(innerOcta);
      polyCount = icoGeo.attributes.position.count;
    } else if (selectedModel === 'sentinel_eye') {
      // Mechanical Iris + Optical Pupil Shutter
      const outerRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.0, 0.15, 16, 64),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9, roughness: 0.2 })
      );
      rootGroup.add(outerRing);

      const irisMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.7, 1.7, 0.2, 32, 1, true),
        new THREE.MeshStandardMaterial({ color: materialColor, wireframe: true, emissive: materialColor, emissiveIntensity: 0.5 })
      );
      irisMesh.rotation.x = Math.PI / 2;
      rootGroup.add(irisMesh);

      const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.65, 32, 32),
        new THREE.MeshStandardMaterial({
          color: 0x000000,
          roughness: 0.05,
          metalness: 1.0,
          emissive: materialColor,
          emissiveIntensity: 0.8
        })
      );
      rootGroup.add(pupil);
      polyCount = 32 * 32 + 16 * 64;
    } else if (selectedModel === 'particle_nebula') {
      // Interactive GPU Particle Cloud
      const count = particleDensity;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const colorHelper = new THREE.Color();

      for (let i = 0; i < count; i++) {
        const radius = 1.0 + Math.random() * 2.2;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);

        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = radius * Math.cos(phi);

        colorHelper.set(themeColor);
        if (Math.random() > 0.6) colorHelper.set(0xa855f7); // Violet blend
        colors[i * 3] = colorHelper.r;
        colors[i * 3 + 1] = colorHelper.g;
        colors[i * 3 + 2] = colorHelper.b;
      }

      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const pMat = new THREE.PointsMaterial({
        size: 0.065,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
      });

      const particleSystem = new THREE.Points(pGeo, pMat);
      rootGroup.add(particleSystem);
      polyCount = count;
    } else if (selectedModel === 'torus_knot') {
      const knotGeo = new THREE.TorusKnotGeometry(1.5, 0.45, 120, 24, 2, 3);
      const knotMat = new THREE.MeshStandardMaterial({
        color: materialColor,
        wireframe,
        metalness: 0.8,
        roughness: 0.25,
        emissive: materialColor,
        emissiveIntensity: 0.35
      });
      const knot = new THREE.Mesh(knotGeo, knotMat);
      rootGroup.add(knot);
      polyCount = 120 * 24;
    }

    setTelemetry(prev => ({
      ...prev,
      polyCount,
      activeModel: selectedModel
    }));

    // Mouse Tracking in 3D Space
    let targetRotationX = 0;
    let targetRotationY = 0;
    let isPointerDown = false;
    let prevMouseX = 0;
    let prevMouseY = 0;

    const handlePointerDown = (e: MouseEvent) => {
      isPointerDown = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const handlePointerMove = (e: MouseEvent) => {
      if (!isPointerDown) {
        // Subtle Look-at
        const rect = container.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        targetRotationY = nx * 0.7;
        targetRotationX = -ny * 0.7;
      } else {
        const deltaX = e.clientX - prevMouseX;
        const deltaY = e.clientY - prevMouseY;
        rootGroup.rotation.y += deltaX * 0.01;
        rootGroup.rotation.x += deltaY * 0.01;
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      }
    };

    const handlePointerUp = () => {
      isPointerDown = false;
    };

    container.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    // Animation Loop
    let animationFrameId: number;
    let lastTime = performance.now();
    let frameCount = 0;
    let fpsTimer = performance.now();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const now = performance.now();
      const delta = (now - lastTime) * 0.001;
      lastTime = now;

      // Rotate sub-children
      if (selectedModel === 'gyroscope' && rootGroup.children.length >= 4) {
        rootGroup.children[0].rotation.x += 0.8 * delta * rotationSpeed;
        rootGroup.children[0].rotation.y += 0.5 * delta * rotationSpeed;
        rootGroup.children[1].rotation.y += 1.1 * delta * rotationSpeed;
        rootGroup.children[1].rotation.z += 0.4 * delta * rotationSpeed;
        rootGroup.children[2].rotation.z += 1.4 * delta * rotationSpeed;
        rootGroup.children[2].rotation.x += 0.7 * delta * rotationSpeed;
        rootGroup.children[3].rotation.y += 0.3 * delta * rotationSpeed;
      } else {
        rootGroup.rotation.y += 0.5 * delta * rotationSpeed;
        rootGroup.rotation.x += 0.25 * delta * rotationSpeed;
      }

      // Smooth look-at interpolation when not dragging
      if (!isPointerDown) {
        rootGroup.rotation.y += (targetRotationY - rootGroup.rotation.y) * 0.05;
        rootGroup.rotation.x += (targetRotationX - rootGroup.rotation.x) * 0.05;
      }

      renderer.render(scene, camera);

      // FPS tracking
      frameCount++;
      if (now - fpsTimer >= 1000) {
        setTelemetry(prev => ({
          ...prev,
          fps: Math.round((frameCount * 1000) / (now - fpsTimer))
        }));
        frameCount = 0;
        fpsTimer = now;
      }
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      container.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      scene.clear();
    };
  }, [selectedModel, wireframe, rotationSpeed, themeColor, particleDensity]);

  // ==========================================================================
  // 2D KINETIC SENTINEL ORB SANDBOX & COLLISION PHYSICS
  // ==========================================================================
  useEffect(() => {
    let animId: number;
    let t = 0;

    const updatePhysics = () => {
      animId = requestAnimationFrame(updatePhysics);

      if (isOrbDragging) return;

      const box = sandboxRef.current;
      if (!box) return;

      const boundW = box.clientWidth - 56;
      const boundH = box.clientHeight - 56;

      t += 0.02 * orbSpeedSetting;

      setOrbPos(prev => {
        let nextX = prev.x;
        let nextY = prev.y;

        if (orbMode === 'autonomous') {
          // Autonomous Lissajous Figure-8 Flight with Boundary Reflection
          nextX = prev.x + orbVel.vx * orbSpeedSetting;
          nextY = prev.y + orbVel.vy * orbSpeedSetting + Math.sin(t * 2) * 0.8;

          // Bounce off boundaries
          let bounced = false;
          let newVx = orbVel.vx;
          let newVy = orbVel.vy;

          if (nextX <= 10) {
            nextX = 10;
            newVx = Math.abs(orbVel.vx) * (0.9 + Math.random() * 0.2);
            bounced = true;
          } else if (nextX >= boundW) {
            nextX = boundW;
            newVx = -Math.abs(orbVel.vx) * (0.9 + Math.random() * 0.2);
            bounced = true;
          }

          if (nextY <= 10) {
            nextY = 10;
            newVy = Math.abs(orbVel.vy) * (0.9 + Math.random() * 0.2);
            bounced = true;
          } else if (nextY >= boundH) {
            nextY = boundH;
            newVy = -Math.abs(orbVel.vy) * (0.9 + Math.random() * 0.2);
            bounced = true;
          }

          if (bounced) {
            setOrbVel({ vx: newVx, vy: newVy });
            setWallBounces(b => b + 1);
            playSynthesizedTone('bounce');
          }
        } else if (orbMode === 'throw') {
          // Inertia Glide with Friction dampening
          nextX = prev.x + orbVel.vx;
          nextY = prev.y + orbVel.vy;

          let newVx = orbVel.vx * 0.985;
          let newVy = orbVel.vy * 0.985;

          if (nextX <= 10 || nextX >= boundW) {
            newVx = -newVx * 0.8;
            nextX = Math.max(10, Math.min(boundW, nextX));
            playSynthesizedTone('bounce');
          }
          if (nextY <= 10 || nextY >= boundH) {
            newVy = -newVy * 0.8;
            nextY = Math.max(10, Math.min(boundH, nextY));
            playSynthesizedTone('bounce');
          }

          setOrbVel({ vx: newVx, vy: newVy });
        } else if (orbMode === 'stationary') {
          // Levitating Sine Hover in Center
          const centerX = boundW / 2;
          const centerY = boundH / 2;
          nextX = centerX + Math.cos(t) * 12;
          nextY = centerY + Math.sin(t * 1.5) * 18;
        }

        // Add to flight trail (keep last 12 samples)
        setTrail(tr => [...tr.slice(-11), { x: nextX + 28, y: nextY + 28 }]);

        return { x: nextX, y: nextY };
      });
    };

    updatePhysics();
    return () => cancelAnimationFrame(animId);
  }, [orbMode, orbVel, isOrbDragging, orbSpeedSetting]);

  // Pointer Interaction for Orb in Sandbox (Click vs Drag Verification)
  const pointerStartRef = useRef<{
    startX: number;
    startY: number;
    initOrbX: number;
    initOrbY: number;
    time: number;
    isArmed: boolean;
  }>({
    startX: 0,
    startY: 0,
    initOrbX: 0,
    initOrbY: 0,
    time: 0,
    isArmed: false
  });

  const handleOrbPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    const ptr = pointerStartRef.current;
    ptr.startX = e.clientX;
    ptr.startY = e.clientY;
    ptr.initOrbX = orbPos.x;
    ptr.initOrbY = orbPos.y;
    ptr.time = Date.now();
    ptr.isArmed = true;

    setClickDiagnostics({
      status: 'pointerdown',
      duration: 0,
      distance: 0,
      thresholdMet: false
    });

    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch (err) {}
  };

  const handleOrbPointerMove = (e: React.PointerEvent) => {
    const ptr = pointerStartRef.current;
    if (!ptr.isArmed) return;

    const dx = e.clientX - ptr.startX;
    const dy = e.clientY - ptr.startY;
    const dist = Math.hypot(dx, dy);

    if (dist > 8 && !isOrbDragging) {
      setIsOrbDragging(true);
      appendLog(`DRAG DETECTED: Traveled ${dist.toFixed(1)}px (> 8px threshold). Click suppressed.`);
      setClickDiagnostics(prev => ({
        ...prev,
        status: 'dragging',
        distance: dist,
        thresholdMet: false
      }));
    }

    if (isOrbDragging || dist > 8) {
      const box = sandboxRef.current;
      if (!box) return;
      const boundW = box.clientWidth - 56;
      const boundH = box.clientHeight - 56;

      const newX = Math.max(10, Math.min(boundW, ptr.initOrbX + dx));
      const newY = Math.max(10, Math.min(boundH, ptr.initOrbY + dy));
      setOrbPos({ x: newX, y: newY });
    }
  };

  const handleOrbPointerUp = (e: React.PointerEvent) => {
    const ptr = pointerStartRef.current;
    if (!ptr.isArmed) return;

    const dx = e.clientX - ptr.startX;
    const dy = e.clientY - ptr.startY;
    const dist = Math.hypot(dx, dy);
    const duration = Date.now() - ptr.time;

    ptr.isArmed = false;

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch (err) {}

    if (dist < 8 && duration < 450) {
      // PERFECT SINGLE-CLICK TRIGGER CONFIRMED
      playSynthesizedTone('click');
      setClickCount(c => c + 1);
      setIsConsoleSimOpen(true);
      setClickDiagnostics({
        status: 'single_clicked',
        duration,
        distance: dist,
        thresholdMet: true
      });
      appendLog(`✅ SINGLE-CLICK CONFIRMED: ${duration}ms, ${dist.toFixed(1)}px. Fired Sentinel Terminal Console.`);
    } else {
      // DRAG OR THROW FINISHED
      if (orbMode === 'throw') {
        // Calculate release throw velocity
        const vx = (dx / Math.max(duration, 50)) * 15;
        const vy = (dy / Math.max(duration, 50)) * 15;
        setOrbVel({ vx, vy });
        appendLog(`KINETIC THROW: Velocity vector (${vx.toFixed(1)}, ${vy.toFixed(1)}). Inertia glide engaged.`);
      }
      setClickDiagnostics({
        status: 'drag_released',
        duration,
        distance: dist,
        thresholdMet: false
      });
      appendLog(`DRAG FINISHED: Re-anchored to (${orbPos.x.toFixed(0)}, ${orbPos.y.toFixed(0)}).`);
    }

    setIsOrbDragging(false);
  };

  // Mouse Leash / Tether when in 'tether' mode
  const handleSandboxMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (orbMode !== 'tether' || isOrbDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const targetX = e.clientX - rect.left - 28;
    const targetY = e.clientY - rect.top - 28;

    // Smooth spring pull towards cursor
    setOrbPos(prev => ({
      x: prev.x + (targetX - prev.x) * 0.12,
      y: prev.y + (targetY - prev.y) * 0.12
    }));
  };

  const handleSimulateClick = () => {
    playSynthesizedTone('click');
    setClickCount(c => c + 1);
    setIsConsoleSimOpen(true);
    setClickDiagnostics({
      status: 'single_clicked',
      duration: 65,
      distance: 0,
      thresholdMet: true
    });
    appendLog('COMMAND: Simulated programmatic single-click event fired.');
  };

  const handleSummonToCenter = () => {
    const box = sandboxRef.current;
    if (!box) return;
    const cx = (box.clientWidth - 56) / 2;
    const cy = (box.clientHeight - 56) / 2;
    setOrbPos({ x: cx, y: cy });
    setOrbVel({ vx: 0, vy: 0 });
    appendLog('COMMAND: Sentinel summoned to arena center coordinates.');
  };

  const handleFlingRandom = () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 6 + Math.random() * 6;
    setOrbMode('throw');
    setOrbVel({
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed
    });
    appendLog(`COMMAND: Random kinetic vector fling (${(Math.cos(angle) * speed).toFixed(1)}, ${(Math.sin(angle) * speed).toFixed(1)}).`);
  };

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 font-sans">
      
      {/* Top Header & Page Navigation Info */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cyan-500/20 pb-5">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                <Box className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase">
                    Sentinel 3D Laboratory & Sandbox
                  </h1>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 border border-cyan-500/40 text-cyan-300">
                    EXPERIMENTAL TESTBED
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Isolated testing environment for Three.js 3D models, autonomous Sentinel Orb kinematics, and single-click mechanics verification.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Activity className="w-3.5 h-3.5" />
                <span>{telemetry.fps} FPS</span>
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-cyan-400">Polys: {telemetry.polyCount.toLocaleString()}</span>
              <span className="text-slate-600">|</span>
              <span className="text-purple-400">Clicks: {clickCount}</span>
            </div>

            <button
              onClick={() => window.location.hash = ''}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 transition-colors"
            >
              ← Back to DevFolio
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* ================================================================== */}
        {/* LEFT / TOP: THREE.JS 3D ENGINE VIEWPORT (7 COLS)                   */}
        {/* ================================================================== */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
            
            {/* 3D Viewport Header */}
            <div className="px-4 py-3 bg-slate-950/80 border-b border-cyan-500/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                <span className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
                  Three.js WebGL Interactive Viewport
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                Drag to orbit · Scroll to zoom
              </span>
            </div>

            {/* Canvas Stage */}
            <div 
              ref={canvasContainerRef} 
              className="w-full h-[380px] sm:h-[420px] relative cursor-grab active:cursor-grabbing bg-slate-950"
            />

            {/* 3D Control Toolbar */}
            <div className="p-4 bg-slate-950/90 border-t border-slate-800 space-y-3">
              
              {/* Model Selector Tabs */}
              <div>
                <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5">
                  Select 3D Architecture Model:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(['gyroscope', 'icosahedron', 'sentinel_eye', 'particle_nebula', 'torus_knot'] as ModelType[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => {
                        setSelectedModel(m);
                        playSynthesizedTone('mode');
                        appendLog(`3D MODEL SWITCH: Loaded [${m.toUpperCase()}].`);
                      }}
                      className={`px-2.5 py-2 rounded-xl text-xs font-mono font-semibold transition-all border ${
                        selectedModel === m
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                          : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                      }`}
                    >
                      {m === 'gyroscope' && 'Gyroscope'}
                      {m === 'icosahedron' && 'Cyber Core'}
                      {m === 'sentinel_eye' && 'Sentinel Eye'}
                      {m === 'particle_nebula' && 'Particle Swarm'}
                      {m === 'torus_knot' && 'Torus Warp'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sliders and Toggles Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                
                {/* Wireframe Toggle */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs font-mono text-slate-300">Wireframe Mesh</span>
                  <button
                    onClick={() => setWireframe(!wireframe)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                      wireframe ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {wireframe ? 'ON' : 'OFF'}
                  </button>
                </div>

                {/* Spin Speed */}
                <div className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-col justify-center">
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                    <span>Spin Speed</span>
                    <span className="text-cyan-400">{rotationSpeed.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="4"
                    step="0.2"
                    value={rotationSpeed}
                    onChange={(e) => setRotationSpeed(parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Color Palette */}
                <div className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-300">Plasma Hue</span>
                  <div className="flex items-center gap-1.5">
                    {['#06b6d4', '#ec4899', '#10b981', '#f59e0b', '#a855f7'].map((c) => (
                      <button
                        key={c}
                        onClick={() => setThemeColor(c)}
                        style={{ backgroundColor: c }}
                        className={`w-5 h-5 rounded-full border-2 transition-transform ${
                          themeColor === c ? 'border-white scale-125' : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                        title={c}
                      />
                    ))}
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* 3D JavaScript Libraries Overview Card */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-3">
              <Compass className="w-4 h-4 text-cyan-400" />
              <span>3D JavaScript Libraries & Formats Evaluator</span>
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-cyan-500/20">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-cyan-300 font-mono">Three.js (Active Now)</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400 font-bold">INSTALLED</span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  The gold standard for WebGL 3D rendering. Ultra-fast, zero framework lock-in, handles 100k+ particles, PBR shaders, and full GLTF/GLB models.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-indigo-300 font-mono">React Three Fiber (R3F)</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-indigo-500/20 text-indigo-400 font-bold">REACT ECOSYSTEM</span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Declarative React wrapper over Three.js. Allows rendering 3D nodes directly inside JSX trees (`&lt;mesh&gt;`, `&lt;sphereGeometry&gt;`).
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-pink-300 font-mono">Spline 3D Runtime</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-pink-500/20 text-pink-400 font-bold">DESIGN-FIRST</span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Design 3D robots or floating sentinels in Spline's cloud editor, then embed them via `@splinetool/react-spline` with live animations.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-emerald-300 font-mono">Babylon.js & WebGPU</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-cyan-500/20 text-cyan-400 font-bold">ENTERPRISE 3D</span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  High-fidelity game engine backed by Microsoft with native Havok physics, photorealistic ray-tracing, and WebGPU hardware acceleration.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================== */}
        {/* RIGHT: SENTINEL ORB KINEMATICS & SINGLE-CLICK HARNESS (5 COLS)     */}
        {/* ================================================================== */}
        <div className="lg:col-span-5 flex flex-col gap-4">

          {/* Dedicated 2D Physics Arena */}
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
            
            <div className="px-4 py-3 bg-slate-950/80 border-b border-cyan-500/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-cyan-400 animate-spin" />
                <span className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
                  Sentinel Motion & Click Arena
                </span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                Mode: {orbMode.toUpperCase()}
              </span>
            </div>

            {/* Arena Canvas Container */}
            <div
              ref={sandboxRef}
              onMouseMove={handleSandboxMouseMove}
              className="relative w-full h-[320px] bg-slate-950 overflow-hidden select-none border-b border-slate-800"
            >
              {/* Radar Grid Lines */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.08)_0,transparent_70%)] pointer-events-none" />
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none" />

              {/* Waypoint Flight Trail */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {trail.map((p, idx) => (
                  <circle
                    key={idx}
                    cx={p.x}
                    cy={p.y}
                    r={Math.max(1, (idx / trail.length) * 3)}
                    fill="#06b6d4"
                    opacity={(idx / trail.length) * 0.4}
                  />
                ))}
              </svg>

              {/* Wall Bounce Counter in Arena Corner */}
              <div className="absolute top-3 left-3 px-2 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-[10px] font-mono text-slate-400">
                Bounces: <span className="text-cyan-400 font-bold">{wallBounces}</span>
              </div>

              {/* Single Click Threshold Indicator */}
              <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-[10px] font-mono">
                {clickDiagnostics.status === 'single_clicked' ? (
                  <span className="text-emerald-400 font-bold">CLICK REGISTERED!</span>
                ) : clickDiagnostics.status === 'dragging' ? (
                  <span className="text-amber-400 font-bold">DRAG ACTIVE (&gt;8px)</span>
                ) : (
                  <span className="text-slate-400">Target: Click Once</span>
                )}
              </div>

              {/* ============================================================ */}
              {/* THE LIVING SENTINEL ORB UNDER TEST                           */}
              {/* ============================================================ */}
              <div
                onPointerDown={handleOrbPointerDown}
                onPointerMove={handleOrbPointerMove}
                onPointerUp={handleOrbPointerUp}
                style={{
                  transform: `translate3d(${orbPos.x}px, ${orbPos.y}px, 0)`,
                  touchAction: 'none'
                }}
                className={`absolute top-0 left-0 w-14 h-14 rounded-full cursor-pointer transition-shadow ${
                  isOrbDragging ? 'scale-110 shadow-[0_0_30px_rgba(6,182,212,0.8)]' : 'shadow-[0_0_20px_rgba(6,182,212,0.4)]'
                }`}
                title="Single Click to test console trigger. Drag to move or fling."
              >
                {/* Rotating Cybernetic Rings */}
                <div className="absolute inset-0 rounded-full border border-cyan-400/50 border-dashed animate-[spin_6s_linear_infinite]" />
                
                {/* Core Sphere */}
                <div className="relative w-full h-full rounded-full bg-slate-950 border-2 border-cyan-400 flex items-center justify-center overflow-hidden">
                  <div className="w-9 h-9 flex items-center justify-center">
                    <JincxLogo size={32} interactive={false} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/20 to-transparent pointer-events-none animate-pulse" />
                </div>

                {/* Gripper indicator */}
                <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center text-[9px]">
                  <Move className="w-2.5 h-2.5" />
                </div>
              </div>
            </div>

            {/* Arena Motion Controls */}
            <div className="p-4 bg-slate-950/90 space-y-3">
              <div>
                <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5">
                  Kinetic Motion Mode:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'autonomous', label: 'Auto Roam' },
                    { id: 'tether', label: 'Mouse Leash' },
                    { id: 'throw', label: 'Free Throw' },
                    { id: 'stationary', label: 'Stationary' }
                  ].map(item => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setOrbMode(item.id as OrbMotionMode);
                        playSynthesizedTone('mode');
                        appendLog(`ORB MODE SWITCH: [${item.label}].`);
                      }}
                      className={`px-2 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all border ${
                        orbMode === item.id
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Speed Slider & Action Buttons */}
              <div className="flex items-center gap-3 pt-1">
                <div className="flex-1">
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                    <span>Flight Velocity</span>
                    <span className="text-cyan-400">{orbSpeedSetting.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="4.0"
                    step="0.5"
                    value={orbSpeedSetting}
                    onChange={(e) => setOrbSpeedSetting(parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSummonToCenter}
                    title="Summon Orb to Arena Center"
                    className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-300"
                  >
                    Center
                  </button>
                  <button
                    onClick={handleFlingRandom}
                    title="Fling Orb at high velocity"
                    className="px-2.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs font-mono"
                  >
                    Fling!
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ================================================================ */}
          {/* SINGLE-CLICK VS DRAG MECHANICS DIAGNOSTICS DECK                 */}
          {/* ================================================================ */}
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-4 sm:p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <MousePointer className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                  Single-Click vs Drag Detection Engine
                </h3>
              </div>
              <button
                onClick={handleSimulateClick}
                className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-mono font-semibold"
              >
                Simulate Click
              </button>
            </div>

            {/* Mechanics Explanation Box */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-300 space-y-2 mb-3 leading-relaxed">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-cyan-300">How the Click Mechanic Operates:</strong>
                  <ul className="list-disc pl-4 mt-1 text-slate-400 space-y-1">
                    <li>
                      <strong>Single Click Rule:</strong> Pointer down &amp; up within <span className="text-cyan-300 font-mono">&lt; 8px</span> movement and <span className="text-cyan-300 font-mono">&lt; 450ms</span> duration.
                    </li>
                    <li>
                      <strong>Drag Reposition Rule:</strong> If mouse travels <span className="text-amber-400 font-mono">&gt; 8px</span>, click is cancelled and pointer captures drag coordinates.
                    </li>
                    <li>
                      <strong>Result:</strong> Single-clicking immediately opens the Administrator Terminal; dragging relocates the Sentinel anywhere on screen.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Live Metrics Grid */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">LAST DURATION</span>
                <span className="text-cyan-300 font-bold">{clickDiagnostics.duration}ms</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">TRAVEL DELTA</span>
                <span className="text-purple-300 font-bold">{clickDiagnostics.distance.toFixed(1)}px</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">TRIGGER STATE</span>
                <span className={clickDiagnostics.thresholdMet ? 'text-emerald-400 font-bold' : 'text-slate-400 font-bold'}>
                  {clickDiagnostics.thresholdMet ? 'SUCCESS' : 'READY'}
                </span>
              </div>
            </div>
          </div>

          {/* Event Stream Terminal Log */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 shadow-xl font-mono text-[11px]">
            <div className="flex items-center justify-between text-slate-400 mb-2 border-b border-slate-800/80 pb-1.5">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <Terminal className="w-3.5 h-3.5" />
                <span>Live Event Stream Log</span>
              </span>
              <button
                onClick={() => setEventLog(['[LOG CLEARED] Ready.'])}
                className="text-[10px] hover:text-white text-slate-500"
              >
                Clear
              </button>
            </div>
            <div className="h-28 overflow-y-auto space-y-1 text-slate-300 scrollbar-thin">
              {eventLog.map((log, idx) => (
                <div key={idx} className="leading-tight">
                  {log.includes('SINGLE-CLICK') ? (
                    <span className="text-emerald-400">{log}</span>
                  ) : log.includes('DRAG') ? (
                    <span className="text-amber-400">{log}</span>
                  ) : log.includes('KINETIC') ? (
                    <span className="text-purple-400">{log}</span>
                  ) : (
                    <span>{log}</span>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* ==================================================================== */}
      {/* SIMULATED SENTINEL ADMINISTRATOR CONSOLE (POPS UP ON CLICK)          */}
      {/* ==================================================================== */}
      {isConsoleSimOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl bg-slate-900 border border-cyan-500/40 rounded-2xl shadow-2xl p-6 text-slate-200">
            
            <div className="flex items-center justify-between border-b border-cyan-500/20 pb-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center">
                  <JincxLogo size={28} interactive={false} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white uppercase tracking-wider font-mono">
                    JINCX.IO Sentinel Administrator
                  </h3>
                  <p className="text-xs text-cyan-400">
                    Console successfully triggered via Single-Click verification!
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsConsoleSimOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-bold"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30 text-emerald-300 space-y-1">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Single-Click Action Verified:</span>
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  In the main application, clicking the floating Sentinel Orb opens the pervasive JINCX IO Governance Console. Dragging it repositions it on screen.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-500 block mb-1">GOVERNANCE CORE</span>
                  <span className="text-cyan-400 font-bold">ACTIVE · ANTHONY PATE II</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-500 block mb-1">NEURAL SYNC</span>
                  <span className="text-purple-400 font-bold">GEMINI 2.5 FLASH</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => {
                    setIsConsoleSimOpen(false);
                    window.dispatchEvent(new CustomEvent('open-jincx-sentinel'));
                  }}
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold font-mono transition-colors"
                >
                  Open Live Portfolio Sentinel Console →
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default SentinelLabPage;
