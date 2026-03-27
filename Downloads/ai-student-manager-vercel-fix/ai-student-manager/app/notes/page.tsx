'use client';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2, FileText, Search, Tag, Upload, X, Eye } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { Note } from '@/lib/db';

const defaultForm = { title: '', content: '', subject: '', tags: '', pdfData: '', pdfName: '' };

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewNote, setViewNote] = useState<Note | null>(null);
  const [editNote, setEditNote] = useState<Note | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/notes').then(r => r.json()).then(data => {
      setNotes(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  function openAdd() {
    setEditNote(null);
    setForm(defaultForm);
    setShowModal(true);
  }

  function openEdit(n: Note) {
    setEditNote(n);
    setForm({ title: n.title, content: n.content, subject: n.subject || '', tags: n.tags.join(', '), pdfData: '', pdfName: '' });
    setShowModal(true);
  }

  async function openView(n: Note) {
    const res = await fetch(`/api/notes/${n.id}`);
    if (res.ok) setViewNote(await res.json());
    else setViewNote(n);
  }

  function handlePdfUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('PDF must be under 5MB'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const b64 = (reader.result as string).split(',')[1];
      setForm(f => ({ ...f, pdfData: b64, pdfName: file.name }));
    };
    reader.readAsDataURL(file);
  }

  async function handleSave() {
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setSaving(true);
    const payload = {
      title: form.title,
      content: form.content,
      subject: form.subject,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      ...(form.pdfData ? { pdfData: form.pdfData, pdfName: form.pdfName } : {}),
    };

    if (editNote) {
      const res = await fetch(`/api/notes/${editNote.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      if (res.ok) {
        const updated = await res.json();
        setNotes(prev => prev.map(n => n.id === editNote.id ? updated : n));
        toast.success('Note updated!');
      }
    } else {
      const res = await fetch('/api/notes', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      if (res.ok) {
        const item = await res.json();
        setNotes(prev => [item, ...prev]);
        toast.success('Note created!');
      }
    }
    setSaving(false);
    setShowModal(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this note?')) return;
    const res = await fetch(`/api/notes/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setNotes(prev => prev.filter(n => n.id !== id));
      toast.success('Deleted');
    }
  }

  const filtered = notes.filter(n =>
    search === '' ||
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.subject?.toLowerCase().includes(search.toLowerCase()) ||
    n.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="max-w-5xl mx-auto">
      <div className="page-header flex items-start justify-between">
        <div>
          <h1 className="page-title">Notes</h1>
          <p className="page-subtitle">{notes.length} notes saved</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Note
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
        <input className="input pl-9" placeholder="Search notes, subjects, tags..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="skeleton h-40" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <FileText size={40} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
          <p className="font-medium" style={{ color: 'var(--text)' }}>{search ? 'No matching notes' : 'No notes yet'}</p>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            {search ? 'Try different keywords' : 'Create your first note'}
          </p>
          {!search && (
            <button onClick={openAdd} className="btn-primary mt-4 inline-flex items-center gap-2">
              <Plus size={15} /> Create Note
            </button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(n => (
            <div key={n.id} className="card p-5 flex flex-col gap-3 animate-fade-in hover:scale-[1.01] transition-transform cursor-pointer group"
              onClick={() => openView(n)}>
              <div className="flex items-start justify-between">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent-light)' }}>
                  <FileText size={16} style={{ color: 'var(--accent)' }} />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                  <button onClick={() => openEdit(n)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                    <Edit2 size={13} style={{ color: 'var(--text-muted)' }} />
                  </button>
                  <button onClick={() => handleDelete(n.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                    <Trash2 size={13} className="text-red-400" />
                  </button>
                </div>
              </div>

              <div className="flex-1">
                <h3 className="font-semibold text-sm line-clamp-2 mb-1" style={{ color: 'var(--text)' }}>{n.title}</h3>
                {n.subject && <p className="text-xs mb-2" style={{ color: 'var(--accent)' }}>{n.subject}</p>}
                <p className="text-xs line-clamp-3" style={{ color: 'var(--text-muted)' }}>
                  {n.content || 'No content'}
                </p>
              </div>

              {n.tags && n.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {n.tags.slice(0, 3).map(tag => (
                    <span key={tag} className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-md"
                      style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}>
                      <Tag size={10} /> {tag}
                    </span>
                  ))}
                  {n.tags.length > 3 && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>+{n.tags.length - 3}</span>}
                </div>
              )}

              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{formatDate(n.createdAt)}</p>
            </div>
          ))}
        </div>
      )}

      {/* View Modal */}
      {viewNote && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setViewNote(null); }}>
          <div className="modal-box max-w-2xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold font-display" style={{ color: 'var(--text)' }}>{viewNote.title}</h2>
                {viewNote.subject && <p className="text-sm mt-0.5" style={{ color: 'var(--accent)' }}>{viewNote.subject}</p>}
              </div>
              <button onClick={() => setViewNote(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <X size={18} style={{ color: 'var(--text-muted)' }} />
              </button>
            </div>

            {viewNote.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {viewNote.tags.map(tag => (
                  <span key={tag} className="flex items-center gap-1 text-xs px-2 py-1 rounded-md"
                    style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
                    <Tag size={10} /> {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="p-4 rounded-xl mb-4 whitespace-pre-wrap text-sm" style={{ background: 'var(--bg)', color: 'var(--text)', minHeight: '120px' }}>
              {viewNote.content || <span style={{ color: 'var(--text-muted)' }}>No content</span>}
            </div>

            {viewNote.pdfName && viewNote.pdfData && (
              <div className="flex items-center gap-3 p-3 rounded-xl mb-4" style={{ background: 'var(--bg)' }}>
                <FileText size={20} style={{ color: 'var(--accent)' }} />
                <div className="flex-1">
                  <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{viewNote.pdfName}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>PDF Attachment</p>
                </div>
                <a
                  href={`data:application/pdf;base64,${viewNote.pdfData}`}
                  download={viewNote.pdfName}
                  className="btn-primary flex items-center gap-1 text-xs px-3 py-1.5"
                  onClick={e => e.stopPropagation()}
                >
                  <Eye size={12} /> View PDF
                </a>
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => { setViewNote(null); openEdit(viewNote); }} className="btn-secondary flex-1 flex items-center justify-center gap-2">
                <Edit2 size={14} /> Edit
              </button>
              <button onClick={() => setViewNote(null)} className="btn-primary flex-1">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit/Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal-box max-w-2xl">
            <h2 className="text-lg font-bold font-display mb-5" style={{ color: 'var(--text)' }}>
              {editNote ? 'Edit Note' : 'New Note'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="label">Title *</label>
                <input className="input" placeholder="Note title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Subject</label>
                  <input className="input" placeholder="e.g. Chemistry" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Tags (comma separated)</label>
                  <input className="input" placeholder="e.g. exam, chapter-3" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="label">Content</label>
                <textarea className="input resize-none" rows={6} placeholder="Write your notes here..." value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} />
              </div>
              <div>
                <label className="label">Attach PDF (optional, max 5MB)</label>
                {form.pdfName ? (
                  <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--bg)' }}>
                    <FileText size={18} style={{ color: 'var(--accent)' }} />
                    <span className="text-sm flex-1 truncate" style={{ color: 'var(--text)' }}>{form.pdfName}</span>
                    <button onClick={() => setForm(f => ({ ...f, pdfData: '', pdfName: '' }))}>
                      <X size={16} className="text-red-400" />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center gap-3 p-3 rounded-xl border-2 border-dashed cursor-pointer hover:opacity-80 transition-opacity"
                    style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                    <Upload size={18} />
                    <span className="text-sm">Click to upload PDF</span>
                    <input type="file" accept=".pdf" className="hidden" onChange={handlePdfUpload} />
                  </label>
                )}
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
                {saving ? 'Saving...' : editNote ? 'Update' : 'Create Note'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
