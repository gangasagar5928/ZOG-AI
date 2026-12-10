"use client";

import React, { useState } from "react";
import { telemetryClient } from "@/lib/telemetryClient";
import {
  Radiation,
  RefreshCw,
  ShieldAlert,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Radio,
  PlayCircle,
} from "lucide-react";

interface OperatorControlPanelProps {
  pollingMode: "POLLING" | "STREAMING";
  onPollingModeChange: (mode: "POLLING" | "STREAMING") => void;
  technicalMode?: boolean;
}

export default function OperatorControlPanel({
  pollingMode,
  onPollingModeChange,
  technicalMode = false,
}: OperatorControlPanelProps) {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error" | "warning";
    message: string;
  } | null>(null);

  const showFeedback = (
    type: "success" | "error" | "warning",
    message: string
  ) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback(null);
    }, 4500);
  };

  const handleInjectSEU = async () => {
    setLoadingAction("SEU");
    try {
      await telemetryClient.injectSEU();
      showFeedback(
        "error",
        "Cosmic ray hit simulated — dangerous AI turn blocked before reaching thrusters!"
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      showFeedback("error", `Simulation failed: ${msg}`);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleTriggerRecovery = async () => {
    setLoadingAction("RECOVERY");
    try {
      await telemetryClient.triggerRecovery();
      showFeedback(
        "success",
        "AI memory repaired in under 1 ms using clean backup — no reboot needed!"
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      showFeedback("error", `Repair failed: ${msg}`);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleEngageSafeHold = async () => {
    setLoadingAction("SAFEHOLD");
    try {
      await telemetryClient.engageSafeHold();
      showFeedback(
        "warning",
        "Emergency Safe Mode on — simple magnetic coils are stabilizing the satellite."
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      showFeedback("error", `Safe mode failed: ${msg}`);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleTogglePolling = () => {
    const nextMode = pollingMode === "STREAMING" ? "POLLING" : "STREAMING";
    telemetryClient.setPollingMode(nextMode);
    onPollingModeChange(nextMode);
    showFeedback(
      "success",
      `Switched to ${nextMode} (${nextMode === "STREAMING" ? "20 Hz" : "4 Hz"}).`
    );
  };

  const handleResetNominal = () => {
    telemetryClient.resetToNominal();
    showFeedback("success", "Satellite returned to normal AI steering.");
  };

  return (
    <div className="w-full bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-col gap-3.5 shadow-lg">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <PlayCircle className="w-4 h-4 text-cyan-400" />
          <div>
            <h3 className="text-sm font-semibold text-white">
              {technicalMode
                ? "Fault Injection & Recovery Console"
                : "Try It Live (Interactive Test)"}
            </h3>
            <p className="text-xs text-slate-400">
              Test how RadZero stops space radiation glitches in real time
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetNominal}
          className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#0b111a] border border-slate-700 hover:border-emerald-500/60 text-emerald-300 flex items-center gap-1.5 transition-colors shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* 3 Primary Plain-English Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {/* 1. Simulate Cosmic Ray Hit */}
        <button
          type="button"
          onClick={handleInjectSEU}
          disabled={loadingAction !== null}
          className="group flex flex-col items-start text-left p-3 rounded-xl border border-red-500/40 bg-red-950/30 hover:bg-red-950/55 active:scale-[0.99] transition-all disabled:opacity-50"
        >
          <div className="flex items-center gap-2 mb-1">
            <Radiation className="w-4 h-4 text-red-400" />
            <span className="text-xs font-bold text-red-200">
              {technicalMode ? "Inject SEU Bit-Flip" : "1. Hit with Cosmic Ray"}
            </span>
          </div>
          <span className="text-[11px] text-red-300/80 leading-snug">
            {technicalMode
              ? "Mutates IEEE-754 weights & trips barrier"
              : "Corrupts 1 AI number to test the safety brake"}
          </span>
        </button>

        {/* 2. Fix AI Memory */}
        <button
          type="button"
          onClick={handleTriggerRecovery}
          disabled={loadingAction !== null}
          className="group flex flex-col items-start text-left p-3 rounded-xl border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-950/55 active:scale-[0.99] transition-all disabled:opacity-50"
        >
          <div className="flex items-center gap-2 mb-1">
            <RefreshCw className="w-4 h-4 text-cyan-300" />
            <span className="text-xs font-bold text-cyan-100">
              {technicalMode ? "DMA Hot-Patch (<1ms)" : "2. Fix AI Memory"}
            </span>
          </div>
          <span className="text-[11px] text-cyan-300/80 leading-snug">
            {technicalMode
              ? "Restores pinned golden shadow mirror"
              : "Copies clean backup in <1 ms (no reboot!)"}
          </span>
        </button>

        {/* 3. Emergency Safe Mode */}
        <button
          type="button"
          onClick={handleEngageSafeHold}
          disabled={loadingAction !== null}
          className="group flex flex-col items-start text-left p-3 rounded-xl border border-amber-500/40 bg-amber-950/30 hover:bg-amber-950/55 active:scale-[0.99] transition-all disabled:opacity-50"
        >
          <div className="flex items-center gap-2 mb-1">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-amber-100">
              {technicalMode ? "Engage B-Dot Safe-Hold" : "3. Safe Parachute"}
            </span>
          </div>
          <span className="text-[11px] text-amber-300/80 leading-snug">
            {technicalMode
              ? "Proportional rate damping (-Kd * omega)"
              : "Pauses AI & uses magnetic spin-braking"}
          </span>
        </button>
      </div>

      {/* Technical View: Polling Mode Switch */}
      {technicalMode && (
        <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
          <span className="text-[11px] text-slate-400 font-mono">
            Transport: {pollingMode} ({pollingMode === "STREAMING" ? "20 Hz" : "4 Hz"})
          </span>
          <button
            type="button"
            onClick={handleTogglePolling}
            className="px-2.5 py-1 rounded-lg border border-slate-700 bg-[#0b111a] hover:border-sky-500/60 text-sky-300 text-xs font-medium flex items-center gap-1.5"
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Switch to {pollingMode === "STREAMING" ? "Polling" : "Streaming"}</span>
          </button>
        </div>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs border ${
            feedback.type === "success"
              ? "bg-emerald-950/60 border-emerald-500/50 text-emerald-200"
              : feedback.type === "warning"
              ? "bg-amber-950/60 border-amber-500/50 text-amber-200"
              : "bg-red-950/60 border-red-500/50 text-red-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  );
}
