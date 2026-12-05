import React from 'react';
import Students from '../../../Students';

/**
 * AdminStudents — Students (SIS) section of the School Admin portal.
 * Wraps the shared Students page so the full student directory
 * (admissions, roster, search) lives inside the Admin Portal tabs
 * without duplicating its logic.
 */
const AdminStudents = () => {
  return (
    <div className="admin-section-students">
      <Students />
    </div>
  );
};

export default AdminStudents;
