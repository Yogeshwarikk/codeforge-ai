'use client';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import {
  BookOpen, UserCheck, FileText, Clock,
  TrendingUp, AlertCircle, CheckCircle2, Calendar
} from 'lucide-react';
import Link from 'next/link';
import { formatDate, getDaysUntil, getAttendanceBg, getAttendanceColor } from '@/lib/utils';
import type { Assignment } from '@/lib/db';
import type { AttendanceRecord } from '@/lib/db';

export default function DashboardPage() {
  const { data: session } = useSession();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/assignments').then(r => r.json()),
      fetch('/api/attendance').then(r => r.json()),
    ]).then(([a, at]) => {
      setAssignments(Array.isArray(a) ? a : []);
      setAttendanceData(Array.isArray(at) ? at : []);
      setLoading(false);
    });
  }, []);

  const pending = assignments.filter(a => !a.completed);
  const completed = assignments.filter(a => a.completed);
  const upcoming = pending
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 4);

  const avgAttendance = attendanceData.length
    ? Math.round(attendanceData.reduce((sum, r) => sum + (r.attendedClasses / r.totalClasses) * 100, 0) / attendanceData.length)
    : 0;

  const overdue = pending.filter(a => getDaysUntil(a.deadline) < 0);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = session?.user?.name?.split(' ')[0] || 'Student';

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display" style={{ color: 'var(--text)' }}>
          {greeting}, {firstName} 👋
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: 'Total Assignments',
            value: loading ? '—' : assignments.length,
            sub: `${completed.length} completed`,
            icon: BookOpen,
            color: '#3b82f6',
            bg: 'rgba(59,130,246,0.1)',
            href: '/assignments',
          },
          {
            label: 'Pending Tasks',
            value: loading ? '—' : pending.length,
            sub: overdue.length > 0 ? `${overdue.length} overdue` : 'All on track',
            icon: Clock,
            color: overdue.length > 0 ? '#ef4444' : '#10b981',
            bg: overdue.length > 0 ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
            href: '/assignments',
          },
          {
            label: 'Avg Attendance',
            value: loading ? '—' : `${avgAttendance}%`,
            sub: avgAttendance >= 75 ? 'Healthy rate' : avgAttendance > 0 ? 'Needs attention' : 'No data yet',
            icon: UserCheck,
            color: avgAttendance >= 75 ? '#10b981' : '#f59e0b',
            bg: avgAttendance >= 75 ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
            href: '/attendance',
          },
          {
            label: 'Subjects Tracked',
            value: loading ? '—' : attendanceData.length,
            sub: 'in attendance',
            icon: TrendingUp,
            color: '#8b5cf6',
            bg: 'rgba(139,92,246,0.1)',
            href: '/attendance',
          },
        ].map(({ label, value, sub, icon: Icon, color, bg, href }) => (
          <Link key={label} href={href} className="stat-card group hover:scale-[1.01] transition-transform">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: bg }}>
                <Icon size={20} style={{ color }} />
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold" style={{ color: 'var(--text)' }}>{value}</div>
              <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{label}</div>
              <div className="text-xs mt-0.5" style={{ color }}>{sub}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upcoming Deadlines */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold font-display" style={{ color: 'var(--text)' }}>Upcoming Deadlines</h2>
            <Link href="/assignments" className="text-xs font-medium" style={{ color: 'var(--accent)' }}>View all →</Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="skeleton h-16 w-full" />
              ))}
            </div>
          ) : upcoming.length === 0 ? (
            <div className="text-center py-10">
              <CheckCircle2 size={36} className="mx-auto mb-2 text-emerald-500" />
              <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>All caught up!</p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>No upcoming deadlines</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map(a => {
                const daysLeft = getDaysUntil(a.deadline);
                const urgent = daysLeft < 2;
                const overdue = daysLeft < 0;
                return (
                  <div key={a.id} className="flex items-center gap-4 p-3 rounded-xl transition-colors"
                    style={{ background: 'var(--bg)' }}>
                    <div className={`w-2 h-10 rounded-full flex-shrink-0 ${overdue ? 'bg-red-500' : urgent ? 'bg-amber-500' : 'bg-brand-500'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{a.title}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{a.subject}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs font-medium" style={{ color: overdue ? '#ef4444' : urgent ? '#f59e0b' : 'var(--text-muted)' }}>
                        {overdue ? `${Math.abs(daysLeft)}d overdue` : daysLeft === 0 ? 'Due today!' : `${daysLeft}d left`}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{formatDate(a.deadline)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Attendance Summary */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold font-display" style={{ color: 'var(--text)' }}>Attendance</h2>
            <Link href="/attendance" className="text-xs font-medium" style={{ color: 'var(--accent)' }}>Manage →</Link>
          </div>

          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="skeleton h-12" />)}</div>
          ) : attendanceData.length === 0 ? (
            <div className="text-center py-10">
              <Calendar size={36} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No attendance tracked yet</p>
              <Link href="/attendance" className="text-xs mt-2 inline-block" style={{ color: 'var(--accent)' }}>Add subjects →</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {attendanceData.slice(0, 5).map(r => {
                const pct = Math.round((r.attendedClasses / r.totalClasses) * 100);
                return (
                  <div key={r.id}>
                    <div className="flex justify-between items-center mb-1.5">
                      <p className="text-xs font-medium truncate" style={{ color: 'var(--text)' }}>{r.subject}</p>
                      <p className={`text-xs font-bold ${getAttendanceColor(pct)}`}>{pct}%</p>
                    </div>
                    <div className="progress-bar">
                      <div className={`progress-fill ${getAttendanceBg(pct)}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                    </div>
                  </div>
                );
              })}
              {attendanceData.length > 5 && (
                <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
                  +{attendanceData.length - 5} more subjects
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { href: '/assignments', label: 'Add Assignment', icon: BookOpen, color: '#3b82f6' },
          { href: '/attendance', label: 'Update Attendance', icon: UserCheck, color: '#10b981' },
          { href: '/notes', label: 'New Note', icon: FileText, color: '#8b5cf6' },
          { href: '/ai-assistant', label: 'Ask AI', icon: AlertCircle, color: '#f97316' },
        ].map(({ href, label, icon: Icon, color }) => (
          <Link key={href} href={href}
            className="card p-4 flex items-center gap-3 hover:scale-[1.02] transition-transform">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: `${color}18` }}>
              <Icon size={16} style={{ color }} />
            </div>
            <span className="text-xs font-medium" style={{ color: 'var(--text)' }}>{label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
