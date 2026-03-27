'use client';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { getAttendanceBg, getAttendanceColor } from '@/lib/utils';
import type { AttendanceRecord } from '@/lib/db';

const defaultForm = { subject: '', totalClasses: '', attendedClasses: '' };

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editRecord, setEditRecord] = useState<AttendanceRecord | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/attendance').then(r => r.json()).then(data => {
      setRecords(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  function openAdd() {
    setEditRecord(null);
    setForm(defaultForm);
    setShowModal(true);
  }

  function openEdit(r: AttendanceRecord) {
    setEditRecord(r);
    setForm({ subject: r.subject, totalClasses: String(r.totalClasses), attendedClasses: String(r.attendedClasses) });
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.subject.trim()) { toast.error('Subject is required'); return; }
    const total = parseInt(form.totalClasses);
    const attended = parseInt(form.attendedClasses);
    if (isNaN(total) || isNaN(attended) || total < 0 || attended < 0) { toast.error('Enter valid class counts'); return; }
    if (attended > total) { toast.error('Attended cannot exceed total classes'); return; }

    setSaving(true);
    if (editRecord) {
      const res = await fetch(`/api/attendance/${editRecord.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: form.subject, totalClasses: total, attendedClasses: attended }),
      });
      if (res.ok) {
        const updated = await res.json();
        setRecords(prev => prev.map(r => r.id === editRecord.id ? updated : r));
        toast.success('Updated!');
      }
    } else {
      const res = await fetch('/api/attendance', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: form.subject, totalClasses: total, attendedClasses: attended }),
      });
      if (res.ok) {
        const item = await res.json();
        setRecords(prev => [...prev, item]);
        toast.success('Subject added!');
      }
    }
    setSaving(false);
    setShowModal(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this record?')) return;
    const res = await fetch(`/api/attendance/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setRecords(prev => prev.filter(r => r.id !== id));
      toast.success('Deleted');
    }
  }

  const avgPct = records.length
    ? Math.round(records.reduce((s, r) => s + (r.attendedClasses / r.totalClasses) * 100, 0) / records.length)
    : 0;

  const atRisk = records.filter(r => (r.attendedClasses / r.totalClasses) * 100 < 75);
  const safe = records.filter(r => (r.attendedClasses / r.totalClasses) * 100 >= 75);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="page-header flex items-start justify-between">
        <div>
          <h1 className="page-title">Attendance Tracker</h1>
          <p className="page-subtitle">{records.length} subjects tracked</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Subject
        </button>
      </div>

      {/* Summary cards */}
      {records.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            {
              label: 'Overall Average',
              value: `${avgPct}%`,
              icon: TrendingUp,
              color: avgPct >= 75 ? '#10b981' : '#f59e0b',
              bg: avgPct >= 75 ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
            },
            {
              label: 'At Risk (< 75%)',
              value: atRisk.length,
              icon: AlertTriangle,
              color: '#ef4444',
              bg: 'rgba(239,68,68,0.1)',
            },
            {
              label: 'Safe (≥ 75%)',
              value: safe.length,
              icon: CheckCircle,
              color: '#10b981',
              bg: 'rgba(16,185,129,0.1)',
            },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="card p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
                <Icon size={20} style={{ color }} />
              </div>
              <div>
                <p className="text-xl font-bold" style={{ color }}>{value}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Records */}
      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="skeleton h-24" />)}</div>
      ) : records.length === 0 ? (
        <div className="card p-16 text-center">
          <TrendingUp size={40} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
          <p className="font-medium" style={{ color: 'var(--text)' }}>No attendance tracked yet</p>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Add your subjects to start tracking</p>
          <button onClick={openAdd} className="btn-primary mt-4 inline-flex items-center gap-2">
            <Plus size={15} /> Add Subject
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map(r => {
            const pct = Math.round((r.attendedClasses / r.totalClasses) * 100);
            const classesNeeded = pct < 75
              ? Math.ceil((0.75 * r.totalClasses - r.attendedClasses) / 0.25)
              : 0;
            const canSkip = pct >= 75
              ? Math.floor((r.attendedClasses - 0.75 * r.totalClasses) / 0.75)
              : 0;

            return (
              <div key={r.id} className="card p-5 animate-slide-up">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold" style={{ color: 'var(--text)' }}>{r.subject}</h3>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {r.attendedClasses} / {r.totalClasses} classes attended
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-2xl font-bold ${getAttendanceColor(pct)}`}>{pct}%</span>
                    <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                      <Edit2 size={14} style={{ color: 'var(--text-muted)' }} />
                    </button>
                    <button onClick={() => handleDelete(r.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                      <Trash2 size={14} className="text-red-400" />
                    </button>
                  </div>
                </div>

                <div className="progress-bar mb-2">
                  <div className={`progress-fill ${getAttendanceBg(pct)}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    <span className="text-xs px-2 py-0.5 rounded-md" style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}>
                      Target: 75%
                    </span>
                  </div>
                  <p className="text-xs font-medium" style={{ color: pct < 75 ? '#ef4444' : '#10b981' }}>
                    {pct < 75
                      ? `⚠ Attend ${classesNeeded} more class${classesNeeded !== 1 ? 'es' : ''} to reach 75%`
                      : `✓ Can skip ${canSkip} class${canSkip !== 1 ? 'es' : ''} and stay safe`
                    }
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal-box">
            <h2 className="text-lg font-bold font-display mb-5" style={{ color: 'var(--text)' }}>
              {editRecord ? 'Update Attendance' : 'Add Subject'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="label">Subject Name *</label>
                <input className="input" placeholder="e.g. Physics" value={form.subject} onChange={set('subject')} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Total Classes</label>
                  <input type="number" min="0" className="input" placeholder="e.g. 40" value={form.totalClasses} onChange={set('totalClasses')} />
                </div>
                <div>
                  <label className="label">Attended Classes</label>
                  <input type="number" min="0" className="input" placeholder="e.g. 32" value={form.attendedClasses} onChange={set('attendedClasses')} />
                </div>
              </div>
              {form.totalClasses && form.attendedClasses && (
                <div className="p-3 rounded-xl" style={{ background: 'var(--bg)' }}>
                  <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                    Attendance: {Math.round((parseInt(form.attendedClasses) / parseInt(form.totalClasses)) * 100)}%
                  </p>
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
                {saving ? 'Saving...' : editRecord ? 'Update' : 'Add Subject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
