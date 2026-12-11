"use client";

import React, { useState, useEffect } from "react";
import HeaderHUD from "@/components/HeaderHUD";
import ThreatOverlays from "@/components/ThreatOverlays";
import AttitudeVisualizer from "@/components/AttitudeVisualizer";
import ActuatorGatingPanel from "@/components/ActuatorGatingPanel";
import OperatorControlPanel from "@/components/OperatorControlPanel";
import EventStream from "@/components/EventStream";
import LatencyKinematicsCharts from "@/components/LatencyKinematicsCharts";
import { telemetryClient } from "@/lib/telemetryClient";
import { initAnalytics } from "@/lib/firebase";
import {
  SpacecraftTelemetry,
  TelemetryEvent,
  LatencyMetric,
  KinematicMetric,
} from "@/types/telemetry";

export default function MissionControlDashboard() {
  const [telemetry, setTelemetry] = useState<SpacecraftTelemetry | null>(null);
  const [events, setEvents] = useState<TelemetryEvent[]>([]);
  const [latencyHistory, setLatencyHistory] = useState<LatencyMetric[]>([]);
  const [kinematicHistory, setKinematicHistory] = useState<KinematicMetric[]>(
    []
  );
  const [pollingMode, setPollingMode] = useState<"POLLING" | "STREAMING">(
    "STREAMING"
  );
  const [technicalMode, setTechnicalMode] = useState<boolean>(false);
  const [utcTime, setUtcTime] = useState<string>("");

  useEffect(() => {
    initAnalytics().catch(() => {});

    const initialEvents: TelemetryEvent[] = [
      {
        id: "EVT-BOOT-001",
        timestamp: new Date().toISOString(),
        epochMs: Date.now() - 4000,
        severity: "info",
        affectedTensorLayer: "All Layers Verified",
        faultClassification: "System Ready",
        message:
          "RadZero guard online. Satellite AI steering is smooth and protected.",
      },
      {
        id: "EVT-ACT-002",
        timestamp: new Date().toISOString(),
        epochMs: Date.now() - 2500,
        severity: "info",
        affectedTensorLayer: "Tier 2 Physics Gate",
        faultClassification: "Safety Gate Armed",
        message:
          "Steering safety gate is checking every turn command before thrusters fire.",
      },
    ];
    setEvents(initialEvents);

    const unsubscribeTelemetry = telemetryClient.subscribe((data) => {
      setTelemetry(data);
      setLatencyHistory([...telemetryClient.getLatencyHistory()]);
      setKinematicHistory([...telemetryClient.getKinematicHistory()]);
    });

    const unsubscribeEvents = telemetryClient.subscribeEvents((newEvent) => {
      setEvents((prev) => [...prev.slice(-99), newEvent]);
    });

    telemetryClient.start();

    const clockInterval = setInterval(() => {
      const now = new Date();
      setUtcTime(now.toISOString().substring(11, 23));
    }, 50);

    return () => {
      unsubscribeTelemetry();
      unsubscribeEvents();
      telemetryClient.stop();
      clearInterval(clockInterval);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0b111a] text-slate-200 flex flex-col">
      <HeaderHUD
        backendStatus={telemetry?.network.backendStatus || "simulated"}
        activeUrl={telemetry?.network.activeUrl || "Demo Simulator"}
        rttMs={telemetry?.network.rttMs || 2.4}
        packetCount={telemetry?.network.packetCount || 0}
        utcTime={utcTime}
        technicalMode={technicalMode}
        onToggleTechnicalMode={() => setTechnicalMode((prev) => !prev)}
      />

      <main className="flex-1 p-4 md:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-5">
        {/* 1. Plain-English Status Banner & 3 Key Metrics */}
        <ThreatOverlays
          state={telemetry?.state || "NOMINAL"}
          tensorHealth={telemetry?.tensorHealthIndex ?? 1.0}
          radiationFlux={telemetry?.radiationFluxKrad ?? 28.4}
          seuStrikes={telemetry?.seuStrikesTotal ?? 0}
          recoveryCycles={telemetry?.recoveryCyclesTotal ?? 0}
          technicalMode={technicalMode}
        />

        {/* 2. 3D Satellite View + Controls & Safety Gate */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 h-[420px] lg:h-[480px]">
            <AttitudeVisualizer
              telemetry={telemetry}
              technicalMode={technicalMode}
            />
          </div>

          <div className="lg:col-span-6 flex flex-col gap-5">
            <OperatorControlPanel
              pollingMode={pollingMode}
              onPollingModeChange={setPollingMode}
              technicalMode={technicalMode}
            />
            <ActuatorGatingPanel
              busState={telemetry?.actuatorBus || null}
              technicalMode={technicalMode}
            />
          </div>
        </div>

        {/* 3. Live Graphs + Plain-English Activity Log */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7">
            <LatencyKinematicsCharts
              latencyHistory={latencyHistory}
              kinematicHistory={kinematicHistory}
              technicalMode={technicalMode}
            />
          </div>

          <div className="lg:col-span-5">
            <EventStream
              events={events}
              onClear={() => setEvents([])}
              technicalMode={technicalMode}
            />
          </div>
        </div>
      </main>

      <footer className="w-full bg-[#111927] border-t border-slate-800 px-4 md:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>RadZero Self-Healing Satellite AI Runtime</span>
        </div>
        <span className="text-slate-500">
          Switch to Technical View in the top bar for raw aerospace metrics
        </span>
      </footer>
    </div>
  );
}
