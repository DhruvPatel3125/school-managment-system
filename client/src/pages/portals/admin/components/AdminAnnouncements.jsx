import React from 'react';
import Announcements from '../../../Announcements';

/**
 * AdminAnnouncements — Broadcasts section of the School Admin portal.
 * Wraps the shared Announcements page (notice board publishing and
 * management) so it is part of the Admin Portal sections.
 */
const AdminAnnouncements = () => {
  return (
    <div className="admin-section-announcements">
      <Announcements />
    </div>
  );
};

export default AdminAnnouncements;
