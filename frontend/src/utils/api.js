// Dynamically resolve API URL depending on build context
const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:5000';
  }

  // Production Render/Railway URL (Replace with actual deployed URL when configured)
  return 'https://deskflow-backend-56be.onrender.com';
};

const BASE_URL = getApiBaseUrl();

export const api = {
  getTickets: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.breached !== undefined && filters.breached !== null && filters.breached !== '') {
      params.append('breached', filters.breached);
    }

    const queryStr = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`${BASE_URL}/tickets${queryStr}`);
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to fetch tickets');
    }
    return res.json();
  },

  createTicket: async (ticketData) => {
    const res = await fetch(`${BASE_URL}/tickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(ticketData),
    });
    
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to create ticket');
    }
    return res.json();
  },

  updateTicketStatus: async (id, status) => {
    const res = await fetch(`${BASE_URL}/tickets/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update ticket status');
    }
    return res.json();
  },

  deleteTicket: async (id) => {
    const res = await fetch(`${BASE_URL}/tickets/${id}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to delete ticket');
    }
    return res.json();
  },

  getStats: async () => {
    const res = await fetch(`${BASE_URL}/tickets/stats`);
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to fetch statistics');
    }
    return res.json();
  },
};
