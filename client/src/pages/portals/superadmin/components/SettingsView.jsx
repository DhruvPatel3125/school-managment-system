import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Settings, LogOut, Loader2, AlertTriangle, CheckCircle2,
  ToggleLeft, RotateCcw, Save, Building2
} from 'lucide-react';

import { API } from '../../../../config/api';

/**
 * SettingsView — Account & platform configuration.
 * Includes per-school Module Management: the Super Admin can pin an exact
 * set of enabled modules for a school (stored as tenant.enabledFeatures and
 * enforced by the featureEnforcer middleware), or reset the school back to
 * its subscription plan defaults.
 */
const Toggle = ({ on, onClick, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    onClick={onClick}
    disabled={disabled}
    style={{
      width: 38, height: 21, borderRadius: 999, border: '1px solid var(--sa-border2)',
      background: on ? 'var(--sa-accent)' : 'var(--sa-bg3)',
      position: 'relative', cursor: disabled ? 'not-allowed' : 'pointer',
      transition: 'background 0.15s', flexShrink: 0, opacity: disabled ? 0.6 : 1
    }}
  >
    <span
      style={{
        position: 'absolute', top: 2, left: on ? 19 : 2, width: 15, height: 15,
        borderRadius: '50%', background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
        transition: 'left 0.15s'
      }}
    />
  </button>
);

const SettingsView = ({ logout, tenants = [], refreshData }) => {
  const [catalog, setCatalog] = useState([]);
  const [planDefaults, setPlanDefaults] = useState({});
  const [selectedId, setSelectedId] = useState('');
  const [enabled, setEnabled] = useState([]);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  // Load the module catalogue + plan defaults once
  useEffect(() => {
    const fetchFeatures = async () => {
      try {
        const res = await axios.get(`${API}/api/v1/superadmin/features`);
        if (res.data.success) {
          setCatalog(res.data.data.catalog || []);
          setPlanDefaults(res.data.data.plans || {});
        }
      } catch (e) {
        setErr(e.response?.data?.error || 'Failed to load module catalogue.');
      } finally {
        setLoadingMeta(false);
      }
    };
    fetchFeatures();
  }, []);

  // Default the selector to the first school once tenants arrive
  useEffect(() => {
    if (!selectedId && tenants.length > 0) {
      setSelectedId(tenants[0]._id || tenants[0].id);
    }
  }, [tenants, selectedId]);

  const selectedTenant = tenants.find(t => (t._id || t.id) === selectedId) || null;
  const isCustom = Array.isArray(selectedTenant?.enabledFeatures);
  const planFeatures = selectedTenant ? (planDefaults[selectedTenant.plan] || []) : [];

  // Sync toggle state whenever the selected school (or its data) changes
  useEffect(() => {
    if (!selectedTenant) return;
    setEnabled(
      Array.isArray(selectedTenant.enabledFeatures)
        ? selectedTenant.enabledFeatures
        : (planDefaults[selectedTenant.plan] || [])
    );
    setOk('');
    setErr('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, tenants]);

  const toggleFeature = (key) => {
    setEnabled(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
    setOk('');
  };

  const handleSave = async () => {
    if (!selectedTenant) return;
    setSaving(true);
    setErr('');
    setOk('');
    try {
      await axios.put(`${API}/api/v1/superadmin/tenants/${selectedTenant._id || selectedTenant.id}`, {
        enabledFeatures: enabled
      });
      setOk(`Modules saved for ${selectedTenant.schoolName}.`);
      if (refreshData) refreshData();
    } catch (e) {
      setErr(e.response?.data?.error || 'Failed to save modules.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!selectedTenant) return;
    setSaving(true);
    setErr('');
    setOk('');
    try {
      await axios.put(`${API}/api/v1/superadmin/tenants/${selectedTenant._id || selectedTenant.id}`, {
        enabledFeatures: null
      });
      setEnabled(planDefaults[selectedTenant.plan] || []);
      setOk(`${selectedTenant.schoolName} now follows its ${selectedTenant.plan} plan defaults.`);
      if (refreshData) refreshData();
    } catch (e) {
      setErr(e.response?.data?.error || 'Failed to reset modules.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <div className="section-title">Settings</div>
          <div className="section-sub">Account &amp; platform configuration</div>
        </div>
      </div>

      {err && (
        <div style={{ background: 'var(--sa-red-bg)', border: '1px solid var(--sa-red-b)', color: 'var(--sa-red)', borderRadius: 6, padding: '8px 12px', fontSize: 12, marginBottom: 14, display: 'flex', gap: 8, alignItems: 'center' }}>
          <AlertTriangle style={{ width: 14, height: 14 }} />{err}
        </div>
      )}
      {ok && (
        <div style={{ background: 'var(--sa-green-bg)', border: '1px solid var(--sa-green-b)', color: 'var(--sa-green)', borderRadius: 6, padding: '8px 12px', fontSize: 12, marginBottom: 14, display: 'flex', gap: 8, alignItems: 'center' }}>
          <CheckCircle2 style={{ width: 14, height: 14 }} />{ok}
        </div>
      )}

      {/* ── Module Management ── */}
      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <ToggleLeft style={{ width: 16, height: 16, color: 'var(--sa-accent)' }} />
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--sa-text)' }}>Module Management</div>
        </div>
        <div style={{ fontSize: 12, color: 'var(--sa-text3)', marginBottom: 16 }}>
          Enable or disable platform modules per school. A custom module set overrides the
          school&apos;s plan defaults and is enforced across the platform.
        </div>

        {loadingMeta ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--sa-text3)', padding: '12px 0' }}>
            <Loader2 style={{ width: 14, height: 14, animation: 'sa-spin 1s linear infinite' }} /> Loading modules…
          </div>
        ) : tenants.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--sa-text3)', padding: '12px 0' }}>
            No schools onboarded yet — onboard a school first to manage its modules.
          </div>
        ) : (
          <>
            <div style={{ maxWidth: 420, marginBottom: 16 }}>
              <label className="form-label">School</label>
              <select
                className="admin-select"
                style={{ width: '100%' }}
                value={selectedId}
                onChange={e => setSelectedId(e.target.value)}
              >
                {tenants.map(t => (
                  <option key={t._id || t.id} value={t._id || t.id}>
                    {t.schoolName} ({t.subdomain})
                  </option>
                ))}
              </select>
              {selectedTenant && (
                <div style={{ display: 'flex', gap: 6, marginTop: 8, alignItems: 'center' }}>
                  <span className="badge badge-blue" style={{ fontSize: 9, textTransform: 'uppercase' }}>
                    {selectedTenant.plan} plan
                  </span>
                  <span
                    className="badge"
                    style={{
                      fontSize: 9, textTransform: 'uppercase',
                      background: isCustom ? 'var(--sa-amber-bg)' : 'var(--sa-bg3)',
                      color: isCustom ? 'var(--sa-amber)' : 'var(--sa-text3)',
                      border: `1px solid ${isCustom ? 'var(--sa-amber-b)' : 'var(--sa-border)'}`
                    }}
                  >
                    {isCustom ? 'Custom modules' : 'Plan defaults'}
                  </span>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {catalog.map(feature => {
                const on = enabled.includes(feature.key);
                const inPlan = planFeatures.includes(feature.key);
                return (
                  <div
                    key={feature.key}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                      border: '1px solid var(--sa-border)', borderRadius: 7,
                      background: on ? 'var(--sa-bg)' : 'var(--sa-bg2)'
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--sa-text)', display: 'flex', alignItems: 'center', gap: 8 }}>
                        {feature.label}
                        {inPlan && (
                          <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--sa-text4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            In {selectedTenant?.plan} plan
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--sa-text3)' }}>{feature.description}</div>
                    </div>
                    <Toggle on={on} onClick={() => toggleFeature(feature.key)} disabled={saving} />
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', paddingTop: 14, marginTop: 16, borderTop: '1px solid var(--sa-border)' }}>
              <button type="button" className="btn" onClick={handleReset} disabled={saving || !isCustom}>
                <RotateCcw style={{ width: 13, height: 13 }} />Reset to Plan Defaults
              </button>
              <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving
                  ? <Loader2 style={{ width: 13, height: 13, animation: 'sa-spin 1s linear infinite' }} />
                  : <Save style={{ width: 13, height: 13 }} />
                }
                Save Modules
              </button>
            </div>
          </>
        )}
      </div>

      {/* ── Account ── */}
      <div className="card" style={{ padding: 32, textAlign: 'center', color: 'var(--sa-text3)' }}>
        <Settings style={{ width: 32, height: 32, margin: '0 auto 12px', opacity: 0.3 }} />
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 6 }}>Account</div>
        <div style={{ fontSize: 12, marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Building2 style={{ width: 12, height: 12 }} />
          Signed in as Super Admin — profile and API key management will appear here.
        </div>
        <button className="btn btn-danger" onClick={logout}>
          <LogOut style={{ width: 13, height: 13 }} />Sign Out
        </button>
      </div>
    </div>
  );
};

export default SettingsView;
