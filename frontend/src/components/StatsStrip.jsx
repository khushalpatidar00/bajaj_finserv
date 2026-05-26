import React from 'react';
import { 
  Layers, 
  Clock, 
  Activity, 
  CheckCircle2, 
  AlertTriangle,
  Flame,
  ShieldCheck,
  Info
} from 'lucide-react';

const StatsStrip = ({ stats }) => {
  const { statusCounts = {}, priorityCounts = {}, slaBreachedOpenCount = 0 } = stats || {};

  const totalTickets = Object.values(statusCounts).reduce((a, b) => a + b, 0);

  const statusConfig = [
    { 
      label: 'Open', 
      count: statusCounts.open || 0, 
      color: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
      icon: <Info size={16} /> 
    },
    { 
      label: 'In Progress', 
      count: statusCounts.in_progress || 0, 
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      icon: <Activity size={16} /> 
    },
    { 
      label: 'Resolved', 
      count: statusCounts.resolved || 0, 
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      icon: <CheckCircle2 size={16} /> 
    },
    { 
      label: 'Closed', 
      count: statusCounts.closed || 0, 
      color: 'text-slate-400 bg-slate-500/10 border-slate-500/20',
      icon: <ShieldCheck size={16} /> 
    }
  ];

  const priorityColors = {
    urgent: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    high: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
    low: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  };

  return (
    <div className="space-y-4">
      {/* Top dashboard strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* Total Tickets */}
        <div className="p-4 rounded-2xl glass-card flex items-center gap-4">
          <div className="p-3 text-indigo-400 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
            <Layers size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Tickets</p>
            <h4 className="text-2xl font-bold text-white mt-0.5">{totalTickets}</h4>
          </div>
        </div>

        {/* SLA Breached */}
        <div className={`p-4 rounded-2xl glass-card flex items-center gap-4 border ${
          slaBreachedOpenCount > 0 ? 'border-rose-500/20 bg-rose-950/10' : ''
        }`}>
          <div className={`p-3 rounded-xl border ${
            slaBreachedOpenCount > 0 
              ? 'text-rose-400 bg-rose-500/10 border-rose-500/20 animate-pulse' 
              : 'text-slate-400 bg-slate-500/10 border-slate-500/20'
          }`}>
            <Flame size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Breached</p>
            <h4 className={`text-2xl font-bold mt-0.5 ${
              slaBreachedOpenCount > 0 ? 'text-rose-400' : 'text-white'
            }`}>
              {slaBreachedOpenCount}
            </h4>
          </div>
        </div>

        {/* Statuses summary */}
        {statusConfig.slice(0, 3).map((stat) => (
          <div key={stat.label} className="p-4 rounded-2xl glass-card flex items-center gap-4">
            <div className={`p-3 rounded-xl border ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{stat.label}</p>
              <h4 className="text-2xl font-bold text-white mt-0.5">{stat.count}</h4>
            </div>
          </div>
        ))}
      </div>

      {/* Mini priority status metrics */}
      <div className="flex flex-wrap items-center gap-3 py-2 px-4 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-400">
        <span className="font-semibold text-slate-300">Priority Levels:</span>
        <div className="flex items-center gap-4 flex-wrap">
          {Object.entries(priorityCounts).map(([priority, count]) => (
            <div key={priority} className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider border ${priorityColors[priority] || ''}`}>
                {priority}
              </span>
              <span className="font-bold text-slate-200">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StatsStrip;
