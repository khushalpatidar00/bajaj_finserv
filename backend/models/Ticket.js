const mongoose = require('mongoose');
const { calculateAgeMinutes, checkIfSlaBreached } = require('../utils/ticketHelpers');

const TicketSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    customerEmail: {
      type: String,
      required: [true, 'Customer email is required'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    priority: {
      type: String,
      required: [true, 'Priority is required'],
      enum: {
        values: ['low', 'medium', 'high', 'urgent'],
        message: 'Priority must be: low, medium, high, or urgent',
      },
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: ['open', 'in_progress', 'resolved', 'closed'],
        message: 'Status must be: open, in_progress, resolved, or closed',
      },
      default: 'open',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: false,
    toJSON: { virtuals: true, getters: true },
    toObject: { virtuals: true, getters: true },
  }
);

// Virtual field for ageMinutes
TicketSchema.virtual('ageMinutes').get(function () {
  return calculateAgeMinutes(this.createdAt, this.resolvedAt);
});

// Virtual field for slaBreached
TicketSchema.virtual('slaBreached').get(function () {
  const age = calculateAgeMinutes(this.createdAt, this.resolvedAt);
  return checkIfSlaBreached(age, this.priority);
});

module.exports = mongoose.model('Ticket', TicketSchema);
