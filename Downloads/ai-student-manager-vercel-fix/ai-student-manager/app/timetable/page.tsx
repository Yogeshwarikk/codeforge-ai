'use client';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2, Clock, MapPin, User } from 'lucide-react';
import { DAYS, SUBJECT_COLORS } from '@/lib/utils';
import type { TimetableEntry } from '@/lib/db';

const defaultForm = {
  day: 'Monday', startTime: '09:00', endTime: '10:00',
  subject: '', room: '', teacher: '', color: SUBJECT_COLORS[0],
};

export default function TimetablePage() {
  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editEntry, setEditEntry] = useState<TimetableEntry | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [activeDay, setActiveDay] = useState(DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]);

  useEffect(() => {
    fetch('/api/timetable').then(r => r.json()).then(data => {
      setEntries(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  const openAdd = () => {
    setEditEntry(null);
    setForm({ ...defaultForm, day: activeDay });
    setShowModal(true);
  };

  const openEdit = (e: TimetableEntry) => {
    setEditEntry(e);
    setForm({ day: e.day, startTime: e.startTime, endTime: e.endTime, subject: e.subject, room: e.room || '', teacher: e.teacher || '', color: e.color || SUBJECT_COLORS[0] });
    setShowModal(true);
  };

  async function handleSave() {
    if (!form.subject.trim()) { toast.error('Subject is required'); return; }
    setSaving(true);
    if (editEntry) {
      const res = await fetch(`/api/timetable/${editEntry.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (res.ok) {
        const updated = await res.json();
        setEntries(prev => prev.map(e => e.id === editEntry.id ? updated : e));
        toast.success('Updated!');
      }
    } else {
      const res = await fetch('/api/timetable', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (res.ok) {
        const item = await res.json();
        setEntries(prev => [...prev, item]);
        toast.success('Class added!');
      }
    }
    setSaving(false);
    setShowModal(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this class?')) return;
    const res = await fetch(`/api/timetable/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setEntries(prev => prev.filter(e => e.id !== id));
      toast.success('Deleted');
    }
  }

  const dayEntries = entries
    .filter(e => e.day === activeDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="max-w-5xl mx-auto">
      <div className="page-header flex items-start justify-between">
        <div>
          <h1 className="page-title">Timetable</h1>
          <p className="page-subtitle">Your weekly class schedule</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Class
        </button>
      </div>

      {/* Day tabs */}
      <div className="flex gap-1 mb-6 overflow-x-auto pb-1">
        {DAYS.map(day => (
          <button
            key={day}
            onClick={() => setActiveDay(day)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-150 flex-shrink-0 ${activeDay === day ? 'text-white' : ''}`}
            style={{
              background: activeDay === day ? 'var(--accent)' : 'var(--bg-card)',
              border: `1px solid ${activeDay === day ? 'transparent' : 'var(--border)'}`,
              color: activeDay === day ? '#fff' : 'var(--text-muted)',
            }}
          >
            <span className="hidden sm:inline">{day}</span>
            <span className="sm:hidden">{day.slice(0, 3)}</span>
          </button>
        ))}
      </div>

      {/* Schedule */}
      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="skeleton h-24" />)}</div>
      ) : dayEntries.length === 0 ? (
        <div className="card p-16 text-center">
          <Clock size={40} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
          <p className="font-medium" style={{ color: 'var(--text)' }}>No classes on {activeDay}</p>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Enjoy your free day or add a class</p>
          <button onClick={openAdd} className="btn-primary mt-4 inline-flex items-center gap-2">
            <Plus size={15} /> Add Class
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {dayEntries.map(entry => (
            <div key={entry.id} className="card p-4 flex items-center gap-4 animate-slide-up">
              <div className="w-1.5 self-stretch rounded-full flex-shrink-0" style={{ background: entry.color }} />
              <div className="w-20 flex-shrink-0 text-center">
                <p className="text-xs font-semibold" style={{ color: 'var(--text)' }}>{entry.startTime}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{entry.endTime}</p>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate" style={{ color: 'var(--text)' }}>{entry.subject}</p>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  {entry.room && (
                    <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <MapPin size={11} /> {entry.room}
                    </span>
                  )}
                  {entry.teacher && (
                    <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <User size={11} /> {entry.teacher}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => openEdit(entry)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <Edit2 size={15} style={{ color: 'var(--text-muted)' }} />
                </button>
                <button onClick={() => handleDelete(entry.id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                  <Trash2 size={15} className="text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal-box">
            <h2 className="text-lg font-bold font-display mb-5" style={{ color: 'var(--text)' }}>
              {editEntry ? 'Edit Class' : 'Add New Class'}
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Day</label>
                  <select className="input" value={form.day} onChange={e => setForm(f => ({ ...f, day: e.target.value }))}>
                    {DAYS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Color</label>
                  <div className="flex gap-2 flex-wrap mt-1">
                    {SUBJECT_COLORS.map(c => (
                      <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                        className="w-6 h-6 rounded-full transition-transform hover:scale-110"
                        style={{ background: c, outline: form.color === c ? `2px solid ${c}` : 'none', outlineOffset: '2px' }}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="label">Subject *</label>
                <input className="input" placeholder="e.g. Mathematics" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Start Time</label>
                  <input type="time" className="input" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} />
                </div>
                <div>
                  <label className="label">End Time</label>
                  <input type="time" className="input" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Room</label>
                  <input className="input" placeholder="e.g. A-101" value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Teacher</label>
                  <input className="input" placeholder="e.g. Dr. Smith" value={form.teacher} onChange={e => setForm(f => ({ ...f, teacher: e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
                {saving ? 'Saving...' : editEntry ? 'Update' : 'Add Class'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
