/**
 * SLA targets in minutes for each priority level.
 */
const SLA_TARGETS = {
  urgent: 60,       // 1 hour
  high: 240,       // 4 hours
  medium: 1440,    // 24 hours
  low: 4320        // 72 hours
};

/**
 * Computes age in minutes.
 * If the ticket is resolved, age is calculated between createdAt and resolvedAt.
 * Otherwise, it's calculated from createdAt to current time.
 * @param {Date} createdAt 
 * @param {Date|null} resolvedAt 
 * @returns {number}
 */
const calculateAgeMinutes = (createdAt, resolvedAt) => {
  const start = new Date(createdAt);
  const end = resolvedAt ? new Date(resolvedAt) : new Date();
  const diffMs = end - start;
  return Math.max(0, Math.floor(diffMs / 60000));
};

/**
 * Checks if SLA is breached based on age and priority.
 * A ticket breaches SLA if its age exceeds the priority target,
 * regardless of whether it's resolved (if resolved after target, it is still breached).
 * @param {number} ageMinutes 
 * @param {string} priority 
 * @returns {boolean}
 */
const checkIfSlaBreached = (ageMinutes, priority) => {
  const target = SLA_TARGETS[priority];
  if (!target) return false;
  return ageMinutes > target;
};

module.exports = {
  SLA_TARGETS,
  calculateAgeMinutes,
  checkIfSlaBreached
};
