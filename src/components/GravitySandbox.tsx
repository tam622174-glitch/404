import React, { useEffect, useRef, useState } from "react";
import { SandboxItem } from "../types";
import { audioSynth } from "../utils/audio";
import { motion } from "motion/react";

const EMOJIS = ["🤪", "💣", "🍌", "💩", "🧠", "👽", "🦄", "⚡", "🥑", "🧬", "🎃", "🍄", "🧸", "🍿", "🍕", "🛸"];
const COLORS = ["#ff007f", "#39ff14", "#00e5ff", "#ffff00", "#ff003c", "#bd00ff", "#00ffcc", "#ff7b00"];

export default function GravitySandbox() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [items, setItems] = useState<SandboxItem[]>([]);
  const itemsRef = useRef<SandboxItem[]>([]); // Mirror state into ref for high-speed animation loops without state lag
  
  const [gravityDirection, setGravityDirection] = useState<"down" | "up" | "none">("down");
  const [magneticMode, setMagneticMode] = useState<"none" | "pull" | "push">("none");
  const [canvasSize, setCanvasSize] = useState({ width: 400, height: 300 });
  
  const mousePosRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  // Synced ref updates
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Use ResizeObserver to responsive resize canvas
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        // Make sure size is at least a fallback
        const w = width || 400;
        const h = Math.max(height || 300, 250);
        setCanvasSize({ width: w, height: h });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Main physics loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;

    const updatePhysics = () => {
      const currentItems = [...itemsRef.current];
      const width = canvasSize.width;
      const height = canvasSize.height;

      // Base forces
      let gravity = 0.45;
      if (gravityDirection === "up") gravity = -0.45;
      if (gravityDirection === "none") gravity = 0;

      const damping = 0.985;
      const bounceLoss = 0.75;

      const updated = currentItems.map((item) => {
        let vx = item.vx;
        let vy = item.vy;

        // Apply gravity
        vy += gravity;

        // Apply Magnetic Mode (pulling or pushing to absolute mouse coordinates)
        if (mousePosRef.current.active) {
          const dx = mousePosRef.current.x - item.x;
          const dy = mousePosRef.current.y - item.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist > 5) {
            // Force strength depends on distance
            const force = 0.8; 
            const angle = Math.atan2(dy, dx);
            
            if (magneticMode === "pull") {
              vx += Math.cos(angle) * force;
              vy += Math.sin(angle) * force;
            } else if (magneticMode === "push") {
              vx -= Math.cos(angle) * (force * 1.5);
              vy -= Math.sin(angle) * (force * 1.5);
            }
          }
        }

        // Apply velocities
        let x = item.x + vx;
        let y = item.y + vy;

        // Apply damping (air friction)
        vx *= damping;
        vy *= damping;

        // Apply rotation
        let rotation = item.rotation + item.angularVelocity;

        // Wall collisions (left/right)
        if (x - item.radius < 0) {
          x = item.radius;
          vx = -vx * bounceLoss;
          item.angularVelocity = (Math.random() - 0.5) * 0.2; // Add a spin on impact
          if (Math.abs(vx) > 1.5) audioSynth.playBloop(180, 0.05);
        } else if (x + item.radius > width) {
          x = width - item.radius;
          vx = -vx * bounceLoss;
          item.angularVelocity = (Math.random() - 0.5) * 0.2;
          if (Math.abs(vx) > 1.5) audioSynth.playBloop(180, 0.05);
        }

        // Floor / Ceiling collisions
        if (y + item.radius > height) {
          y = height - item.radius;
          vy = -vy * bounceLoss;
          // Apply spin friction
          vx += item.angularVelocity * 2;
          item.angularVelocity *= 0.8;
          if (Math.abs(vy) > 1.5) audioSynth.playBloop(150, 0.06);
        } else if (y - item.radius < 0) {
          y = item.radius;
          vy = -vy * bounceLoss;
          if (Math.abs(vy) > 1.5) audioSynth.playBloop(150, 0.06);
        }

        return {
          ...item,
          x,
          y,
          vx,
          vy,
          rotation,
        };
      });

      // Clear Canvas
      ctx.clearRect(0, 0, width, height);

      // Render items
      updated.forEach((item) => {
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(item.rotation);
        
        // Draw an ambient glowing ring if magnetic mode is active
        if (magneticMode !== "none" && mousePosRef.current.active) {
          ctx.beginPath();
          ctx.arc(0, 0, item.radius * 1.3, 0, Math.PI * 2);
          ctx.strokeStyle = magneticMode === "pull" ? "rgba(57, 255, 20, 0.25)" : "rgba(255, 0, 127, 0.25)";
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Draw emoji centered
        ctx.font = `${item.radius * 1.5}px sans-serif`;
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        ctx.fillText(item.emoji, 0, 0);

        ctx.restore();
      });

      // Update refs to continue loop
      itemsRef.current = updated;
      
      // We schedule a state update, but debounced slightly so React doesn't bottleneck
      // We push matching state updates safely
      animationId = requestAnimationFrame(updatePhysics);
    };

    animationId = requestAnimationFrame(updatePhysics);
    
    // Sync state to current items periodically to let react know of items length for display
    const syncInterval = setInterval(() => {
      setItems(itemsRef.current);
    }, 100);

    return () => {
      cancelAnimationFrame(animationId);
      clearInterval(syncInterval);
    };
  }, [canvasSize, gravityDirection, magneticMode]);

  // Spawn an item at a targeted position
  const spawnItem = (x: number, y: number) => {
    const randomEmoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    const newItem: SandboxItem = {
      id: Math.random().toString(36).substring(2, 9),
      x,
      y,
      vx: (Math.random() - 0.5) * 12, // initial horizontal speed
      vy: (Math.random() - 2) * 10,   // upward thrust
      radius: Math.floor(Math.random() * 12) + 14, // size 14 - 26px
      emoji: randomEmoji,
      color: randomColor,
      rotation: Math.random() * Math.PI * 2,
      angularVelocity: (Math.random() - 0.5) * 0.3,
      scale: 1,
    };

    itemsRef.current = [...itemsRef.current, newItem];
    setItems(itemsRef.current);
    audioSynth.playLaser(true);
  };

  // Canvas Click Handler
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spawnItem(x, y);
  };

  // Mouse move inside canvas for black hole interactions
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    mousePosRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const clearSandbox = () => {
    itemsRef.current = [];
    setItems([]);
    audioSynth.playExplosion();
  };

  const spawnTsunami = () => {
    audioSynth.playPanicAlarm(0.8);
    const particles: SandboxItem[] = [];
    const count = 30;
    
    for (let i = 0; i < count; i++) {
      particles.push({
        id: `tsunami-${i}-${Math.random()}`,
        x: Math.random() * canvasSize.width,
        y: Math.random() * (canvasSize.height / 2),
        vx: (Math.random() - 0.5) * 22,
        vy: (Math.random() - 0.5) * 22,
        radius: Math.floor(Math.random() * 10) + 12,
        emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        angularVelocity: (Math.random() - 0.5) * 0.5,
        scale: 1,
      });
    }

    itemsRef.current = [...itemsRef.current, ...particles];
    setItems(itemsRef.current);
  };

  return (
    <div id="gravity-sandbox-widget" className="bg-slate-900/65 border border-white/10 rounded-2xl p-5 shadow-2xl relative flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between mb-4 gap-3">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2 font-sans">
            🪐 Gravity Lab / محاكي الجاذبية فائق الفوضى
          </h3>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Clicks inside canvas spin spawned emojis into orbital chaos! ({items.length} active)
          </p>
        </div>

        {/* Rapid Actions */}
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={spawnTsunami}
            className="px-2.5 py-1 bg-pink-600 hover:bg-pink-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-pink-600/30 font-sans cursor-pointer flex items-center gap-1"
          >
            🌊 Tsunami / طوفان فوضوي
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={clearSandbox}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono border border-slate-700 cursor-pointer"
          >
            🧹 Nuke / إبادة كهرومغناطيسية
          </motion.button>
        </div>
      </div>

      {/* Physics Canvas Area */}
      <div
        ref={containerRef}
        className="relative bg-slate-950 rounded-xl overflow-hidden flex-grow border border-white/5 h-64 shadow-inner group"
        onMouseEnter={() => { mousePosRef.current.active = true; }}
        onMouseLeave={() => { mousePosRef.current.active = false; }}
      >
        <canvas
          ref={canvasRef}
          width={canvasSize.width}
          height={canvasSize.height}
          onClick={handleCanvasClick}
          onMouseMove={handleMouseMove}
          className="absolute inset-0 cursor-crosshair w-full h-full block"
        />

        {/* Instructions overlay */}
        {items.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center pointer-events-none select-none">
            <span className="text-4xl animate-bounce mb-2">👇</span>
            <p className="text-sm font-semibold text-pink-400 font-sans">انقر داخل هذا المربع لإطلاق العناصر الرقمية!</p>
            <p className="text-xs text-slate-500 font-sans mt-1">Tap/Click inside to spawn jumping quantum state emojis</p>
          </div>
        )}

        {/* Direction Indicator */}
        <div className="absolute top-2 right-2 bg-slate-900/80 px-2 py-1 rounded text-[10px] font-mono text-slate-400 border border-white/5">
          {magneticMode === "pull" ? "🧲 BLACK HOLE: ACTIVE" : magneticMode === "push" ? "💨 DEFLECTOR: ACTIVE" : `🌍 GRAVITY: ${gravityDirection.toUpperCase()}`}
        </div>
      </div>

      {/* Control Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
        {/* Gravity Control */}
        <button
          onClick={() => {
            setGravityDirection("down");
            audioSynth.playBloop(220, 0.1);
          }}
          className={`py-1.5 px-2.5 rounded-lg text-xs font-sans border transition-all cursor-pointer ${
            gravityDirection === "down"
              ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
              : "bg-slate-800/40 text-slate-400 border-slate-700/60 hover:bg-slate-800"
          }`}
        >
          ⬇️ Gravity Down / للأسفل
        </button>

        <button
          onClick={() => {
            setGravityDirection("up");
            audioSynth.playBloop(440, 0.1);
          }}
          className={`py-1.5 px-2.5 rounded-lg text-xs font-sans border transition-all cursor-pointer ${
            gravityDirection === "up"
              ? "bg-purple-500/20 text-purple-400 border-purple-500/40"
              : "bg-slate-800/40 text-slate-400 border-slate-700/60 hover:bg-slate-800"
          }`}
        >
          ⬆️ Gravity Up / للأعلى
        </button>

        {/* Magnetic Control */}
        <button
          onClick={() => {
            const nextMap: Record<"none" | "pull" | "push", "none" | "pull" | "push"> = {
              "none": "pull",
              "pull": "push",
              "push": "none",
            };
            const nextValue = nextMap[magneticMode];
            setMagneticMode(nextValue);
            audioSynth.playCoin();
          }}
          className={`py-1.5 px-2.5 rounded-lg text-xs font-sans border transition-all cursor-pointer ${
            magneticMode === "pull"
              ? "bg-green-500/20 text-green-400 border-green-500/40"
              : magneticMode === "push"
              ? "bg-pink-500/20 text-pink-400 border-pink-500/40"
              : "bg-slate-800/40 text-slate-400 border-slate-700/60 hover:bg-slate-800"
          }`}
        >
          🧲 {magneticMode === "pull" ? "Pull Magnet" : magneticMode === "push" ? "Push Wind" : "Magnet OFF"}
        </button>

        <button
          onClick={() => {
            setGravityDirection("none");
            setMagneticMode("none");
            audioSynth.playBloop(100, 0.1);
          }}
          className={`py-1.5 px-2.5 rounded-lg text-xs font-sans border transition-all cursor-pointer ${
            gravityDirection === "none" && magneticMode === "none"
              ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/40"
              : "bg-slate-800/40 text-slate-400 border-slate-700/60 hover:bg-slate-800"
          }`}
        >
          🌌 Float Zero-G / تصفير والتعويم
        </button>
      </div>
    </div>
  );
}
