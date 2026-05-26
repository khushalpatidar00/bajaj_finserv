import React from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import TicketColumn from './TicketColumn';

const STATUS_LEVELS = {
  open: 0,
  in_progress: 1,
  resolved: 2,
  closed: 3
};

const TicketBoard = ({ tickets = [], onStatusChange, onDelete, onDragReject }) => {
  const columns = [
    { id: 'open', title: 'Open' },
    { id: 'in_progress', title: 'In Progress' },
    { id: 'resolved', title: 'Resolved' },
    { id: 'closed', title: 'Closed' }
  ];

  // Organize tickets by status
  const ticketsByStatus = {
    open: [],
    in_progress: [],
    resolved: [],
    closed: []
  };

  tickets.forEach(ticket => {
    if (ticketsByStatus[ticket.status] !== undefined) {
      ticketsByStatus[ticket.status].push(ticket);
    }
  });

  const handleDragEnd = (result) => {
    const { source, destination, draggableId } = result;

    // Dropped outside a valid column
    if (!destination) return;

    // No actual column change
    if (source.droppableId === destination.droppableId) return;

    const fromStatus = source.droppableId;
    const toStatus = destination.droppableId;

    const fromIndex = STATUS_LEVELS[fromStatus];
    const toIndex = STATUS_LEVELS[toStatus];

    // Enforce status transition rules strictly
    if (Math.abs(toIndex - fromIndex) !== 1) {
      if (onDragReject) {
        onDragReject(`Cannot move directly from '${fromStatus}' to '${toStatus}'. Rules restrict changes to adjacent columns only.`);
      }
      return;
    }

    // Trigger update
    onStatusChange(draggableId, toStatus);
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {columns.map(col => (
          <TicketColumn
            key={col.id}
            columnId={col.id}
            title={col.title}
            tickets={ticketsByStatus[col.id]}
            onStatusChange={onStatusChange}
            onDelete={onDelete}
          />
        ))}
      </div>
    </DragDropContext>
  );
};

export default TicketBoard;
