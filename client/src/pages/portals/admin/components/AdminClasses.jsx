import React from 'react';
import Classes from '../../../Classes';

/**
 * AdminClasses — Classes & Sections section of the School Admin portal.
 * Wraps the shared Classes page (grade levels and section setup)
 * so academic structure management lives inside the Admin Portal.
 */
const AdminClasses = () => {
  return (
    <div className="admin-section-classes">
      <Classes />
    </div>
  );
};

export default AdminClasses;
