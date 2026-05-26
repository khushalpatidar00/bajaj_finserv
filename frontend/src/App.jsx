import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Layers, 
  RefreshCw, 
  Flame, 
  AlertCircle, 
  CheckCircle,
  HelpCircle,
  HelpCircle as InfoIcon
} from 'lucide-react';
import { api } from './utils/api';
import StatsStrip from './components/StatsStrip';
import FilterBar from './components/FilterBar';
import TicketBoard from './components/TicketBoard';
import CreateTicketModal from './components/CreateTicketModal';

function App() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({
    statusCounts: { open: 0, in_progress: 0, resolved: 0, closed: 0 },
    priorityCounts: { low: 0, medium: 0, high: 0, urgent: 0 },
    slaBreachedOpenCount: 0
  });
  
  const [filters, setFilters] = useState({
    priority: '',
    breached: ''
  });

  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Custom toast notifications for validation errors/feedback
  const [notification, setNotification] = useState(null);

  const triggerNotification = (message, type = 'error') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const ticketsRes = await api.getTickets(filters);
      setTickets(ticketsRes.data || []);
      
      const statsRes = await api.getStats();
      setStats(statsRes.data || {});
    } catch (err) {
      triggerNotification(err.message || 'Error fetching data from server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on filters changes or on mount
  useEffect(() => {
    fetchDashboardData();
  }, [filters]);

  const handleCreateTicket = async (ticketData) => {
    try {
      const res = await api.createTicket(ticketData);
      triggerNotification('Support ticket created successfully!', 'success');
      
      // Update local state instantly
      fetchDashboardData();
    } catch (err) {
      triggerNotification(err.message || 'Failed to create ticket.', 'error');
      throw err;
    }
  };

  const handleStatusChange = async (id, toStatus) => {
    // Optimistically update frontend status to keep it fast
    const originalTickets = [...tickets];
    setTickets(prev => 
      prev.map(t => t._id === id ? { ...t, status: toStatus } : t)
    );

    try {
      await api.updateTicketStatus(id, toStatus);
      
      // Refresh backend statistics and dynamic virtual fields
      const statsRes = await api.getStats();
      setStats(statsRes.data || {});
      
      // Fetch fresh tickets to make sure times and ages are exact
      const ticketsRes = await api.getTickets(filters);
      setTickets(ticketsRes.data || []);
    } catch (err) {
      // Revert optimism on error
      setTickets(originalTickets);
      triggerNotification(err.message || 'Error updating ticket status.', 'error');
    }
  };

  const handleDeleteTicket = async (id) => {
    if (!window.confirm('Are you sure you want to delete this ticket?')) return;

    try {
      await api.deleteTicket(id);
      triggerNotification('Ticket deleted successfully.', 'success');
      fetchDashboardData();
    } catch (err) {
      triggerNotification(err.message || 'Error deleting ticket.', 'error');
    }
  };

  const handleClearFilters = () => {
    setFilters({ priority: '', breached: '' });
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen pb-12 px-4 md:px-8 max-w-7xl mx-auto space-y-6">
      {/* Dynamic Toast System */}
      {notification && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 p-4 rounded-xl shadow-2xl border text-sm font-semibold tracking-wide animate-slideIn ${
          notification.type === 'success'
            ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/20'
            : 'bg-rose-950/90 text-rose-300 border-rose-500/20 breached-card'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle size={18} className="text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle size={18} className="text-rose-400 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header View */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-8 pb-4 border-b border-white/5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="p-2 text-indigo-400 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
              <Layers size={24} />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Desk<span className="text-indigo-400">Flow</span>
            </h1>
          </div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
            Support Ticket Triage Board
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Manual Refresh */}
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="p-3 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 transition-all disabled:opacity-50"
            title="Reload Board"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>

          {/* Create Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-3 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
          >
            <Plus size={16} />
            <span>New Ticket</span>
          </button>
        </div>
      </header>

      {/* Statistics dashboard */}
      <StatsStrip stats={stats} />

      {/* Filter panel */}
      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
      />

      {/* Kanban Board Area */}
      <main className="relative">
        {loading && tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <RefreshCw size={36} className="text-indigo-500 animate-spin" />
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Syncing ticket status...</p>
          </div>
        ) : (
          <TicketBoard
            tickets={tickets}
            onStatusChange={handleStatusChange}
            onDelete={handleDeleteTicket}
            onDragReject={(msg) => triggerNotification(msg, 'error')}
          />
        )}
      </main>

      {/* SLA Legend bar */}
      <footer className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-3">
        <div className="flex items-center gap-2">
          <InfoIcon size={14} className="text-indigo-400" />
          <span>SLA Targets: <strong className="text-slate-400">Urgent (1h)</strong>, <strong className="text-slate-400">High (4h)</strong>, <strong className="text-slate-400">Medium (24h)</strong>, <strong className="text-slate-400">Low (72h)</strong></span>
        </div>
        <div>
          <span>DeskFlow &copy; 2026. Made with MERN stack.</span>
        </div>
      </footer>

      {/* Creation Modal */}
      <CreateTicketModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleCreateTicket}
      />
    </div>
  );
}

export default App;
