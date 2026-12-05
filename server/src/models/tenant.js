const mongoose = require('mongoose');

// Define Schema for School Tenant (representing individual schools)
const TenantSchema = new mongoose.Schema({
  schoolName: {
    type: String,
    required: true
  },
  subdomain: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    index: true
  },
  logoUrl: {
    type: String,
    default: ''
  },
  address: {
    type: String,
    default: ''
  },
  contactEmail: {
    type: String,
    default: ''
  },
  contactPhone: {
    type: String,
    default: ''
  },
  website: {
    type: String,
    default: ''
  },
  academicYear: {
    type: String,
    default: '2026-27'
  },
  // Per-tenant module override set by the Super Admin.
  // When undefined/null the tenant simply follows its plan defaults
  // (see getEffectiveFeatures in config/plans.js).
  enabledFeatures: {
    type: [String],
    default: undefined
  },
  primaryColor: {
    type: String,
    default: '#1e3a8a' // Default Tailwind Blue-800
  },
  secondaryColor: {
    type: String,
    default: '#d97706' // Default Tailwind Amber-600
  },
  status: {
    type: String,
    enum: ['active', 'suspended', 'draft'],
    default: 'active'
  },
  plan: {
    type: String,
    enum: ['starter', 'professional', 'enterprise'],
    default: 'starter'
  },
  maxStudents: {
    type: Number,
    default: 200 // Starter limit
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } // Maps to frontend snake_case standard
});

module.exports = mongoose.model('Tenant', TenantSchema);
