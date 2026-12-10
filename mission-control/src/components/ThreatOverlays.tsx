"use client";

import React from "react";
import { OperationalState } from "@/types/telemetry";
import {
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  Anchor,
  Cpu,
  Zap,
  CheckCircle2,
  Activity,
} from "lucide-react";

interface ThreatOverlaysProps {
  state: OperationalState;
  tensorHealth: number;
  radiationFlux: number;
  seuStrikes: number;
  recoveryCycles: number;
  technicalMode?: boolean;
}

const STATE_INFO: Record<
  OperationalState,
  {
    title: string;
    subtitle: string;
    badge: string;
    containerClass: string;
    badgeClass: string;
    icon: React.ReactNode;
  }
> = {
  NOMINAL: {
    title: "Satellite Healthy & On Track",
    subtitle:
      "AI steering is smooth and safe. Solar panels and antennas are steady.",
    badge: "NORMAL FLIGHT",
    containerClass:
      "bg-emerald-950/35 border-emerald-500/40 text-emerald-100",
    badgeClass:
      "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    icon: <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />,
  },
  INLINE_INVARIANT_BREACH: {
    title: "Cosmic Ray Glitch Blocked!",
    subtitle:
      "Bad AI steering numbers were caught and stopped before firing the thrusters.",
    badge: "THREAT BLOCKED",
    containerClass: "bg-red-950/45 border-red-500/60 text-red-100",
    badgeClass: "bg-red-500/20 text-red-300 border-red-500/40",
    icon: <ShieldAlert className="w-6 h-6 text-red-400 shrink-0" />,
  },
  ACTUATOR_INHIBITED: {
    title: "Thrusters Locked for Safety",
    subtitle:
      "Physics check stopped an unsafe turn command to prevent the satellite from spinning.",
    badge: "SAFETY LOCK ON",
    containerClass: "bg-amber-950/40 border-amber-500/50 text-amber-100",
    badgeClass: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    icon: <ShieldAlert className="w-6 h-6 text-amber-400 shrink-0" />,
  },
  RECOVERY_VERIFIED: {
    title: "AI Memory Repaired in < 1 ms",
    subtitle:
      "Clean backup memory was swapped in live without rebooting. Stabilizing now.",
    badge: "SELF-HEALED",
    containerClass: "bg-cyan-950/40 border-cyan-500/50 text-cyan-100",
    badgeClass: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
    icon: <RefreshCw className="w-6 h-6 text-cyan-400 shrink-0" />,
  },
  SAFE_HOLD: {
    title: "Emergency Safe Mode Active",
    subtitle:
      "AI steering is paused. Simple magnetic coils are gently keeping the satellite steady.",
    badge: "SAFE PARACHUTE",
    containerClass: "bg-sky-950/40 border-sky-500/50 text-sky-100",
    badgeClass: "bg-sky-500/20 text-sky-300 border-sky-500/40",
    icon: <Anchor className="w-6 h-6 text-sky-400 shrink-0" />,
  },
};

export default function ThreatOverlays({
  state,
  tensorHealth,
  radiationFlux,
  seuStrikes,
  recoveryCycles,
  technicalMode = false,
}: ThreatOverlaysProps) {
  const info = STATE_INFO[state] || STATE_INFO.NOMINAL;
  const healthPct = Math.min(100, Math.max(0, tensorHealth * 100));

  return (
    <div className="w-full flex flex-col gap-3">
      {/* 1. Single Clear Hero Status Banner */}
      <div
        className={`w-full rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${info.containerClass}`}
      >
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#0b111a]/70 border border-white/10">
            {info.icon}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold tracking-tight">
                {info.title}
              </h2>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${info.badgeClass}`}
              >
                {info.badge}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300/90 mt-0.5">
              {info.subtitle}
            </p>
          </div>
        </div>

        {technicalMode && (
          <div className="text-[11px] font-mono text-slate-400 bg-[#0b111a]/70 px-3 py-1.5 rounded-lg border border-slate-800 shrink-0">
            FSM State: <span className="text-slate-200 font-semibold">{state}</span>
          </div>
        )}
      </div>

      {/* 2. Clean Summary Cards (3 in Simple View, 4 in Technical View) */}
      <div
        className={`grid gap-3 ${
          technicalMode
            ? "grid-cols-2 lg:grid-cols-4"
            : "grid-cols-1 sm:grid-cols-3"
        }`}
      >
        {/* AI Brain Health */}
        <div className="bg-[#111927] border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <Cpu className="w-4 h-4 text-cyan-400" />
              {technicalMode ? "Tensor Weight Integrity" : "AI Brain Health"}
            </span>
            <span
              className={`text-base font-bold font-mono tabular-nums ${
                tensorHealth > 0.8
                  ? "text-emerald-400"
                  : tensorHealth > 0.5
                  ? "text-amber-400"
                  : "text-red-400"
              }`}
            >
              {healthPct.toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-[#0b111a] h-2 rounded-full overflow-hidden border border-slate-800">
            <div
              className={`h-full transition-all duration-300 ${
                tensorHealth > 0.8
                  ? "bg-emerald-500"
                  : tensorHealth > 0.5
                  ? "bg-amber-500"
                  : "bg-red-500"
              }`}
              style={{ width: `${healthPct}%` }}
            />
          </div>
        </div>

        {/* Cosmic Ray Hits Caught */}
        <div className="bg-[#111927] border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <Zap className="w-4 h-4 text-amber-400" />
              {technicalMode ? "SEU Bit-Flips" : "Radiation Hits"}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Simulated glitches caught
            </p>
          </div>
          <span className="text-2xl font-bold font-mono tabular-nums text-amber-300">
            {seuStrikes}
          </span>
        </div>

        {/* Instant Repairs */}
        <div className="bg-[#111927] border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {technicalMode ? "In-Situ DMA Repairs" : "Instant Auto-Repairs"}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Fixed live with zero reboots
            </p>
          </div>
          <span className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
            {recoveryCycles}
          </span>
        </div>

        {/* Radiation Flux (Technical Mode only) */}
        {technicalMode && (
          <div className="bg-[#111927] border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <Activity className="w-4 h-4 text-red-400" />
                Radiation Flux
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {radiationFlux > 100 ? "Solar storm spike" : "Nominal LEO"}
              </p>
            </div>
            <span
              className={`text-lg font-bold font-mono tabular-nums ${
                radiationFlux > 100 ? "text-red-400" : "text-slate-200"
              }`}
            >
              {radiationFlux.toFixed(1)} krad
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
