import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useTenantTheme } from '../../../../context/TenantThemeContext';
import { useAuth } from '../../../../context/AuthContext';
import {
  Users, GraduationCap, Activity, CreditCard,
  UserPlus, Megaphone, Calendar, BookOpen, ArrowUpRight, ArrowRight
} from 'lucide-react';

import '../../../../styles/admin.css';
import { API_URL } from '../../../../config/api';

const AdminOverview = () => {
  const { tenant } = useTenantTheme();
  const { user }   = useAuth();

  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    totalStudents:        0,
    activeTeachers:       0,
    totalClasses:         0,
    attendancePercentage: '0.0',
    feesCollected:        '₹0',
    recentStudents:       [],
    recentAnnouncements:  []
  });

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/v1/admin/dashboard`, { withCredentials: true });
        if (res.data.success) {
          setDashboardData(prev => ({ ...prev, ...res.data.data }));
        }
      } catch (err) {
        console.error('Failed to fetch admin dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const kpiCards = [
    {
      title: 'Total enrolled students',
      value: dashboardData.totalStudents || 0,
      subText: 'Active student roster',
      icon: Users,
      chip: 'bg-primary/10 text-primary'
    },
    {
      title: 'Active faculty & staff',
      value: dashboardData.activeTeachers || 0,
      subText: 'Teaching staff members',
      icon: GraduationCap,
      chip: 'bg-slate-900/[0.06] text-slate-700'
    },
    {
      title: "Today's attendance",
      value: `${dashboardData.attendancePercentage || '0.0'}%`,
      subText: 'Daily attendance rate',
      icon: Activity,
      chip: 'bg-emerald-500/10 text-emerald-600'
    },
    {
      title: 'Monthly fee collection',
      value: dashboardData.feesCollected || '₹0',
      subText: 'Collected this month to date',
      icon: CreditCard,
      chip: 'bg-amber-500/10 text-amber-600'
    }
  ];

  if (loading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <div className="skeleton h-24" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[0, 1, 2, 3].map(i => <div key={i} className="skeleton h-28" />)}
        </div>
        <div className="skeleton h-64" />
      </div>
    );
  }

  return (
    <div className="admin-portal-root space-y-5 pb-12">

      {/* ── Page header ── */}
      <div className="card card-pad flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            Welcome back, {user?.name || 'School Administrator'}
          </h1>
          <p className="page-sub flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
            <span className="text-slate-300">·</span>
            <span className="font-medium text-slate-700">{tenant?.schoolName || 'EduCore ERP'}</span>
            <span className="text-slate-300">·</span>
            <span className="text-primary font-medium">Session {tenant?.academicYear || '2026-27'}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link to="/students" className="btn btn-primary">
            <UserPlus className="w-4 h-4" />
            New admission
          </Link>
          <Link to="/announcements" className="btn btn-secondary">
            <Megaphone className="w-4 h-4 text-slate-400" />
            Broadcast notice
          </Link>
        </div>
      </div>

      {/* ── KPI stat cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="card card-pad flex items-start justify-between gap-3">
              <div>
                <p className="stat-label">{card.title}</p>
                <p className="stat-value mt-1.5">{card.value}</p>
                <p className="stat-sub">{card.subText}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${card.chip}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Main two-column layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">

        {/* Left (2/3): admissions + announcements */}
        <div className="lg:col-span-2 space-y-5">

          {/* Recent admissions */}
          <section className="card overflow-hidden">
            <div className="card-header">
              <div>
                <h2 className="card-title">Recent student admissions</h2>
                <p className="card-sub">Newly enrolled students in your school</p>
              </div>
              <Link to="/students" className="text-[13px] font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0">
                View full roster <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {dashboardData.recentStudents.length === 0 ? (
              <div className="empty-state">
                <p className="empty-state-title">No recent admissions</p>
                <p className="text-[13px]">Newly enrolled students will appear here.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student name</th>
                      <th>Admission no.</th>
                      <th>Class & section</th>
                      <th>Guardian contact</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboardData.recentStudents.map((stud) => (
                      <tr key={stud._id}>
                        <td>
                          <div className="flex items-center gap-2.5">
                            <div className="avatar-initials w-7 h-7 text-[10px] rounded-lg">
                              {stud.name?.split(' ').map(n => n[0]).slice(0, 2).join('') || 'S'}
                            </div>
                            <span className="font-semibold text-slate-900">{stud.name}</span>
                          </div>
                        </td>
                        <td className="tnum font-medium text-slate-600">{stud.admissionNo}</td>
                        <td>
                          <span className="badge badge-slate">{stud.classId?.name || 'Class'} – {stud.section}</span>
                        </td>
                        <td className="text-slate-500">{stud.parentName} ({stud.parentPhone})</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Latest announcements */}
          <section className="card overflow-hidden">
            <div className="card-header">
              <div>
                <h2 className="card-title">Latest school broadcasts</h2>
                <p className="card-sub">Recent notices published across campus</p>
              </div>
              <Link to="/announcements" className="text-[13px] font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {dashboardData.recentAnnouncements.length === 0 ? (
              <div className="empty-state">
                <p className="empty-state-title">No announcements yet</p>
                <p className="text-[13px]">Published notices will appear here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5">
                {dashboardData.recentAnnouncements.map((ann) => (
                  <article key={ann._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className="badge badge-primary uppercase">{ann.tag || 'Notice'}</span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {new Date(ann.created_at || ann.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                    <h3 className="text-[13px] font-semibold text-slate-900 line-clamp-1">{ann.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mt-1">{ann.description}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right (1/3): summary + shortcuts */}
        <div className="space-y-5">

          <section className="card card-pad">
            <h3 className="card-title flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-primary" />
              School summary
            </h3>
            <dl className="space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between px-3.5 py-3 rounded-lg bg-slate-50 border border-slate-100">
                <dt className="text-slate-500 font-medium">Configured grade levels</dt>
                <dd className="font-semibold text-slate-900 tnum">{dashboardData.totalClasses || 0} grades</dd>
              </div>
              <div className="flex items-center justify-between px-3.5 py-3 rounded-lg bg-slate-50 border border-slate-100">
                <dt className="text-slate-500 font-medium">Enrolled students</dt>
                <dd className="font-semibold text-slate-900 tnum">{dashboardData.totalStudents || 0}</dd>
              </div>
              <div className="flex items-center justify-between px-3.5 py-3 rounded-lg bg-slate-50 border border-slate-100">
                <dt className="text-slate-500 font-medium">Active faculty members</dt>
                <dd className="font-semibold text-slate-900 tnum">{dashboardData.activeTeachers || 0}</dd>
              </div>
            </dl>
          </section>

          <section className="card card-pad">
            <h3 className="card-title mb-1">Primary operations</h3>
            <p className="card-sub mb-4">Quick access to admin sections</p>
            <div className="space-y-2">
              {[
                { to: '/students', icon: UserPlus, label: 'Student directory (SIS)' },
                { to: '/staff', icon: GraduationCap, label: 'Staff & educator directory' },
                { to: '/classes', icon: BookOpen, label: 'Academic setup & classes' },
                { to: '/announcements', icon: Megaphone, label: 'Broadcast notice board' },
              ].map(({ to, icon: Icon, label }) => (
                <Link
                  key={to}
                  to={to}
                  className="group flex items-center justify-between px-3.5 py-3 rounded-lg border border-slate-200 hover:border-primary/40 hover:bg-slate-50/70 transition-colors text-[13px] font-medium text-slate-800"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-primary" />
                    {label}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-primary transition-colors" />
                </Link>
              ))}
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
