import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { 
  Clock, 
  Flame, 
  Trash2, 
  ChevronRight, 
  ChevronLeft,
  Mail,
  AlertCircle
} from 'lucide-react';

const STATUS_LEVELS = {
  open: 0,
  in_progress: 1,
  resolved: 2,
  closed: 3
};

const formatAge = (ageMinutes) => {
  if (ageMinutes === undefined || ageMinutes === null) return '0m';
  if (ageMinutes < 60) return `${ageMinutes}m`;
  
  const hours = Math.floor(ageMinutes / 60);
  const mins = ageMinutes % 60;
  
  if (hours < 24) {
    return `${hours}h ${mins}m`;
  }
  
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return `${days}d ${remHours}h`;
};

const TicketCard = ({ ticket, index, onStatusChange, onDelete }) => {
  const { _id, subject, description, customerEmail, priority, status, ageMinutes, slaBreached } = ticket;

  const priorityConfig = {
    urgent: { text: 'Urgent', style: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
    high: { text: 'High', style: 'text-orange-400 bg-orange-500/10 border-orange-500/20' },
    medium: { text: 'Medium', style: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' },
    low: { text: 'Low', style: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  };

  const currentLevel = STATUS_LEVELS[status];

  // Calculate valid forward/backward targets
  const backwardTarget = Object.keys(STATUS_LEVELS).find(
    (key) => STATUS_LEVELS[key] === currentLevel - 1
  );
  const forwardTarget = Object.keys(STATUS_LEVELS).find(
    (key) => STATUS_LEVELS[key] === currentLevel + 1
  );

  return (
    <Draggable draggableId={_id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          style={{
            ...provided.draggableProps.style,
            opacity: snapshot.isDragging ? 0.9 : 1,
          }}
          className={`p-4 rounded-xl glass-card flex flex-col justify-between border relative group ${
            slaBreached ? 'breached-card' : 'border-white/5 bg-slate-900/40'
          }`}
        >
          {/* Top Badge Strip */}
          <div className="flex items-center justify-between mb-3 gap-2">
            <span className={`px-2.5 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded border ${priorityConfig[priority]?.style || ''}`}>
              {priorityConfig[priority]?.text || priority}
            </span>

            <div className="flex items-center gap-2">
              {slaBreached && (
                <span className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded animate-pulse">
                  <Flame size={10} className="fill-rose-400/20" />
                  SLA Breached
                </span>
              )}
              <span className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
                <Clock size={11} />
                {formatAge(ageMinutes)}
              </span>
            </div>
          </div>

          {/* Subject & Description */}
          <div className="space-y-1 mb-3">
            <h4 className="font-bold text-slate-100 group-hover:text-white transition-colors leading-snug line-clamp-1">
              {subject}
            </h4>
            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
              {description}
            </p>
          </div>

          {/* Email Info & Delete */}
          <div className="flex items-center justify-between py-2 border-t border-b border-white/5 my-2 text-[11px] text-slate-400">
            <span className="flex items-center gap-1 hover:text-indigo-300 transition-colors cursor-pointer truncate max-w-[80%]">
              <Mail size={12} className="shrink-0 text-slate-500" />
              <span className="truncate">{customerEmail}</span>
            </span>
            <button
              onClick={() => onDelete(_id)}
              className="p-1 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-all opacity-0 group-hover:opacity-100 shrink-0"
              title="Delete Ticket"
            >
              <Trash2 size={12} />
            </button>
          </div>

          {/* Transition Action Buttons */}
          <div className="flex items-center justify-between pt-1">
            {/* Backward Action */}
            {backwardTarget ? (
              <button
                onClick={() => onStatusChange(_id, backwardTarget)}
                className="flex items-center gap-0.5 px-2 py-1 text-[10px] font-bold text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-white/5 rounded-lg transition-all"
                title={`Move back to ${backwardTarget.replace('_', ' ')}`}
              >
                <ChevronLeft size={10} />
                <span>Back</span>
              </button>
            ) : (
              <div /> // spacing placeholder
            )}

            {/* Forward Action */}
            {forwardTarget ? (
              <button
                onClick={() => onStatusChange(_id, forwardTarget)}
                className="flex items-center gap-0.5 px-2 py-1 text-[10px] font-bold text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 border border-indigo-500/20 rounded-lg transition-all ml-auto"
                title={`Move forward to ${forwardTarget.replace('_', ' ')}`}
              >
                <span>Advance</span>
                <ChevronRight size={10} />
              </button>
            ) : (
              <div /> // spacing placeholder
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default TicketCard;
