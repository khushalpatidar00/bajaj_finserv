const express = require('express');
const router = express.Router();
const Ticket = require('../models/Ticket');
const { SLA_TARGETS } = require('../utils/ticketHelpers');

const STATUS_LEVELS = {
  open: 0,
  in_progress: 1,
  resolved: 2,
  closed: 3
};

/**
 * @route   POST /tickets
 * @desc    Create a new support ticket
 */
router.post('/', async (req, res) => {
  try {
    const { subject, description, customerEmail, priority } = req.body;

    // Direct manual check for missing fields
    if (!subject || !description || !customerEmail || !priority) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields: subject, description, customerEmail, priority'
      });
    }

    const ticket = new Ticket({
      subject,
      description,
      customerEmail,
      priority
    });

    await ticket.save();
    return res.status(201).json({ success: true, data: ticket });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ success: false, error: messages.join(', ') });
    }
    return res.status(500).json({ success: false, error: 'Server Error' });
  }
});

/**
 * @route   GET /tickets
 * @desc    List tickets with status, priority, and slaBreached filtering
 */
router.get('/', async (req, res) => {
  try {
    const { status, priority, breached } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }

    if (priority) {
      query.priority = priority;
    }

    // Handled dynamic MongoDB filtering for SLA breach
    if (breached !== undefined) {
      const now = new Date();
      const conditions = [];

      Object.entries(SLA_TARGETS).forEach(([prio, targetMins]) => {
        const targetMs = targetMins * 60 * 1000;
        
        if (breached === 'true') {
          conditions.push({
            priority: prio,
            $or: [
              {
                resolvedAt: null,
                createdAt: { $lt: new Date(now.getTime() - targetMs) }
              },
              {
                resolvedAt: { $ne: null },
                $expr: {
                  $gt: [
                    { $subtract: ["$resolvedAt", "$createdAt"] },
                    targetMs
                  ]
                }
              }
            ]
          });
        } else if (breached === 'false') {
          conditions.push({
            priority: prio,
            $or: [
              {
                resolvedAt: null,
                createdAt: { $gte: new Date(now.getTime() - targetMs) }
              },
              {
                resolvedAt: { $ne: null },
                $expr: {
                  $lte: [
                    { $subtract: ["$resolvedAt", "$createdAt"] },
                    targetMs
                  ]
                }
              }
            ]
          });
        }
      });

      if (conditions.length > 0) {
        query.$or = conditions;
      }
    }

    const tickets = await Ticket.find(query).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: tickets.length, data: tickets });
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return res.status(500).json({ success: false, error: 'Server Error' });
  }
});

/**
 * @route   GET /tickets/stats
 * @desc    Get aggregate ticket statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const allTickets = await Ticket.find({});
    
    // Initialize stats
    const stats = {
      statusCounts: { open: 0, in_progress: 0, resolved: 0, closed: 0 },
      priorityCounts: { low: 0, medium: 0, high: 0, urgent: 0 },
      slaBreachedOpenCount: 0
    };

    allTickets.forEach(ticket => {
      // 1. Status Counts
      if (stats.statusCounts[ticket.status] !== undefined) {
        stats.statusCounts[ticket.status]++;
      }
      
      // 2. Priority Counts
      if (stats.priorityCounts[ticket.priority] !== undefined) {
        stats.priorityCounts[ticket.priority]++;
      }

      // 3. SLA Breached Open Count
      const isOpenOrInProgress = ticket.status === 'open' || ticket.status === 'in_progress';
      if (isOpenOrInProgress && ticket.slaBreached) {
        stats.slaBreachedOpenCount++;
      }
    });

    return res.status(200).json({ success: true, data: stats });
  } catch (error) {
    console.error('Stats generation failed:', error);
    return res.status(500).json({ success: false, error: 'Server Error' });
  }
});

/**
 * @route   PATCH /tickets/:id
 * @desc    Update ticket status with transition rules enforcement
 */
router.patch('/:id', async (req, res) => {
  try {
    const { status: toStatus } = req.body;
    const { id } = req.params;

    if (!toStatus) {
      return res.status(400).json({ success: false, error: 'Status is required for update' });
    }

    if (STATUS_LEVELS[toStatus] === undefined) {
      return res.status(400).json({ success: false, error: `Invalid status: ${toStatus}` });
    }

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return res.status(404).json({ success: false, error: 'Ticket not found' });
    }

    const fromStatus = ticket.status;

    // Check transition validity
    if (fromStatus !== toStatus) {
      const fromIndex = STATUS_LEVELS[fromStatus];
      const toIndex = STATUS_LEVELS[toStatus];
      
      if (Math.abs(toIndex - fromIndex) !== 1) {
        return res.status(400).json({
          success: false,
          error: `Forbidden transition from '${fromStatus}' to '${toStatus}'. Statuses must be updated one step at a time without skipping.`
        });
      }
    }

    // Set or clear resolvedAt automatically
    if (toStatus === 'resolved') {
      ticket.resolvedAt = new Date();
    } else if (fromStatus === 'resolved' && toStatus !== 'resolved') {
      ticket.resolvedAt = null;
    }

    ticket.status = toStatus;
    await ticket.save();

    return res.status(200).json({ success: true, data: ticket });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ success: false, error: messages.join(', ') });
    }
    return res.status(500).json({ success: false, error: 'Server Error' });
  }
});

/**
 * @route   DELETE /tickets/:id
 * @desc    Delete a ticket
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const ticket = await Ticket.findByIdAndDelete(id);
    if (!ticket) {
      return res.status(404).json({ success: false, error: 'Ticket not found' });
    }
    return res.status(200).json({ success: true, data: {} });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Server Error' });
  }
});

module.exports = router;
