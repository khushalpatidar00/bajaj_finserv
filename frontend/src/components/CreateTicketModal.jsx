import React, { useState } from 'react';
import { X, ClipboardList, Mail, AlignLeft, AlertCircle } from 'lucide-react';

const CreateTicketModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    customerEmail: '',
    priority: 'medium',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const tempErrors = {};
    if (!formData.subject.trim()) tempErrors.subject = 'Subject is required';
    if (!formData.description.trim()) tempErrors.description = 'Description is required';
    
    if (!formData.customerEmail.trim()) {
      tempErrors.customerEmail = 'Customer email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.customerEmail)) {
      tempErrors.customerEmail = 'Please enter a valid email address';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSuccess(formData);
      setFormData({
        subject: '',
        description: '',
        customerEmail: '',
        priority: 'medium',
      });
      onClose();
    } catch (err) {
      setErrors({ global: err.message || 'Failed to create ticket' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl glass border border-white/10 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2 text-indigo-400 rounded-lg bg-indigo-500/10">
              <ClipboardList size={20} />
            </div>
            <h3 className="text-xl font-bold text-white">Create Support Ticket</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errors.global && (
            <div className="flex items-center gap-2 p-4 text-sm text-rose-200 rounded-lg bg-rose-500/10 border border-rose-500/20">
              <AlertCircle size={16} className="text-rose-400 shrink-0" />
              <span>{errors.global}</span>
            </div>
          )}

          <div>
            <label className="block mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Customer Email
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="text"
                name="customerEmail"
                value={formData.customerEmail}
                onChange={handleChange}
                placeholder="customer@domain.com"
                className={`w-full py-3 pl-11 pr-4 text-slate-200 bg-slate-950/40 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                  errors.customerEmail
                    ? 'border-rose-500/50 focus:ring-rose-500/20'
                    : 'border-white/5 focus:border-indigo-500/50 focus:ring-indigo-500/10'
                }`}
              />
            </div>
            {errors.customerEmail && (
              <span className="block mt-1 text-xs text-rose-400 font-medium">{errors.customerEmail}</span>
            )}
          </div>

          <div>
            <label className="block mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Subject
            </label>
            <div className="relative">
              <ClipboardList size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="e.g., Cannot load account details"
                className={`w-full py-3 pl-11 pr-4 text-slate-200 bg-slate-950/40 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                  errors.subject
                    ? 'border-rose-500/50 focus:ring-rose-500/20'
                    : 'border-white/5 focus:border-indigo-500/50 focus:ring-indigo-500/10'
                }`}
              />
            </div>
            {errors.subject && (
              <span className="block mt-1 text-xs text-rose-400 font-medium">{errors.subject}</span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Priority
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full p-3 text-slate-200 bg-slate-950/40 border border-white/5 rounded-xl focus:outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/10 transition-all cursor-pointer"
              >
                <option value="low">Low (72 hours)</option>
                <option value="medium">Medium (24 hours)</option>
                <option value="high">High (4 hours)</option>
                <option value="urgent">Urgent (1 hour)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Description
            </label>
            <div className="relative">
              <AlignLeft size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                placeholder="Brief details explaining the issue..."
                className={`w-full py-3 pl-11 pr-4 text-slate-200 bg-slate-950/40 border rounded-xl focus:outline-none focus:ring-2 transition-all resize-none ${
                  errors.description
                    ? 'border-rose-500/50 focus:ring-rose-500/20'
                    : 'border-white/5 focus:border-indigo-500/50 focus:ring-indigo-500/10'
                }`}
              />
            </div>
            {errors.description && (
              <span className="block mt-1 text-xs text-rose-400 font-medium">{errors.description}</span>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/5 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2"
            >
              {isSubmitting ? 'Creating...' : 'Create Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTicketModal;
