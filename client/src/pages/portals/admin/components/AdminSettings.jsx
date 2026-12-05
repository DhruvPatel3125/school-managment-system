import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Settings, Building2, Upload, Loader2, Save, CheckCircle2,
  AlertTriangle, Palette, Contact, GraduationCap, ShieldCheck
} from 'lucide-react';
import { useTenantTheme } from '../../../../context/TenantThemeContext';

import '../../../../styles/admin.css';
import { API_URL } from '../../../../config/api';

// Display labels for module keys returned by the settings endpoint
const FEATURE_LABELS = {
  attendance: 'Attendance',
  homework: 'Homework',
  fees: 'Fees & Payments',
  analytics: 'Analytics',
  sms: 'SMS Notifications',
  priority_support: 'Priority Support',
  custom_integrations: 'Custom Integrations',
  dedicated_sla: 'Dedicated SLA',
  phone_support: 'Phone Support'
};

const inputCls = 'input';
const labelCls = 'label';

/**
 * AdminSettings — School Settings page for the School Admin portal.
 * Lets a school admin manage their OWN school's profile, contact details,
 * branding (logo + theme colours) and academic year.
 * Backed by GET/PUT /api/v1/admin/settings, which resolves the tenant from
 * the authenticated user — a school can never edit another school.
 */
const AdminSettings = () => {
  const { refreshTenant } = useTenantTheme();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [meta, setMeta] = useState(null); // read-only: subdomain, plan, status, cap, features
  const [form, setForm] = useState({
    schoolName: '',
    logoUrl: '',
    primaryColor: '#1e3a8a',
    secondaryColor: '#d97706',
    address: '',
    contactEmail: '',
    contactPhone: '',
    website: '',
    academicYear: '2026-27'
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/v1/admin/settings`, { withCredentials: true });
        if (res.data.success) {
          const d = res.data.data;
          setForm({
            schoolName: d.schoolName || '',
            logoUrl: d.logoUrl || '',
            primaryColor: d.primaryColor || '#1e3a8a',
            secondaryColor: d.secondaryColor || '#d97706',
            address: d.address || '',
            contactEmail: d.contactEmail || '',
            contactPhone: d.contactPhone || '',
            website: d.website || '',
            academicYear: d.academicYear || '2026-27'
          });
          setMeta(d);
        }
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load school settings.');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const set = (key) => (e) => {
    setForm(prev => ({ ...prev, [key]: e.target.value }));
    setSuccess('');
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setError('');
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await axios.post(`${API_URL}/api/v1/upload`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm(prev => ({ ...prev, logoUrl: res.data.url }));
      setSuccess('Logo uploaded — remember to save your changes.');
    } catch (err) {
      setError(err.response?.data?.error || 'Logo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await axios.put(`${API_URL}/api/v1/admin/settings`, form, { withCredentials: true });
      if (res.data.success) {
        setMeta(res.data.data);
        setSuccess('School settings saved successfully.');
        // Refresh tenant branding so the sidebar/header pick up the new logo & colours
        if (refreshTenant) await refreshTenant();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save school settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="admin-portal-root space-y-6 pb-12">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 card card-pad">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            School Settings
          </h2>
          <p className="page-sub">
            Manage your school profile, contact details, branding and academic year.
          </p>
        </div>
        {meta && (
          <div className="flex items-center gap-2 shrink-0">
            <span className="badge badge-slate tnum">
              {meta.subdomain}
            </span>
            <span className="badge badge-primary uppercase">
              {meta.plan} plan
            </span>
            <span className={`badge uppercase ${meta.status === 'active' ? 'badge-green' : 'badge-red'}`}>
              {meta.status}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {success}
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Left (2/3): Profile & Contact ── */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card card-pad space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary" /> School Profile
                </h3>
              </div>

              <div>
                <label className={labelCls}>School Name</label>
                <input className={inputCls} value={form.schoolName} onChange={set('schoolName')} required placeholder="e.g. Tapovan International School" />
              </div>

              <div>
                <label className={labelCls}>School Address</label>
                <textarea className="textarea" rows={3} value={form.address} onChange={set('address')} placeholder="Street, City, State, PIN" />
              </div>

              <div className="border-b border-slate-100 pb-3 pt-1">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <Contact className="w-4 h-4 text-primary" /> Contact Information
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Contact Email</label>
                  <input className={inputCls} type="email" value={form.contactEmail} onChange={set('contactEmail')} placeholder="info@yourschool.edu" />
                </div>
                <div>
                  <label className={labelCls}>Contact Phone</label>
                  <input className={inputCls} value={form.contactPhone} onChange={set('contactPhone')} placeholder="+91 98765 43210" />
                </div>
              </div>
              <div>
                <label className={labelCls}>Website</label>
                <input className={inputCls} value={form.website} onChange={set('website')} placeholder="https://yourschool.edu" />
              </div>

              <div className="border-b border-slate-100 pb-3 pt-1">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-primary" /> Academic Year
                </h3>
              </div>

              <div className="sm:w-1/2">
                <label className={labelCls}>Current Academic Year</label>
                <input className={inputCls} value={form.academicYear} onChange={set('academicYear')} placeholder="e.g. 2026-27" />
                <p className="field-hint">
                  Shown across dashboards and reports as the active session label.
                </p>
              </div>
            </div>
          </div>

          {/* ── Right (1/3): Branding + Plan ── */}
          <div className="space-y-6">
            <div className="card card-pad space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <Palette className="w-4 h-4 text-primary" /> Branding
                </h3>
              </div>

              <div>
                <label className={labelCls}>School Logo</label>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                    {form.logoUrl
                      ? <img src={form.logoUrl} alt="School logo" className="w-full h-full object-cover" />
                      : <Building2 className="w-5 h-5 text-slate-300" />
                    }
                  </div>
                  <label className="btn btn-ink btn-sm cursor-pointer">
                    {uploading
                      ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading…</>
                      : <><Upload className="w-3.5 h-3.5" /> Change Logo</>
                    }
                    <input type="file" accept="image/*" onChange={handleLogoUpload} disabled={uploading} className="hidden" />
                  </label>
                </div>
              </div>

              {[['Primary Colour', 'primaryColor'], ['Secondary Colour', 'secondaryColor']].map(([label, key]) => (
                <div key={key}>
                  <label className={labelCls}>{label}</label>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      value={form[key]}
                      onChange={set(key)}
                      className="w-11 h-11 rounded-xl border border-slate-200 cursor-pointer p-1 bg-white shrink-0"
                    />
                    <input className={`${inputCls} font-mono text-center`} value={form[key]} onChange={set(key)} />
                  </div>
                </div>
              ))}

              {/* Live preview strip */}
              <div className="rounded-xl overflow-hidden border border-slate-200">
                <div className="px-4 py-3 text-white text-xs font-bold flex items-center gap-2" style={{ background: form.primaryColor }}>
                  {form.logoUrl && <img src={form.logoUrl} alt="" className="w-5 h-5 rounded object-cover" />}
                  {form.schoolName || 'Your School'}
                </div>
                <div className="px-4 py-2.5 bg-white flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold text-white" style={{ background: form.secondaryColor }}>Accent</span>
                  <span className="text-[10px] font-semibold text-slate-400">Live branding preview</span>
                </div>
              </div>
            </div>

            {/* Plan & modules (read-only — Super Admin controlled) */}
            {meta && (
              <div className="card card-pad space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-primary" /> Plan & Modules
                  </h3>
                </div>
                <div className="space-y-3 text-xs font-semibold">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-600">Student Cap</span>
                    <span className="font-bold text-slate-900 font-mono text-sm">{meta.maxStudents} students</span>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-2">Enabled modules</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(meta.features || []).map(f => (
                        <span key={f} className="badge badge-primary">
                          {FEATURE_LABELS[f] || f}
                        </span>
                      ))}
                      {(meta.features || []).length === 0 && (
                        <span className="text-slate-400">No modules enabled</span>
                      )}
                    </div>
                    <p className="field-hint">
                      {meta.enabledFeatures
                        ? 'Module set customised by EduCore for your school.'
                        : 'Modules follow your subscription plan defaults. Contact EduCore to change them.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Save Bar ── */}
        <div className="flex items-center justify-end gap-3 mt-6">
          <button
            type="submit"
            disabled={saving || uploading}
            className="btn btn-primary btn-lg"
          >
            {saving
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
              : <><Save className="w-4 h-4" /> Save Settings</>
            }
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;
