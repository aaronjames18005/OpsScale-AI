import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { MetricPoint } from '../types';

const chartColors = {
  grid: '#343a32',
  axis: '#a3a79c',
  surface: '#141714',
  surfaceBorder: '#2b302a',
  text: '#f2f0e7',
  cpu: '#c2d98a',
  memory: '#d6ad72',
  latency: '#91b5a7',
};

export const Monitoring: React.FC = () => {
  const [data] = useState<MetricPoint[]>([]);

  return (
    <div className="p-8 space-y-8 h-full overflow-y-auto">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">System Monitoring</h2>
        <div className="flex space-x-2">
          <span className="px-3 py-1 bg-slate-800 text-slate-400 rounded-full text-sm font-medium flex items-center">
            <span className="w-2 h-2 bg-slate-500 rounded-full mr-2"></span>
            Telemetry not connected
          </span>
        </div>
      </div>
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
        No AWS, Prometheus or OpenTelemetry source is connected. Charts remain empty until observations are collected; this view does not generate sample telemetry.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl">
          <h3 className="text-lg font-semibold text-slate-200 mb-6">Resource Usage (CPU & Memory)</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColors.cpu} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={chartColors.cpu} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorMem" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColors.memory} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={chartColors.memory} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                <XAxis dataKey="time" stroke={chartColors.axis} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={chartColors.axis} fontSize={12} tickLine={false} axisLine={false} unit="%" />
                <Tooltip 
                  contentStyle={{ backgroundColor: chartColors.surface, border: `1px solid ${chartColors.surfaceBorder}`, borderRadius: '8px', color: chartColors.text }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Area type="monotone" dataKey="cpu" stroke={chartColors.cpu} strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" name="CPU Usage" />
                <Area type="monotone" dataKey="memory" stroke={chartColors.memory} strokeWidth={2} fillOpacity={1} fill="url(#colorMem)" name="Memory Usage" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl">
          <h3 className="text-lg font-semibold text-slate-200 mb-6">Request Latency</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorLat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColors.latency} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={chartColors.latency} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                <XAxis dataKey="time" stroke={chartColors.axis} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={chartColors.axis} fontSize={12} tickLine={false} axisLine={false} unit="ms" />
                <Tooltip 
                  contentStyle={{ backgroundColor: chartColors.surface, border: `1px solid ${chartColors.surfaceBorder}`, borderRadius: '8px', color: chartColors.text }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Area type="monotone" dataKey="latency" stroke={chartColors.latency} strokeWidth={2} fillOpacity={1} fill="url(#colorLat)" name="Latency (ms)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h3 className="text-lg font-semibold text-slate-200 mb-4">Auto-Scaling Events</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-900 text-slate-200 uppercase font-semibold">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">Time</th>
                <th className="px-4 py-3">Event Type</th>
                <th className="px-4 py-3">Resource</th>
                <th className="px-4 py-3">Trigger</th>
                <th className="px-4 py-3 rounded-tr-lg">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              <tr><td className="px-4 py-8 text-center" colSpan={5}>No scaling events recorded.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
