import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  Activity, Users, UserCheck, UserX, Clock, CalendarDays, Phone
} from 'lucide-react';

import '../../../../styles/admin.css';
import { API_URL } from '../../../../config/api';

/**
 * AdminAttendance — School-wide attendance report for the School Admin portal.
 * Data comes from GET /api/v1/admin/attendance/summary (own tenant only).
 * Shows daily totals, a 7-day trend, a per-class/section breakdown and
 * the list of students marked absent on the selected day.
 */
const AdminAttendance = () => {
  const today = new Date().toISOString().split('T')[0];

  const [date, setDate] = useState(today);
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState('');
  const [section, setSection] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [report, setReport] = useState(null);

  // Load class list for the filter dropdowns
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/v1/classes`);
        if (res.data.success) setClasses(res.data.data || []);
      } catch (err) {
        console.error('Failed to fetch classes for attendance filter:', err);
      }
    };
    fetchClasses();
  }, []);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({ date });
      if (classId) params.append('classId', classId);
      if (section) params.append('section', section);
      const res = await axios.get(`${API_URL}/api/v1/admin/attendance/summary?${params.toString()}`, { withCredentials: true });
      if (res.data.success) setReport(res.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load the attendance report.');
    } finally {
      setLoading(false);
    }
  }, [date, classId, section]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const selectedClass = classes.find(c => c._id === classId);
  const sectionOptions = selectedClass?.sections || [];

  const kpiCards = [
    { title: 'Total students', value: report?.totalStudents ?? 0, icon: Users, chip: 'bg-primary/10 text-primary' },
    { title: 'Present', value: report?.present ?? 0, icon: UserCheck, chip: 'bg-emerald-500/10 text-emerald-600' },
    { title: 'Late', value: report?.late ?? 0, icon: Clock, chip: 'bg-amber-500/10 text-amber-600' },
    { title: 'Absent', value: report?.absent ?? 0, icon: UserX, chip: 'bg-red-500/10 text-red-600' },
    { title: 'Attendance rate', value: `${report?.percentage ?? '0.0'}%`, icon: Activity, chip: 'bg-slate-900/[0.06] text-slate-700' }
  ];

  const maxTrend = Math.max(100, ...(report?.trend || []).map(t => parseFloat(t.percentage) || 0));

  return (
    <div className="admin-portal-root space-y-6 pb-12">

      {/* ── Header + Filters ── */}
      <div className="card card-pad space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-primary" />
            School Attendance Report
          </h2>
          <p className="page-sub">Daily attendance across every class and section of your school.</p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              value={date}
              max={today}
              onChange={e => setDate(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="label">Class</label>
            <select
              value={classId}
              onChange={e => { setClassId(e.target.value); setSection(''); }}
              className="select"
            >
              <option value="">All Classes</option>
              {classes.map(c => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Section</label>
            <select
              value={section}
              onChange={e => setSection(e.target.value)}
              disabled={!classId}
              className="select"
            >
              <option value="">All Sections</option>
              {sectionOptions.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          {report && (
            <p className="text-[11px] font-semibold text-slate-400 pb-2">
              {report.marked} of {report.totalStudents} students marked · {report.unmarked} unmarked
            </p>
          )}
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-slate-200 border-t-primary rounded-full animate-spin" />
        </div>
      ) : report ? (
        <>
          {/* ── KPI Cards ── */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {kpiCards.map(card => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="card card-pad flex items-start justify-between gap-3">
                  <div>
                    <p className="stat-label">{card.title}</p>
                    <p className="stat-value mt-1.5">{card.value}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.chip} shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* ── Per-Class Breakdown ── */}
            <div className="card lg:col-span-2">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Class-wise breakdown</h3>
                  <p className="card-sub">Attendance by class and section for the selected day</p>
                </div>
              </div>
              {report.byClass.length === 0 ? (
                <div className="empty-state"><p className="empty-state-title">Nothing to show</p><p className="text-[13px]">No classes or students found for this filter.</p></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Class</th>
                        <th>Section</th>
                        <th className="num">Total</th>
                        <th className="num">Present</th>
                        <th className="num">Late</th>
                        <th className="num">Absent</th>
                        <th className="num">Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.byClass.map(row => (
                        <tr key={`${row.classId}-${row.section}`} className="hover:bg-slate-50/60 transition-colors">
                          <td className="font-semibold text-slate-900">{row.className}</td>
                          <td><span className="badge badge-slate">{row.section}</span></td>
                          <td className="num text-slate-600">{row.total}</td>
                          <td className="num text-emerald-600 font-semibold">{row.present}</td>
                          <td className="num text-amber-600 font-semibold">{row.late}</td>
                          <td className="num text-red-500 font-semibold">{row.absent}</td>
                          <td className="num font-semibold text-slate-900">{row.percentage}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* ── 7-Day Trend ── */}
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Last 7 days</h3>
                  <p className="card-sub">Overall school attendance rate</p>
                </div>
              </div>
              <div className="flex items-end justify-between gap-2 h-36 px-5 pt-4">
                {(report.trend || []).map(day => {
                  const pct = parseFloat(day.percentage) || 0;
                  const isSelected = day.date === report.date;
                  return (
                    <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
                      <span className={`text-[10px] font-bold ${isSelected ? 'text-primary' : 'text-slate-400'}`}>{day.percentage}%</span>
                      <div className="w-full max-w-[26px] bg-slate-100 rounded-t-lg flex items-end" style={{ height: '84px' }}>
                        <div
                          className="w-full rounded-t-lg transition-all"
                          style={{ height: `${(pct / maxTrend) * 100}%`, background: isSelected ? 'var(--color-primary)' : 'var(--color-ink)', opacity: isSelected ? 1 : 0.45, minHeight: pct > 0 ? '4px' : '0' }}
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">
                        {new Date(`${day.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short' })}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400 px-5 pb-5 -mt-1">
                Trend always reflects the whole school, even when the table above is filtered.
              </p>
            </div>
          </div>

          {/* ── Absent Students ── */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Absent students</h3>
                <p className="card-sub">Students marked absent on {new Date(`${report.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
            </div>
            {report.absentStudents.length === 0 ? (
              <div className="empty-state"><p className="empty-state-title">Full attendance</p><p className="text-[13px]">No absences recorded for this day.</p></div>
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
                    {report.absentStudents.map(stud => (
                      <tr key={stud._id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="font-semibold text-slate-900">{stud.name}</td>
                        <td className="tnum font-medium text-slate-600">{stud.admissionNo}</td>
                        <td>
                          <span className="badge badge-slate">{stud.className} – {stud.section}</span>
                        </td>
                        <td className="text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-primary" />
                            {stud.parentPhone || '—'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
};

export default AdminAttendance;
