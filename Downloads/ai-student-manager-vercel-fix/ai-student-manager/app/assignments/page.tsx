'use client';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, CheckCircle2, Circle, Filter, Search, AlertCircle } from 'lucide-react';
import { formatDate, getDaysUntil, PRIORITY_CONFIG } from '@/lib/utils';
import type { Assignment } from '@/lib/db';

const defaultForm = {
  title: '', subject: '', deadline: '', description: '', priority: 'medium' as 'low' | 'medium' | 'high',
};

type Filter = 'all' | 'pending' | 'completed';

export default function AssignmentsPage() {
  const [items, setItems] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/assignments').then(r => r.json()).then(data => {
      setItems(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  async function handleCreate() {
    if (!form.title.trim() || !form.subject.trim() || !form.deadline) {
      toast.error('Title, subject and deadline are required');
      return;
    }
    setSaving(true);
    const res = await fetch('/api/assignments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const item = await res.json();
      setItems(prev => [item, ...prev]);
      toast.success('Assignment added!');
      setShowModal(false);
      setForm(defaultForm);
    }
    setSaving(false);
  }

  async function toggleComplete(item: Assignment) {
    const res = await fetch(`/api/assignments/${item.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !item.completed }),
    });
    if (res.ok) {
      const updated = await res.json();
      setItems(prev => prev.map(a => a.id === item.id ? updated : a));
      toast.success(updated.completed ? '✅ Marked complete!' : 'Marked pending');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this assignment?')) return;
    const res = await fetch(`/api/assignments/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setItems(prev => prev.filter(a => a.id !== id));
      toast.success('Deleted');
    }
  }

  const filtered = items
    .filter(a => {
      if (filter === 'pending') return !a.completed;
      if (filter === 'completed') return a.completed;
      return true;
    })
    .filter(a =>
      search === '' ||
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.subject.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    });

  const pendingCount = items.filter(a => !a.completed).length;
  const overdueCount = items.filter(a => !a.completed && getDaysUntil(a.deadline) < 0).length;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="page-header flex items-start justify-between">
        <div>
          <h1 className="page-title">Assignments</h1>
          <p className="page-subtitle">
            {pendingCount} pending{overdueCount > 0 ? ` · ${overdueCount} overdue` : ''}
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Assignment
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            className="input pl-9"
            placeholder="Search assignments..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          {(['all', 'pending', 'completed'] as Filter[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all"
              style={{
                background: filter === f ? 'var(--accent)' : 'transparent',
                color: filter === f ? '#fff' : 'var(--text-muted)',
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">{[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-20" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <CheckCircle2 size={40} className="mx-auto mb-3 text-emerald-400" />
          <p className="font-medium" style={{ color: 'var(--text)' }}>
            {search ? 'No matching assignments' : filter === 'completed' ? 'No completed assignments yet' : 'No assignments here'}
          </p>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            {filter === 'all' && !search ? "You're all caught up!" : 'Try a different filter'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(a => {
            const daysLeft = getDaysUntil(a.deadline);
            const overdue = !a.completed && daysLeft < 0;
            const urgent = !a.completed && daysLeft >= 0 && daysLeft < 2;
            return (
              <div
                key={a.id}
                className={`card p-4 flex items-start gap-3 animate-slide-up ${a.completed ? 'opacity-60' : ''}`}
              >
                <button
                  onClick={() => toggleComplete(a)}
                  className="mt-0.5 flex-shrink-0 transition-colors"
                  style={{ color: a.completed ? '#10b981' : 'var(--text-muted)' }}
                >
                  {a.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm font-medium ${a.completed ? 'line-through' : ''}`} style={{ color: 'var(--text)' }}>
                      {a.title}
                    </p>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`badge ${PRIORITY_CONFIG[a.priority].color}`}>
                        {PRIORITY_CONFIG[a.priority].label}
                      </span>
                      <button onClick={() => handleDelete(a.id)} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                        <Trash2 size={14} className="text-red-400" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-md"
                      style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}>
                      {a.subject}
                    </span>
                    {a.description && (
                      <span className="text-xs truncate max-w-xs" style={{ color: 'var(--text-muted)' }}>{a.description}</span>
                    )}
                    <span className={`ml-auto text-xs font-medium flex items-center gap-1 ${overdue ? 'text-red-500' : urgent ? 'text-amber-500' : ''}`}
                      style={{ color: overdue || urgent ? undefined : 'var(--text-muted)' }}>
                      {overdue && <AlertCircle size={12} />}
                      {a.completed ? `Completed · ${formatDate(a.deadline)}` :
                        overdue ? `${Math.abs(daysLeft)}d overdue` :
                        daysLeft === 0 ? 'Due today!' :
                        `Due ${formatDate(a.deadline)}`}
                    </span>
                  </div>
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
            <h2 className="text-lg font-bold font-display mb-5" style={{ color: 'var(--text)' }}>New Assignment</h2>
            <div className="space-y-4">
              <div>
                <label className="label">Title *</label>
                <input className="input" placeholder="e.g. Chapter 5 Summary" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Subject *</label>
                  <input className="input" placeholder="e.g. Mathematics" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Priority</label>
                  <select className="input" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as 'low' | 'medium' | 'high' }))}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Deadline *</label>
                <input type="date" className="input" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea className="input resize-none" rows={3} placeholder="Optional notes..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleCreate} disabled={saving} className="btn-primary flex-1">
                {saving ? 'Adding...' : 'Add Assignment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
