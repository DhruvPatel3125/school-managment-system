import React from 'react';
import Staff from '../../../Staff';

/**
 * AdminStaff — Staff & Teachers section of the School Admin portal.
 * Wraps the shared Staff page (directory, onboarding, departments)
 * so it is available as a first-class Admin Portal section.
 */
const AdminStaff = () => {
  return (
    <div className="admin-section-staff">
      <Staff />
    </div>
  );
};

export default AdminStaff;
