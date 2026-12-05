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
    { title: 'Total Students', value: report?.totalStudents ?? 0, icon: Users, color: '#0D1B2A', bgColor: 'bg-[#0D1B2A]/10' },
    { title: 'Present', value: report?.present ?? 0, icon: UserCheck, color: '#10B981', bgColor: 'bg-emerald-500/10' },
    { title: 'Late', value: report?.late ?? 0, icon: Clock, color: '#D97706', bgColor: 'bg-amber-500/10' },
    { title: 'Absent', value: report?.absent ?? 0, icon: UserX, color: '#DC2626', bgColor: 'bg-red-500/10' },
    { title: 'Attendance Rate', value: `${report?.percentage ?? '0.0'}%`, icon: Activity, color: '#C4613A', bgColor: 'bg-[#C4613A]/10' }
  ];

  const maxTrend = Math.max(100, ...(report?.trend || []).map(t => parseFloat(t.percentage) || 0));

  return (
    <div className="admin-portal-root space-y-6 pb-12">

      {/* ── Header + Filters ── */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0D1B2A] tracking-tight flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-[#C4613A]" />
            School Attendance Report
          </h2>
          <p className="text-xs text-slate-500 mt-1">Daily attendance across every class and section of your school.</p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">Date</label>
            <input
              type="date"
              value={date}
              max={today}
              onChange={e => setDate(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#0D1B2A] focus:outline-none focus:border-[#C4613A]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">Class</label>
            <select
              value={classId}
              onChange={e => { setClassId(e.target.value); setSection(''); }}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#0D1B2A] focus:outline-none focus:border-[#C4613A] bg-white"
            >
              <option value="">All Classes</option>
              {classes.map(c => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">Section</label>
            <select
              value={section}
              onChange={e => setSection(e.target.value)}
              disabled={!classId}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#0D1B2A] focus:outline-none focus:border-[#C4613A] bg-white disabled:opacity-50"
            >
              <option value="">All Sections</option>
              {sectionOptions.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          {report && (
            <p className="text-[11px] font-semibold text-slate-400 pb-2">
              {report.marked} of {report.totalStudents} students marked • {report.unmarked} unmarked
            </p>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-stone-200 border-t-[#C4613A] rounded-full animate-spin" />
        </div>
      ) : report ? (
        <>
          {/* ── KPI Cards ── */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {kpiCards.map(card => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">{card.title}</span>
                    <p className="text-2xl font-black text-[#0D1B2A] tracking-tight">{card.value}</p>
                  </div>
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${card.bgColor} shrink-0`}>
                    <Icon className="w-5 h-5" style={{ color: card.color }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* ── Per-Class Breakdown ── */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-extrabold text-[#0D1B2A]">Class-wise Breakdown</h3>
                <p className="text-xs text-slate-500">Attendance by class and section for the selected day</p>
              </div>
              {report.byClass.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">No classes or students found for this filter.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="px-4 py-2.5 rounded-l-xl">Class</th>
                        <th className="px-4 py-2.5">Section</th>
                        <th className="px-4 py-2.5">Total</th>
                        <th className="px-4 py-2.5">Present</th>
                        <th className="px-4 py-2.5">Late</th>
                        <th className="px-4 py-2.5">Absent</th>
                        <th className="px-4 py-2.5 rounded-r-xl">Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {report.byClass.map(row => (
                        <tr key={`${row.classId}-${row.section}`} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-4 py-3 font-semibold text-[#0D1B2A]">{row.className}</td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold border border-slate-200">{row.section}</span>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{row.total}</td>
                          <td className="px-4 py-3 text-emerald-600 font-bold">{row.present}</td>
                          <td className="px-4 py-3 text-amber-600 font-bold">{row.late}</td>
                          <td className="px-4 py-3 text-red-500 font-bold">{row.absent}</td>
                          <td className="px-4 py-3 font-bold text-[#0D1B2A]">{row.percentage}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* ── 7-Day Trend ── */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-extrabold text-[#0D1B2A]">Last 7 Days</h3>
                <p className="text-xs text-slate-500">Overall school attendance rate</p>
              </div>
              <div className="flex items-end justify-between gap-2 h-36 pt-2">
                {(report.trend || []).map(day => {
                  const pct = parseFloat(day.percentage) || 0;
                  const isSelected = day.date === report.date;
                  return (
                    <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
                      <span className={`text-[10px] font-bold ${isSelected ? 'text-[#C4613A]' : 'text-slate-400'}`}>{day.percentage}%</span>
                      <div className="w-full max-w-[26px] bg-slate-100 rounded-t-lg flex items-end" style={{ height: '84px' }}>
                        <div
                          className="w-full rounded-t-lg transition-all"
                          style={{ height: `${(pct / maxTrend) * 100}%`, background: isSelected ? '#C4613A' : '#0D1B2A', opacity: isSelected ? 1 : 0.55, minHeight: pct > 0 ? '4px' : '0' }}
                        />
                      </div>
                      <span className="text-[9px] font-semibold text-slate-400 uppercase">
                        {new Date(`${day.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short' })}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="text-[10px] text-slate-400 font-medium">
                Trend always reflects the whole school, even when the table above is filtered.
              </p>
            </div>
          </div>

          {/* ── Absent Students ── */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-base font-extrabold text-[#0D1B2A]">Absent Students</h3>
              <p className="text-xs text-slate-500">Students marked absent on {new Date(`${report.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
            {report.absentStudents.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">No absences recorded for this day. 🎉</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-4 py-2.5 rounded-l-xl">Student Name</th>
                      <th className="px-4 py-2.5">Admission No</th>
                      <th className="px-4 py-2.5">Class & Sec</th>
                      <th className="px-4 py-2.5 rounded-r-xl">Guardian Contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {report.absentStudents.map(stud => (
                      <tr key={stud._id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-4 py-3 font-semibold text-[#0D1B2A]">{stud.name}</td>
                        <td className="px-4 py-3 font-mono font-bold text-slate-700">{stud.admissionNo}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold border border-slate-200">
                            {stud.className} - {stud.section}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-[#C4613A]" />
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
