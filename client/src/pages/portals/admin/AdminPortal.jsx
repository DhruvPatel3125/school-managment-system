import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import AdminOverview from './components/AdminOverview';
import AdminStudents from './components/AdminStudents';
import AdminStaff from './components/AdminStaff';
import AdminClasses from './components/AdminClasses';
import AdminAnnouncements from './components/AdminAnnouncements';
import AdminAttendance from './components/AdminAttendance';
import AdminSettings from './components/AdminSettings';

const ADMIN_TABS = [
  { id: 'overview',      label: 'Overview Dashboard' },
  { id: 'students',      label: 'Students' },
  { id: 'staff',         label: 'Staff & Teachers' },
  { id: 'classes',       label: 'Classes' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'attendance',    label: 'Attendance Report' },
  { id: 'settings',      label: 'School Settings' }
];

/**
 * AdminPortal — School Admin portal entry point
 * Role-guarded: only admin / school_admin / super_admin can access.
 * Sections are tabbed (same pattern as TeacherPortal) and can be deep-linked
 * with ?tab=<section> or via the /attendance path.
 */
const AdminPortal = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('overview');

  // Sync the active section from the URL (sidebar links use ?tab=, and the
  // /attendance route mounts this portal with the attendance section open)
  useEffect(() => {
    const tabParam = new URLSearchParams(location.search).get('tab');
    if (tabParam && ADMIN_TABS.some(t => t.id === tabParam)) {
      setActiveTab(tabParam);
    } else if (location.pathname === '/attendance') {
      setActiveTab('attendance');
    }
  }, [location.pathname, location.search]);

  if (
    !user ||
    (user.role !== 'admin' && user.role !== 'school_admin' && user.role !== 'super_admin')
  ) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="admin-portal-root w-full h-full space-y-6">
      {/* Tab navigation headers */}
      <div className="border-b border-slate-200 overflow-x-auto">
        <nav className="-mb-px flex space-x-6 text-sm font-semibold whitespace-nowrap">
          {ADMIN_TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 border-b-2 transition-all ${activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Active section */}
      <div>
        {activeTab === 'overview'      && <AdminOverview />}
        {activeTab === 'students'      && <AdminStudents />}
        {activeTab === 'staff'         && <AdminStaff />}
        {activeTab === 'classes'       && <AdminClasses />}
        {activeTab === 'announcements' && <AdminAnnouncements />}
        {activeTab === 'attendance'    && <AdminAttendance />}
        {activeTab === 'settings'      && <AdminSettings />}
      </div>
    </div>
  );
};

export default AdminPortal;
