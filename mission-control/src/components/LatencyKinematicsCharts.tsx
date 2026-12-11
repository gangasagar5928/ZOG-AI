"use client";

import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Area,
  AreaChart,
} from "recharts";
import { LatencyMetric, KinematicMetric } from "@/types/telemetry";
import { Activity, Clock } from "lucide-react";

interface LatencyKinematicsChartsProps {
  latencyHistory: LatencyMetric[];
  kinematicHistory: KinematicMetric[];
  technicalMode?: boolean;
}

export default function LatencyKinematicsCharts({
  latencyHistory,
  kinematicHistory,
  technicalMode = false,
}: LatencyKinematicsChartsProps) {
  const latestLatency = latencyHistory[latencyHistory.length - 1] || {
    p50: 3.8,
    p95: 8.2,
    rawLatencyMs: 4.1,
  };

  const latestKinematic = kinematicHistory[kinematicHistory.length - 1] || {
    ax: 0,
    ay: 0,
    az: 0.98,
    alphaTotal: 0.02,
    angularRateMag: 0.45,
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
      {/* 1. Repair Speed Chart */}
      <div className="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-col shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <div>
              <h3 className="text-sm font-semibold text-white">
                {technicalMode
                  ? "Recovery Latency (P50 / P95)"
                  : "Repair Speed (Goal: < 25 ms)"}
              </h3>
              <p className="text-xs text-slate-400">
                {technicalMode
                  ? "DMA hot-patch cycle & transit latency"
                  : "How fast RadZero repairs AI memory without rebooting"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
            <span className="px-2.5 py-1 rounded-lg bg-[#0b111a] border border-slate-800 text-cyan-300 font-semibold">
              {technicalMode ? `P50: ${latestLatency.p50} ms` : `${latestLatency.p50} ms`}
            </span>
            {technicalMode && (
              <span className="px-2.5 py-1 rounded-lg bg-[#0b111a] border border-slate-800 text-amber-300 font-semibold">
                P95: {latestLatency.p95} ms
              </span>
            )}
          </div>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={latencyHistory}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="p50Gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="p95Gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="timestamp"
                stroke="#64748b"
                tick={{ fontSize: 10 }}
                interval="preserveStartEnd"
              />
              <YAxis
                stroke="#64748b"
                tick={{ fontSize: 10 }}
                domain={[0, "auto"]}
                unit="ms"
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as LatencyMetric;
                    return (
                      <div className="bg-[#0b111a]/95 border border-slate-700 p-2.5 rounded-lg shadow-xl text-xs">
                        <div className="text-slate-400 mb-1 font-mono text-[10px]">
                          {data.timestamp}
                        </div>
                        <div className="text-cyan-300 font-medium">
                          {technicalMode ? "P50 (Median)" : "Typical Repair"}:{" "}
                          {data.p50} ms
                        </div>
                        {technicalMode && (
                          <div className="text-amber-300 font-medium">
                            P95 (Peak): {data.p95} ms
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <ReferenceLine y={25} stroke="#EF4444" strokeDasharray="4 4" />
              {technicalMode && (
                <Area
                  type="monotone"
                  dataKey="p95"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#p95Gradient)"
                />
              )}
              <Area
                type="monotone"
                dataKey="p50"
                stroke="#06B6D4"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#p50Gradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Satellite Stability / Spin Speed Chart */}
      <div className="bg-[#111927] border border-slate-800 rounded-xl p-4 flex flex-col shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <div>
              <h3 className="text-sm font-semibold text-white">
                {technicalMode
                  ? "Kinematic Acceleration & Angular Rate"
                  : "Satellite Stability (Spin Speed)"}
              </h3>
              <p className="text-xs text-slate-400">
                {technicalMode
                  ? "Axis accelerations [ax, ay, az] & alpha_total"
                  : "Lower & flatter means the satellite is calm and steady"}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#0b111a] border border-slate-800 text-emerald-300 font-mono text-xs font-semibold tabular-nums">
            {technicalMode
              ? `|α|: ${latestKinematic.alphaTotal} rad/s²`
              : `${latestKinematic.angularRateMag}°/s`}
          </span>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={kinematicHistory}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="timestamp"
                stroke="#64748b"
                tick={{ fontSize: 10 }}
                interval="preserveStartEnd"
              />
              <YAxis
                stroke="#64748b"
                tick={{ fontSize: 10 }}
                unit={technicalMode ? "m/s²" : "°/s"}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as KinematicMetric;
                    return (
                      <div className="bg-[#0b111a]/95 border border-slate-700 p-2.5 rounded-lg shadow-xl text-xs">
                        <div className="text-slate-400 mb-1 font-mono text-[10px]">
                          {data.timestamp}
                        </div>
                        {technicalMode ? (
                          <>
                            <div className="text-cyan-300">ax: {data.ax} m/s²</div>
                            <div className="text-sky-300">ay: {data.ay} m/s²</div>
                            <div className="text-purple-300">az: {data.az} m/s²</div>
                            <div className="text-amber-300 mt-1">
                              Total α: {data.alphaTotal} rad/s²
                            </div>
                          </>
                        ) : (
                          <div className="text-emerald-300 font-medium">
                            Spin Speed: {data.angularRateMag}°/s
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              {technicalMode ? (
                <>
                  <Line
                    type="monotone"
                    dataKey="ax"
                    stroke="#06B6D4"
                    strokeWidth={1.8}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="ay"
                    stroke="#38BDF8"
                    strokeWidth={1.8}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="az"
                    stroke="#A855F7"
                    strokeWidth={1.8}
                    dot={false}
                  />
                </>
              ) : (
                <Line
                  type="monotone"
                  dataKey="angularRateMag"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={false}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
