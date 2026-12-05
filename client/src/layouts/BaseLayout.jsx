import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useTenantTheme } from '../context/TenantThemeContext';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  Users2,
  CreditCard,
  Settings,
  CalendarCheck,
  LogOut,
  User,
  Calendar,
  BookOpen,
  Award,
  Clock,
  Bell,
  MessageSquare,
  FileText,
  HelpCircle,
  Menu,
  X
} from 'lucide-react';
import logo from '../assets/logo.svg';
import NotificationBell from '../components/NotificationBell';

const BaseLayout = () => {
  const { tenant } = useTenantTheme();
  const { logout, user } = useAuth();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getActiveTab = () => {
    const path = location.pathname;
    // Admin portal sections are deep-linked from the root with ?tab=
    if (path === '/') {
      const tabParam = new URLSearchParams(location.search).get('tab');
      if (tabParam === 'settings') return 'admin-settings';
      if (tabParam === 'attendance') return 'admin-attendance';
    }
    if (path.startsWith('/students')) return 'students';
    if (path.startsWith('/classes')) return 'classes';
    if (path.startsWith('/staff')) return 'staff';
    if (path.startsWith('/myprofile')) return 'myprofile';
    if (path.startsWith('/attendance')) return 'attendance';
    if (path.startsWith('/homework')) return 'homework';
    if (path.startsWith('/fees')) return 'fees';
    if (path.startsWith('/exams')) return 'exams';
    if (path.startsWith('/timetable')) return 'timetable';
    if (path.startsWith('/announcements')) return 'announcements';
    if (path.startsWith('/messages')) return 'messages';
    if (path.startsWith('/documents')) return 'documents';
    if (path.startsWith('/subscription')) return 'subscription';
    return 'overview';
  };
  const activeTab = getActiveTab();

  const classSection = user?.role === 'student'
    ? (localStorage.getItem('studentClassSection') || 'Class 3 - Section A')
    : (user?.role === 'teacher' ? 'Class Teacher' : 'School Admin');

  let navLinks = [];
  if (user?.role === 'student') {
    navLinks = [
      { to: '/',            tab: 'overview',      icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/myprofile',   tab: 'myprofile',     icon: User,            label: 'My Profile' },
      { to: '/attendance',  tab: 'attendance',    icon: Calendar,        label: 'Attendance' },
      { to: '/homework',    tab: 'homework',      icon: BookOpen,        label: 'Homework' },
      { to: '/fees',        tab: 'fees',          icon: CreditCard,      label: 'Fees & Payments' },
      { to: '/exams',       tab: 'exams',         icon: Award,           label: 'Exams' },
      { to: '/timetable',   tab: 'timetable',     icon: Clock,           label: 'Time Table' },
      { to: '/announcements', tab: 'announcements', icon: Bell,          label: 'Announcements' },
      { to: '/messages',    tab: 'messages',      icon: MessageSquare,   label: 'Messages' },
      { to: '/documents',   tab: 'documents',     icon: FileText,        label: 'Documents' },
    ];
  } else if (user?.role === 'teacher') {
    navLinks = [
      { to: '/',            tab: 'overview',      icon: LayoutDashboard, label: 'Overview Dashboard' },
      { to: '/classes',     tab: 'classes',       icon: GraduationCap,   label: 'Classes & Sections' },
      { to: '/students',    tab: 'students',      icon: Users,           label: 'Students (SIS)' },
      { to: '/announcements', tab: 'announcements', icon: Bell,          label: 'Announcements' },
    ];
  } else {
    navLinks = [
      { to: '/',            tab: 'overview',      icon: LayoutDashboard, label: 'Overview Dashboard' },
      { to: '/announcements', tab: 'announcements', icon: Bell,          label: 'Announcements' },
      { to: '/classes',     tab: 'classes',       icon: GraduationCap,   label: 'Classes & Sections' },
      { to: '/students',    tab: 'students',      icon: Users,           label: 'Students (SIS)' },
      { to: '/staff',       tab: 'staff',         icon: Users2,          label: 'Staff Directory' },
      { to: '/subscription',tab: 'subscription',  icon: CreditCard,      label: 'Subscription & Billing' },
      { divider: true },
      { title: 'Tenant Settings' },
      { to: '/?tab=attendance', tab: 'admin-attendance', icon: CalendarCheck, label: 'Attendance Report' },
      { to: '/?tab=settings',   tab: 'admin-settings',   icon: Settings,      label: 'School Settings' },
    ];
  }

  const primaryBrandColor = tenant?.primaryColor || '#0D1B2A';

  return (
    <div className="min-h-screen flex bg-app text-slate-800 font-sans antialiased overflow-x-hidden">
      {/* -- Mobile Sticky Top Bar -- */}
      <div className="md:hidden w-full bg-white border-b border-slate-200 h-14 flex items-center justify-between px-4 fixed top-0 left-0 z-40">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors"
            aria-label="Toggle menu"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          {tenant?.logoUrl ? (
            <img src={tenant.logoUrl} alt="Logo" className="w-6 h-6 rounded-md object-cover" />
          ) : (
            <img src={logo} alt="Logo" className="h-4 object-contain" />
          )}
        </div>
        <div className="flex items-center gap-2">
          <NotificationBell />
          <div
            onClick={logout}
            className="w-7 h-7 rounded-lg text-white flex items-center justify-center font-bold text-[10px] uppercase cursor-pointer ring-1 ring-black/5"
            style={{ background: primaryBrandColor }}
            title="Click to logout"
          >
            {user?.name?.split(' ').map(n => n[0]).slice(0, 2).join('') || 'U'}
          </div>
        </div>
      </div>

      {/* -- Left Sidebar (Fixed on Mobile Drawer / Sticky on Desktop) -- */}
      <aside
        className={`w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 h-screen fixed md:sticky top-0 z-50 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0 shadow-pop' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="px-4 h-16 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {tenant?.logoUrl ? (
              <>
                <img src={tenant.logoUrl} alt="Logo" className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-200" />
                <div className="min-w-0 text-left">
                  <h2 className="font-semibold text-[13px] text-slate-900 tracking-tight leading-tight truncate">
                    {tenant?.schoolName}
                  </h2>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em] block mt-0.5" style={{ color: primaryBrandColor }}>
                    {user?.role === 'student' ? 'Student Portal' : user?.role === 'teacher' ? 'Teacher Portal' : 'Admin Portal'}
                  </span>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-start gap-1">
                <img src={logo} alt="EduCore Logo" className="h-6 object-contain shrink-0" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.08em] block" style={{ color: primaryBrandColor }}>
                  {user?.role === 'student' ? 'Student Portal' : user?.role === 'teacher' ? 'Teacher Portal' : 'Admin Portal'}
                </span>
              </div>
            )}
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden p-1.5 rounded-md hover:bg-slate-100 text-slate-400" aria-label="Close menu">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          <p className="px-2 pt-1 pb-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-[0.08em]">Main menu</p>

          {navLinks.map((item, index) => {
            if (item.divider) {
              return <div key={`div-${index}`} className="border-t border-slate-100 my-2.5"></div>;
            }
            if (item.title) {
              return <p key={`title-${index}`} className="px-2 pt-2 pb-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-[0.08em]">{item.title}</p>;
            }

            const active = activeTab === item.tab;
            const Icon = item.icon;

            if (item.disabled) {
              return (
                <a
                  key={item.tab}
                  href="#"
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-slate-400 opacity-60 cursor-not-allowed"
                  onClick={(e) => e.preventDefault()}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{item.label}</span>
                </a>
              );
            }

            return (
              <Link
                key={item.tab}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-colors ${
                  active
                    ? 'bg-slate-900/[0.055] text-slate-900 font-semibold'
                    : 'text-slate-600 font-medium hover:bg-slate-900/[0.04] hover:text-slate-900'
                }`}
              >
                <Icon
                  className="w-[18px] h-[18px] shrink-0 transition-colors"
                  style={{ color: active ? primaryBrandColor : '#94a3b8' }}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Help Link */}
        <div className="p-3 border-t border-slate-100">
          <button
            onClick={() => alert('Support request submitted. We will contact you shortly.')}
            className="btn btn-secondary w-full"
          >
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span>Contact support</span>
          </button>
        </div>
      </aside>

      {/* Backdrop overlay for mobile */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} className="md:hidden fixed inset-0 bg-ink/40 z-40" />
      )}

      {/* -- Right Content (with padding-top offset on mobile for header) -- */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-app pt-14 md:pt-0">
        {/* Desktop Header */}
        <header className="hidden md:flex px-6 h-16 items-center justify-between bg-white border-b border-slate-200 sticky top-0 z-20 shrink-0">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-[0.1em]">
              Academic session {tenant?.academicYear || '2026-27'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Notification Bell */}
            <NotificationBell />

            {/* Profile */}
            <div className="flex items-center gap-3 border-l border-slate-200 pl-4 ml-1">
              <div
                className="w-8 h-8 rounded-lg text-white flex items-center justify-center font-bold text-xs uppercase ring-1 ring-black/5"
                style={{ background: primaryBrandColor }}
              >
                {user?.name?.split(' ').map(n => n[0]).slice(0, 2).join('') || 'U'}
              </div>
              <div className="text-left hidden sm:block">
                <h4 className="font-semibold text-[13px] text-slate-800 leading-tight">{user?.name}</h4>
                <span className="text-[11px] text-slate-500 font-medium block">{classSection}</span>
              </div>
              <button
                onClick={logout}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-grow overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default BaseLayout;
