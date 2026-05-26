import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import TicketCard from './TicketCard';

const TicketColumn = ({ columnId, title, tickets = [], onStatusChange, onDelete }) => {
  const columnStyles = {
    open: {
      border: 'border-sky-500/20 bg-sky-500/5',
      badge: 'bg-sky-500/10 text-sky-400 border border-sky-500/20',
      glow: 'bg-sky-500/20'
    },
    in_progress: {
      border: 'border-amber-500/20 bg-amber-500/5',
      badge: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
      glow: 'bg-amber-500/20'
    },
    resolved: {
      border: 'border-emerald-500/20 bg-emerald-500/5',
      badge: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
      glow: 'bg-emerald-500/20'
    },
    closed: {
      border: 'border-slate-500/20 bg-slate-500/5',
      badge: 'bg-slate-500/10 text-slate-400 border border-slate-500/20',
      glow: 'bg-slate-500/20'
    }
  };

  const style = columnStyles[columnId] || columnStyles.open;

  return (
    <div className={`rounded-2xl border ${style.border} flex flex-col h-[calc(100vh-320px)] min-h-[450px] shadow-sm relative overflow-hidden`}>
      {/* Decorative Glow */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] ${style.glow}`} />

      {/* Column Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/5 bg-slate-950/20">
        <h3 className="font-bold text-slate-200 text-sm capitalize">{title}</h3>
        <span className={`px-2 py-0.5 text-xs font-bold rounded-lg ${style.badge}`}>
          {tickets.length}
        </span>
      </div>

      {/* Tickets Container (Droppable) */}
      <Droppable droppableId={columnId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 p-3 space-y-3 overflow-y-auto transition-all ${
              snapshot.isDraggingOver ? 'bg-slate-950/40 scale-[0.99] border-dashed border-white/10 rounded-b-2xl' : ''
            }`}
          >
            {tickets.length > 0 ? (
              tickets.map((ticket, idx) => (
                <TicketCard
                  key={ticket._id}
                  ticket={ticket}
                  index={idx}
                  onStatusChange={onStatusChange}
                  onDelete={onDelete}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-4">
                <p className="text-xs text-slate-500 font-medium">No tickets in this state</p>
              </div>
            )}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default TicketColumn;
