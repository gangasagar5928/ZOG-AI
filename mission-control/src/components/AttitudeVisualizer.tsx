"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { SpacecraftTelemetry, OperationalState } from "@/types/telemetry";
import {
  Compass,
  Layers,
  RotateCcw,
  AlertTriangle,
  ShieldCheck,
  Zap,
} from "lucide-react";

interface AttitudeVisualizerProps {
  telemetry: SpacecraftTelemetry | null;
  technicalMode?: boolean;
}

export default function AttitudeVisualizer({
  telemetry,
  technicalMode = false,
}: AttitudeVisualizerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const spacecraftGroupRef = useRef<THREE.Group | null>(null);
  const omegaArrowRef = useRef<THREE.ArrowHelper | null>(null);
  const auraRingRef = useRef<THREE.Mesh | null>(null);
  const starsRef = useRef<THREE.Points | null>(null);

  const [wireframe, setWireframe] = useState<boolean>(false);
  const [showHorizon, setShowHorizon] = useState<boolean>(false);
  const [cameraDistance, setCameraDistance] = useState<number>(4.2);

  const q = telemetry?.quaternion || { w: 1, x: 0, y: 0, z: 0 };
  const omega = telemetry?.angularVelocity || { x: 0, y: 0, z: 0 };
  const euler = telemetry?.eulerAngles || { roll: 0, pitch: 0, yaw: 0 };
  const state: OperationalState = telemetry?.state || "NOMINAL";

  const qNorm = Math.sqrt(q.w * q.w + q.x * q.x + q.y * q.y + q.z * q.z);
  const omegaMag = Math.sqrt(
    omega.x * omega.x + omega.y * omega.y + omega.z * omega.z
  );
  const omegaMagDeg = (omegaMag * (180 / Math.PI)).toFixed(2);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090e16);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(2.8, 2.2, 3.8);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
    sunLight.position.set(10, 15, 8);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.8);
    rimLight.position.set(-10, -5, -10);
    scene.add(rimLight);

    // Starfield Background
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 600;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starPositions[i] = (Math.random() - 0.5) * 80;
      starPositions[i + 1] = (Math.random() - 0.5) * 80;
      starPositions[i + 2] = (Math.random() - 0.5) * 80;
    }
    starGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(starPositions, 3)
    );
    const starMaterial = new THREE.PointsMaterial({
      color: 0x94a3b8,
      size: 0.16,
      transparent: true,
      opacity: 0.65,
    });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
    starsRef.current = stars;

    const grid = new THREE.GridHelper(12, 24, 0x1e293b, 0x111927);
    grid.position.y = -1.5;
    scene.add(grid);

    const spacecraftGroup = new THREE.Group();
    scene.add(spacecraftGroup);
    spacecraftGroupRef.current = spacecraftGroup;

    // Satellite Body
    const busGeo = new THREE.BoxGeometry(0.9, 1.3, 0.9);
    const busMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.85,
      roughness: 0.25,
      wireframe: false,
    });
    const bus = new THREE.Mesh(busGeo, busMat);
    bus.name = "bus";
    spacecraftGroup.add(bus);

    // Gold Thermal Foil
    const mliGeo = new THREE.BoxGeometry(0.92, 0.5, 0.92);
    const mliMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.95,
      roughness: 0.3,
    });
    const mli = new THREE.Mesh(mliGeo, mliMat);
    mli.position.y = -0.2;
    spacecraftGroup.add(mli);

    // Solar Panels
    const panelGeo = new THREE.BoxGeometry(1.4, 0.04, 0.65);
    const panelMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      metalness: 0.7,
      roughness: 0.2,
      emissive: 0x0369a1,
      emissiveIntensity: 0.2,
    });
    const portPanel = new THREE.Mesh(panelGeo, panelMat);
    portPanel.position.set(1.4, 0, 0);
    spacecraftGroup.add(portPanel);

    const stbdPanel = new THREE.Mesh(panelGeo, panelMat);
    stbdPanel.position.set(-1.4, 0, 0);
    spacecraftGroup.add(stbdPanel);

    // Antenna Dish
    const dishGeo = new THREE.CylinderGeometry(0.45, 0.05, 0.2, 24, 1, true);
    const dishMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.9,
      roughness: 0.2,
      side: THREE.DoubleSide,
    });
    const dish = new THREE.Mesh(dishGeo, dishMat);
    dish.position.set(0, 0.75, 0);
    dish.rotation.x = Math.PI;
    spacecraftGroup.add(dish);

    const feedGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.28, 8);
    const feedMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });
    const feed = new THREE.Mesh(feedGeo, feedMat);
    feed.position.set(0, 0.9, 0);
    spacecraftGroup.add(feed);

    // Thruster Nozzles
    const thrusterGeo = new THREE.ConeGeometry(0.08, 0.16, 12);
    const thrusterMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.9,
    });
    const corners = [
      [0.35, -0.7, 0.35],
      [-0.35, -0.7, 0.35],
      [0.35, -0.7, -0.35],
      [-0.35, -0.7, -0.35],
    ];
    corners.forEach(([x, y, z]) => {
      const nozzle = new THREE.Mesh(thrusterGeo, thrusterMat);
      nozzle.position.set(x, y, z);
      nozzle.rotation.x = Math.PI;
      spacecraftGroup.add(nozzle);
    });

    // Reference Rings
    const ringGeo = new THREE.BufferGeometry();
    const ringPoints: THREE.Vector3[] = [];
    const segments = 64;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      ringPoints.push(
        new THREE.Vector3(Math.cos(theta) * 2.2, 0, Math.sin(theta) * 2.2)
      );
    }
    ringGeo.setFromPoints(ringPoints);

    const yawRing = new THREE.Line(
      ringGeo,
      new THREE.LineBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.3,
      })
    );
    scene.add(yawRing);

    const auraGeo = new THREE.TorusGeometry(1.8, 0.035, 16, 64);
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.45,
    });
    const aura = new THREE.Mesh(auraGeo, auraMat);
    aura.rotation.x = Math.PI / 2;
    spacecraftGroup.add(aura);
    auraRingRef.current = aura;

    const arrow = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 0),
      1.5,
      0x38bdf8,
      0.3,
      0.2
    );
    scene.add(arrow);
    omegaArrowRef.current = arrow;

    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      if (starsRef.current) {
        starsRef.current.rotation.y = elapsed * 0.015;
      }
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      if (rendererRef.current?.domElement) {
        rendererRef.current.dispose();
      }
    };
  }, []);

  useEffect(() => {
    if (!spacecraftGroupRef.current) return;

    const threeQuat = new THREE.Quaternion(q.x, q.y, q.z, q.w).normalize();
    spacecraftGroupRef.current.quaternion.copy(threeQuat);

    if (omegaArrowRef.current) {
      const omegaVec = new THREE.Vector3(omega.x, omega.y, omega.z);
      const mag = omegaVec.length();
      if (mag > 0.0001) {
        omegaArrowRef.current.setDirection(omegaVec.clone().normalize());
        const arrowLength = Math.min(3.5, Math.max(0.6, mag * 2.5));
        omegaArrowRef.current.setLength(
          arrowLength,
          arrowLength * 0.25,
          arrowLength * 0.15
        );
      }

      if (state === "INLINE_INVARIANT_BREACH") {
        omegaArrowRef.current.setColor(new THREE.Color(0xef4444));
      } else if (state === "SAFE_HOLD" || state === "RECOVERY_VERIFIED") {
        omegaArrowRef.current.setColor(new THREE.Color(0x06b6d4));
      } else {
        omegaArrowRef.current.setColor(new THREE.Color(0x10b981));
      }
    }

    if (auraRingRef.current) {
      const mat = auraRingRef.current.material as THREE.MeshBasicMaterial;
      if (state === "INLINE_INVARIANT_BREACH") {
        mat.color.setHex(0xef4444);
        mat.opacity = 0.8 + 0.2 * Math.sin(Date.now() * 0.01);
      } else if (state === "ACTUATOR_INHIBITED") {
        mat.color.setHex(0xf59e0b);
        mat.opacity = 0.7;
      } else if (state === "RECOVERY_VERIFIED") {
        mat.color.setHex(0x06b6d4);
        mat.opacity = 0.85;
      } else if (state === "SAFE_HOLD") {
        mat.color.setHex(0x38bdf8);
        mat.opacity = 0.6;
      } else {
        mat.color.setHex(0x10b981);
        mat.opacity = 0.45;
      }
    }

    const bus = spacecraftGroupRef.current.getObjectByName("bus") as THREE.Mesh;
    if (bus && bus.material) {
      (bus.material as THREE.MeshStandardMaterial).wireframe = wireframe;
      if (state === "INLINE_INVARIANT_BREACH") {
        (bus.material as THREE.MeshStandardMaterial).emissive.setHex(0xef4444);
        (bus.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.35;
      } else {
        (bus.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
        (bus.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.0;
      }
    }
  }, [q, omega, state, wireframe]);

  useEffect(() => {
    if (cameraRef.current) {
      const dir = cameraRef.current.position.clone().normalize();
      cameraRef.current.position.copy(dir.multiplyScalar(cameraDistance));
      cameraRef.current.lookAt(0, 0, 0);
    }
  }, [cameraDistance]);

  const handleResetCamera = () => {
    if (cameraRef.current) {
      cameraRef.current.position.set(2.8, 2.2, 3.8);
      cameraRef.current.lookAt(0, 0, 0);
      setCameraDistance(4.2);
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-[#111927] border border-slate-800 rounded-xl overflow-hidden shadow-lg">
      {/* Clean Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#0b111a]/90 border-b border-slate-800 z-10">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-white">
            {technicalMode
              ? "3D Spacecraft Attitude & Dynamics"
              : "Live 3D Satellite View"}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          {technicalMode && (
            <>
              <button
                type="button"
                onClick={() => setWireframe(!wireframe)}
                className={`px-2 py-1 text-xs rounded-md border transition-colors flex items-center gap-1 ${
                  wireframe
                    ? "bg-cyan-950/80 border-cyan-500 text-cyan-300"
                    : "bg-slate-900 border-slate-700 text-slate-300 hover:text-white"
                }`}
              >
                <Layers className="w-3 h-3" />
                <span>Wire</span>
              </button>
              <button
                type="button"
                onClick={() => setShowHorizon(!showHorizon)}
                className={`px-2 py-1 text-xs rounded-md border transition-colors ${
                  showHorizon
                    ? "bg-emerald-950/80 border-emerald-500 text-emerald-300"
                    : "bg-slate-900 border-slate-700 text-slate-300 hover:text-white"
                }`}
              >
                Reticle
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleResetCamera}
            className="px-2.5 py-1 text-xs text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-md border border-slate-700 flex items-center gap-1"
            title="Reset camera position"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset View</span>
          </button>
        </div>
      </div>

      {/* 3D Viewport */}
      <div className="relative flex-1 w-full min-h-[340px] overflow-hidden">
        <div ref={mountRef} className="w-full h-full" />

        {/* Simple State Pill in Top-Left */}
        <div className="absolute top-3 left-3 pointer-events-none z-10">
          {state === "NOMINAL" && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-950/85 border border-emerald-500/60 rounded-lg backdrop-blur text-xs font-semibold text-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Steady & Facing Sun</span>
            </div>
          )}

          {state === "INLINE_INVARIANT_BREACH" && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-red-950/90 border border-red-500 rounded-lg backdrop-blur animate-pulse text-xs font-semibold text-red-200">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span>Tumbling! Spin: {omegaMagDeg}°/s</span>
            </div>
          )}

          {state === "SAFE_HOLD" && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-sky-950/90 border border-sky-500/70 rounded-lg backdrop-blur text-xs font-semibold text-sky-200">
              <Zap className="w-4 h-4 text-sky-400" />
              <span>Safe Mode: Braking Spin</span>
            </div>
          )}

          {state === "RECOVERY_VERIFIED" && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-cyan-950/90 border border-cyan-400 rounded-lg backdrop-blur text-xs font-semibold text-cyan-200">
              <ShieldCheck className="w-4 h-4 text-cyan-300" />
              <span>Restabilizing After Repair</span>
            </div>
          )}
        </div>

        {/* Optional Pitch/Roll Reticle in Technical Mode */}
        {showHorizon && technicalMode && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="relative w-44 h-44 border border-cyan-500/20 rounded-full flex items-center justify-center">
              <div
                className="w-full h-full relative transition-transform duration-75"
                style={{ transform: `rotate(${-euler.roll}deg)` }}
              >
                <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-cyan-400/40" />
              </div>
              <div className="absolute w-2 h-2 bg-amber-400 rounded-full" />
            </div>
          </div>
        )}

        {/* Bottom Readout Bar: Compact in Simple View, Full in Technical View */}
        {technicalMode ? (
          <div className="absolute bottom-3 left-3 right-3 pointer-events-none grid grid-cols-1 md:grid-cols-3 gap-2">
            <div className="bg-[#0b111a]/90 border border-slate-700 rounded-lg px-3 py-2 backdrop-blur">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                <span>QUATERNION [w, x, y, z]</span>
                <span
                  className={
                    Math.abs(qNorm - 1.0) < 0.005
                      ? "text-emerald-400"
                      : "text-red-400"
                  }
                >
                  ||q|| = {qNorm.toFixed(4)}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1 text-center font-mono text-xs text-slate-200">
                <div>{q.w.toFixed(2)}</div>
                <div>{q.x.toFixed(2)}</div>
                <div>{q.y.toFixed(2)}</div>
                <div>{q.z.toFixed(2)}</div>
              </div>
            </div>

            <div className="bg-[#0b111a]/90 border border-slate-700 rounded-lg px-3 py-2 backdrop-blur">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                <span>ANGULAR VELOCITY</span>
                <span className="text-cyan-400">{omegaMagDeg}°/s</span>
              </div>
              <div className="grid grid-cols-3 gap-1 text-center font-mono text-xs text-slate-200">
                <div>{omega.x.toFixed(3)}</div>
                <div>{omega.y.toFixed(3)}</div>
                <div>{omega.z.toFixed(3)}</div>
              </div>
            </div>

            <div className="bg-[#0b111a]/90 border border-slate-700 rounded-lg px-3 py-2 backdrop-blur">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                <span>TILT (ROLL / PITCH / YAW)</span>
              </div>
              <div className="grid grid-cols-3 gap-1 text-center font-mono text-xs text-slate-200">
                <div>{euler.roll}°</div>
                <div>{euler.pitch}°</div>
                <div>{euler.yaw}°</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="absolute bottom-3 left-3 right-3 pointer-events-none flex flex-wrap items-center justify-between gap-2 bg-[#0b111a]/85 border border-slate-800 rounded-xl px-4 py-2.5 backdrop-blur text-xs">
            <div className="flex items-center gap-4">
              <div>
                <span className="text-slate-400 mr-1.5">Tilt:</span>
                <span className="font-mono font-semibold text-slate-100 tabular-nums">
                  {euler.roll}° / {euler.pitch}° / {euler.yaw}°
                </span>
              </div>
            </div>
            <div>
              <span className="text-slate-400 mr-1.5">Spin Speed:</span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  parseFloat(omegaMagDeg) > 5
                    ? "text-red-400"
                    : "text-emerald-400"
                }`}
              >
                {omegaMagDeg}°/s
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
