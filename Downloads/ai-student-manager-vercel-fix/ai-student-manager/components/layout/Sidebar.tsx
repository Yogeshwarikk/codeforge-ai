'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  LayoutDashboard, Calendar, BookOpen, UserCheck,
  FileText, Bot, LogOut, GraduationCap, Sun, Moon, X
} from 'lucide-react';
import { useTheme } from '@/components/ui/ThemeProvider';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/timetable', label: 'Timetable', icon: Calendar },
  { href: '/assignments', label: 'Assignments', icon: BookOpen },
  { href: '/attendance', label: 'Attendance', icon: UserCheck },
  { href: '/notes', label: 'Notes', icon: FileText },
  { href: '/ai-assistant', label: 'AI Assistant', icon: Bot },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, toggle } = useTheme();

  const initials = session?.user?.name
    ? session.user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'ST';

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        'fixed top-0 left-0 z-40 h-full w-64 flex flex-col transition-transform duration-300 lg:translate-x-0',
        'border-r',
        open ? 'translate-x-0' : '-translate-x-full',
      )}
        style={{ background: 'var(--bg-sidebar)', borderColor: 'rgba(255,255,255,0.06)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center shadow-lg shadow-brand-900/50">
              <GraduationCap size={18} className="text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-tight font-display">StudyAI</p>
              <p className="text-slate-500 text-xs">Life Manager</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-500 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={cn('sidebar-link', pathname.startsWith(href) && 'active')}
            >
              <Icon size={17} />
              <span>{label}</span>
              {href === '/ai-assistant' && (
                <span className="ml-auto text-xs px-1.5 py-0.5 rounded-md font-medium"
                  style={{ background: 'rgba(12,134,232,0.2)', color: '#60b4ff' }}>
                  AI
                </span>
              )}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t space-y-1" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <button
            onClick={toggle}
            className="sidebar-link w-full"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="sidebar-link w-full text-red-400 hover:text-red-300"
          >
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>

          {/* User */}
          <div className="flex items-center gap-3 px-3 py-3 mt-2 rounded-lg"
            style={{ background: 'rgba(255,255,255,0.04)' }}>
            <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {initials}
            </div>
            <div className="overflow-hidden">
              <p className="text-white text-xs font-medium truncate">{session?.user?.name || 'Student'}</p>
              <p className="text-slate-500 text-xs truncate">{session?.user?.email || ''}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
