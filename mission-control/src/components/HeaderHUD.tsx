"use client";

import React, { useEffect, useRef, useState } from "react";
import { telemetryClient } from "@/lib/telemetryClient";
import {
  Wifi,
  WifiOff,
  Server,
  Settings,
  Clock,
  SlidersHorizontal,
  X,
} from "lucide-react";

interface HeaderHUDProps {
  backendStatus:
    | "connected_primary"
    | "connected_fallback"
    | "simulated"
    | "disconnected";
  activeUrl: string;
  rttMs: number;
  packetCount: number;
  utcTime: string;
  technicalMode: boolean;
  onToggleTechnicalMode: () => void;
}

export default function HeaderHUD({
  backendStatus,
  rttMs,
  packetCount,
  utcTime,
  technicalMode,
  onToggleTechnicalMode,
}: HeaderHUDProps) {
  const [showConfig, setShowConfig] = useState<boolean>(false);
  const [customIp, setCustomIp] = useState<string>(
    telemetryClient.getPrimaryUrl()
  );
  const [testResult, setTestResult] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (showConfig && !dialog.open) {
      dialog.showModal();
    } else if (!showConfig && dialog.open) {
      dialog.close();
    }
  }, [showConfig]);

  const handleApplyIp = () => {
    telemetryClient.setBackendUrl(customIp);
    setShowConfig(false);
  };

  const handleTestPing = async () => {
    setTestResult("Checking connection...");
    try {
      const start = performance.now();
      const res = await fetch(`${customIp}/api/health`, {
        signal: AbortSignal.timeout(1500),
      });
      const dur = Math.round(performance.now() - start);
      if (res.ok) {
        setTestResult(`Connected in ${dur} ms (Server online)`);
      } else {
        setTestResult(`Server responded with status ${res.status} (${dur} ms)`);
      }
    } catch {
      setTestResult("Server unreachable — using built-in demo simulator.");
    }
  };

  const statusLabel =
    backendStatus === "connected_primary"
      ? "Live Satellite Server"
      : backendStatus === "connected_fallback"
      ? "Local Server"
      : "Demo Simulator";

  return (
    <>
      <header className="w-full bg-[#111927]/95 backdrop-blur border-b border-slate-800 px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3 z-20 sticky top-0">
        {/* Left: Brand & Plain Subtitle */}
        <div className="flex items-center gap-3">
          <div className="p-1 bg-[#0b111a] rounded-xl border border-cyan-500/30 flex items-center justify-center overflow-hidden h-10 w-10 shrink-0">
            <img
              src="/logo.png"
              alt="RadZero Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base md:text-lg font-bold tracking-tight text-white">
                RadZero
              </h1>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/25">
                Satellite AI Guard
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Stops radiation errors before they reach thrusters
            </p>
          </div>
        </div>

        {/* Right: Simple/Technical Switch, Clock, Server Connection */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Simple vs Technical View Toggle */}
          <button
            type="button"
            onClick={onToggleTechnicalMode}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              technicalMode
                ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-200"
                : "bg-[#0b111a] border-slate-700 text-slate-300 hover:border-slate-500"
            }`}
            title="Switch between easy-to-read view and raw engineering telemetry"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{technicalMode ? "Technical View" : "Simple View"}</span>
          </button>

          {/* Clock (shown subtly) */}
          {technicalMode && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0b111a] border border-slate-800 rounded-lg font-mono text-xs text-slate-300 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-slate-500 text-[10px]">UTC</span>
              <span>{utcTime || "00:00:00.000"}</span>
            </div>
          )}

          {/* Connection Status Button */}
          <button
            type="button"
            onClick={() => setShowConfig(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#0b111a] hover:bg-slate-800/80 border border-slate-700 hover:border-cyan-500/50 rounded-lg text-xs transition-colors"
            title="Configure backend server address"
          >
            {backendStatus === "connected_primary" ? (
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            ) : backendStatus === "connected_fallback" ? (
              <Server className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-cyan-400" />
            )}

            <span className="font-medium text-slate-200">{statusLabel}</span>

            {technicalMode && (
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                · {rttMs}ms · #{packetCount}
              </span>
            )}

            <Settings className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </header>

      {/* Accessible Native Dialog for Server Settings */}
      <dialog
        ref={dialogRef}
        onClose={() => setShowConfig(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setShowConfig(false);
        }}
        className="backdrop:bg-black/70 backdrop:backdrop-blur-sm bg-[#111927] border border-slate-700 rounded-2xl max-w-md w-[calc(100%-2rem)] p-0 text-slate-200 shadow-2xl m-auto"
      >
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-white">
                Server Connection Settings
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowConfig(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Close settings"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Connect to a live RadZero Python/GPU server on your network, or leave
            default to use the built-in interactive demo simulator.
          </p>

          <div className="space-y-1.5 text-xs">
            <label
              htmlFor="backend-url-input"
              className="text-slate-300 font-medium block"
            >
              Backend Server URL
            </label>
            <input
              id="backend-url-input"
              type="url"
              value={customIp}
              onChange={(e) => setCustomIp(e.target.value)}
              placeholder="http://localhost:8000"
              className="w-full bg-[#0b111a] border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-slate-100 placeholder:text-slate-600 outline-none font-mono text-xs"
            />
          </div>

          {testResult && (
            <div className="p-2.5 rounded-lg bg-[#0b111a] border border-slate-800 text-xs text-slate-300">
              {testResult}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleTestPing}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
            >
              Test Connection
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowConfig(false)}
                className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-white text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyIp}
                className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors"
              >
                Save & Connect
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
