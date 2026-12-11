"use client";

import React, { useState, useRef, useEffect } from "react";
import { TelemetryEvent } from "@/types/telemetry";
import {
  Pause,
  Play,
  Trash2,
  Terminal,
  AlertOctagon,
  ShieldCheck,
  AlertTriangle,
  Info,
} from "lucide-react";

interface EventStreamProps {
  events: TelemetryEvent[];
  onClear?: () => void;
  technicalMode?: boolean;
}

export default function EventStream({
  events,
  onClear,
  technicalMode = false,
}: EventStreamProps) {
  const [filterSeverity, setFilterSeverity] = useState<string>("ALL");
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isPaused && scrollEndRef.current) {
      scrollEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [events, isPaused]);

  const filteredEvents = events.filter((evt) => {
    if (filterSeverity !== "ALL" && evt.severity !== filterSeverity) {
      return false;
    }
    return true;
  });

  const getSeverityBadge = (severity: TelemetryEvent["severity"]) => {
    switch (severity) {
      case "critical":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-950 text-red-300 border border-red-800">
            <AlertOctagon className="w-3 h-3" />
            {technicalMode ? "CRIT" : "BLOCKED"}
          </span>
        );
      case "recovery":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-950 text-cyan-300 border border-cyan-800">
            <ShieldCheck className="w-3 h-3" />
            {technicalMode ? "RECOV" : "FIXED"}
          </span>
        );
      case "warning":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-950 text-amber-300 border border-amber-800">
            <AlertTriangle className="w-3 h-3" />
            {technicalMode ? "WARN" : "SAFE MODE"}
          </span>
        );
      case "error":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-900 text-red-200 border border-red-700">
            ERR
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
            <Info className="w-3 h-3" />
            {technicalMode ? "INFO" : "OK"}
          </span>
        );
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#111927] border border-slate-800 rounded-xl overflow-hidden shadow-lg">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between px-4 py-2.5 bg-[#0b111a]/90 border-b border-slate-800 gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-white">
            {technicalMode ? "Real-Time Event Stream" : "What Just Happened"}
          </h3>
          <span className="text-[11px] px-2 py-0.5 bg-slate-800 text-slate-300 rounded-full">
            {events.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center bg-[#0b111a] rounded-lg border border-slate-800 p-0.5">
            {[
              { id: "ALL", label: "All" },
              { id: "critical", label: "Blocked" },
              { id: "recovery", label: "Fixed" },
              { id: "warning", label: "Safe" },
            ].map((sev) => (
              <button
                key={sev.id}
                type="button"
                onClick={() => setFilterSeverity(sev.id)}
                className={`px-2 py-0.5 text-[11px] rounded-md transition-colors ${
                  filterSeverity === sev.id
                    ? "bg-slate-700 text-white font-semibold"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {sev.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused(!isPaused)}
            className={`p-1.5 rounded-lg border transition-colors ${
              isPaused
                ? "bg-amber-950/80 border-amber-500 text-amber-300"
                : "bg-slate-900 border-slate-700 text-slate-400 hover:text-white"
            }`}
            title={isPaused ? "Resume auto-scroll" : "Pause auto-scroll"}
          >
            {isPaused ? (
              <Play className="w-3.5 h-3.5" />
            ) : (
              <Pause className="w-3.5 h-3.5" />
            )}
          </button>

          {onClear && (
            <button
              type="button"
              onClick={onClear}
              className="p-1.5 bg-slate-900 border border-slate-700 text-slate-400 hover:text-red-400 hover:border-red-900 rounded-lg"
              title="Clear log"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Log Content */}
      <div className="flex-1 min-h-[220px] max-h-[340px] overflow-y-auto p-3 space-y-2 text-xs">
        {filteredEvents.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-500 py-8">
            No events yet. Use the test buttons above to simulate a cosmic ray hit!
          </div>
        ) : (
          filteredEvents.map((evt) => (
            <div
              key={evt.id}
              className={`p-2.5 rounded-lg border transition-colors ${
                evt.severity === "critical"
                  ? "bg-red-950/25 border-red-900/50"
                  : evt.severity === "recovery"
                  ? "bg-cyan-950/25 border-cyan-900/50"
                  : evt.severity === "warning"
                  ? "bg-amber-950/20 border-amber-900/40"
                  : "bg-[#0b111a] border-slate-800"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  {getSeverityBadge(evt.severity)}
                  <span className="text-slate-300 font-medium">
                    {evt.faultClassification}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">
                  {new Date(evt.epochMs).toLocaleTimeString()}
                </span>
              </div>

              {technicalMode && (
                <div className="text-[11px] font-mono text-cyan-300/90 mb-1">
                  Layer: {evt.affectedTensorLayer}
                </div>
              )}

              <p className="text-xs text-slate-300 leading-relaxed">
                {evt.message}
              </p>
            </div>
          ))
        )}
        <div ref={scrollEndRef} />
      </div>
    </div>
  );
}
