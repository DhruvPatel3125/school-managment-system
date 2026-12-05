const PLAN_LIMITS = {
  starter: {
    maxStudents: 200,
    maxTeachers: 5,
    features: ['attendance', 'homework', 'fees']
  },
  professional: {
    maxStudents: 1000,
    maxTeachers: 25,
    features: ['attendance', 'homework', 'fees', 'analytics', 'sms', 'priority_support']
  },
  enterprise: {
    maxStudents: Infinity,
    maxTeachers: Infinity,
    features: [
      'attendance',
      'homework',
      'fees',
      'analytics',
      'sms',
      'priority_support',
      'custom_integrations',
      'dedicated_sla',
      'phone_support'
    ]
  }
};

module.exports = PLAN_LIMITS;

// Catalogue of every module/feature that can be toggled per tenant
// (union of the features referenced by the plans above).
const FEATURE_CATALOG = [
  { key: 'attendance',         label: 'Attendance',         description: 'Daily student attendance marking and registers.' },
  { key: 'homework',           label: 'Homework',           description: 'Assignments and homework management for teachers and students.' },
  { key: 'fees',               label: 'Fees & Payments',    description: 'Fee collection, invoices and online payments.' },
  { key: 'analytics',          label: 'Analytics',          description: 'Advanced dashboards and school performance analytics.' },
  { key: 'sms',                label: 'SMS Notifications',  description: 'SMS alerts to parents for attendance, fees and notices.' },
  { key: 'priority_support',   label: 'Priority Support',   description: 'Priority support queue with faster response times.' },
  { key: 'custom_integrations', label: 'Custom Integrations', description: 'Third-party integrations and API access.' },
  { key: 'dedicated_sla',      label: 'Dedicated SLA',      description: 'Dedicated service-level agreement and account manager.' },
  { key: 'phone_support',      label: 'Phone Support',      description: 'Direct phone support channel.' }
];

/**
 * Effective feature list for a tenant.
 * A tenant-level `enabledFeatures` override (set by the Super Admin) wins;
 * otherwise the tenant's plan defaults apply.
 */
const getEffectiveFeatures = (tenant) => {
  if (tenant && Array.isArray(tenant.enabledFeatures)) {
    return tenant.enabledFeatures;
  }
  return PLAN_LIMITS[tenant?.plan || 'starter']?.features || [];
};

module.exports.FEATURE_CATALOG = FEATURE_CATALOG;
module.exports.getEffectiveFeatures = getEffectiveFeatures;
