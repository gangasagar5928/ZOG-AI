"use client";

import React from "react";
import { ActuatorBusState } from "@/types/telemetry";
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
  Flame,
  Disc,
  Compass,
} from "lucide-react";

interface ActuatorGatingPanelProps {
  busState: ActuatorBusState | null;
  technicalMode?: boolean;
}

export default function ActuatorGatingPanel({
  busState,
  technicalMode = false,
}: ActuatorGatingPanelProps) {
  const isPermitted = busState?.gatingPermitted ?? true;
  const latchReason =
    busState?.latchReason ||
    "All AI steering commands obey satellite physics limits.";

  const rw = busState?.reactionWheels || {
    xRpm: 1200,
    yRpm: -850,
    zRpm: 420,
    saturationPct: 20,
    inhibited: false,
  };

  const rcs = busState?.rcsThrusters || {
    enabled: true,
    firingRateHz: 4.2,
    thrustOutputN: 12.5,
  };

  const mag = busState?.magnetorquers || {
    bDotActive: false,
    dipoleCurrentA: 0.05,
  };

  const gimbal = busState?.gimbalServos || {
    pitchDeg: 0,
    yawDeg: 0,
    locked: false,
  };

  return (
    <div className="w-full bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-col gap-3.5 shadow-lg">
      {/* Header with Plain-English Gate Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`p-2 rounded-lg border ${
              isPermitted
                ? "bg-emerald-950/60 text-emerald-400 border-emerald-500/40"
                : "bg-amber-950/70 text-amber-400 border-amber-500/50"
            }`}
          >
            {isPermitted ? (
              <ShieldCheck className="w-4 h-4" />
            ) : (
              <ShieldAlert className="w-4 h-4" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              {technicalMode ? "Actuator Gating Barrier" : "Steering Safety Gate"}
            </h3>
            <p className="text-xs text-slate-400">
              {technicalMode
                ? "Pre-dispatch physics interlock"
                : "Checks every turn before motors fire"}
            </p>
          </div>
        </div>

        <div
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${
            isPermitted
              ? "bg-emerald-950/70 border-emerald-500/50 text-emerald-300"
              : "bg-amber-950/80 border-amber-500/60 text-amber-300"
          }`}
        >
          {isPermitted ? (
            <>
              <Unlock className="w-3.5 h-3.5" />
              <span>{technicalMode ? "PERMITTED" : "Safe to Steer"}</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" />
              <span>{technicalMode ? "INHIBITED" : "Motors Locked"}</span>
            </>
          )}
        </div>
      </div>

      {/* Plain explanation banner */}
      <div
        className={`px-3 py-2 rounded-lg border text-xs ${
          isPermitted
            ? "bg-[#0b111a] border-slate-800 text-slate-300"
            : "bg-amber-950/35 border-amber-500/40 text-amber-200"
        }`}
      >
        <span className="font-semibold text-slate-400 mr-1.5">
          {isPermitted ? "Gate Status:" : "Blocked Reason:"}
        </span>
        <span>
          {isPermitted
            ? technicalMode
              ? latchReason
              : "Steering commands are safe and within speed limits."
            : latchReason}
        </span>
      </div>

      {/* Clean 3-Card Hardware Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {/* 1. Reaction Wheels */}
        <div className="bg-[#0b111a] border border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Disc className="w-3.5 h-3.5 text-cyan-400" />
              {technicalMode ? "Reaction Wheels" : "Spin Flywheels"}
            </span>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                rw.inhibited
                  ? "bg-red-950 text-red-300 border border-red-800"
                  : "bg-emerald-950 text-emerald-300 border border-emerald-800"
              }`}
            >
              {rw.inhibited ? "Locked" : "Active"}
            </span>
          </div>

          {technicalMode ? (
            <div className="space-y-0.5 text-[11px] font-mono text-slate-300 tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-500">X / Y / Z:</span>
                <span>
                  {rw.xRpm} / {rw.yRpm} / {rw.zRpm} RPM
                </span>
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-slate-400">
              Internal wheels steer without fuel
            </p>
          )}

          <div>
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>Wheel Load</span>
              <span
                className={`font-mono font-semibold ${
                  rw.saturationPct > 80 ? "text-red-400" : "text-slate-200"
                }`}
              >
                {rw.saturationPct}%
              </span>
            </div>
            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${
                  rw.saturationPct > 80
                    ? "bg-red-500"
                    : rw.saturationPct > 60
                    ? "bg-amber-500"
                    : "bg-cyan-500"
                }`}
                style={{ width: `${Math.min(100, rw.saturationPct)}%` }}
              />
            </div>
          </div>
        </div>

        {/* 2. Thrusters */}
        <div className="bg-[#0b111a] border border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              Thrusters
            </span>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                !rcs.enabled
                  ? "bg-red-950 text-red-300 border border-red-800"
                  : "bg-emerald-950 text-emerald-300 border border-emerald-800"
              }`}
            >
              {!rcs.enabled ? "Locked Off" : "Ready"}
            </span>
          </div>

          {technicalMode ? (
            <div className="space-y-0.5 text-[11px] font-mono text-slate-300 tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-500">Rate / Thrust:</span>
                <span>
                  {rcs.firingRateHz.toFixed(1)} Hz · {rcs.thrustOutputN.toFixed(1)} N
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Gimbal:</span>
                <span>
                  {gimbal.yawDeg.toFixed(1)}° / {gimbal.pitchDeg.toFixed(1)}°
                </span>
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-slate-400">
              {rcs.enabled
                ? "Normal micro-steering active"
                : "Blocked immediately to protect fuel & spin"}
            </p>
          )}
        </div>

        {/* 3. Magnetic Coils */}
        <div className="bg-[#0b111a] border border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Compass className="w-3.5 h-3.5 text-sky-400" />
              {technicalMode ? "Magnetorquers" : "Magnetic Coils"}
            </span>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                mag.bDotActive
                  ? "bg-cyan-950 text-cyan-300 border border-cyan-700"
                  : "bg-slate-800 text-slate-300 border border-slate-700"
              }`}
            >
              {mag.bDotActive ? "Braking Spin" : "Standby"}
            </span>
          </div>

          {technicalMode ? (
            <div className="space-y-0.5 text-[11px] font-mono text-slate-300 tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-500">Dipole Current:</span>
                <span className="text-cyan-300">
                  {mag.dipoleCurrentA.toFixed(2)} A
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">B-Dot Loop:</span>
                <span>{mag.bDotActive ? "ENGAGED" : "PASSIVE"}</span>
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-slate-400">
              {mag.bDotActive
                ? "Pushing against Earth's magnetic field to steady satellite"
                : "Backup stabilizer ready if needed"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
