import { useState, useEffect, useRef, useCallback } from "react";

// ============================================================
// UTILITY HOOKS
// ============================================================
function useToast() {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((msg, type = "success") => {
    const id = Date.now();
    setToasts((p) => [...p, { id, msg, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  }, []);
  return { toasts, addToast };
}

function useAnimatedCounter(target, duration = 1500) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

// ============================================================
// REUSABLE COMPONENTS
// ============================================================

function ToastContainer({ toasts }) {
  const icons = { success: "✓", error: "✕", info: "ℹ", warning: "⚠" };
  const colors = {
    success: "border-emerald-500 bg-emerald-500/10 text-emerald-400",
    error: "border-red-500 bg-red-500/10 text-red-400",
    info: "border-cyan-500 bg-cyan-500/10 text-cyan-400",
    warning: "border-amber-500 bg-amber-500/10 text-amber-400",
  };
  return (
    <div style={{ position: "fixed", top: "16px", right: "16px", zIndex: 9999, display: "flex", flexDirection: "column", gap: "8px" }}>
      {toasts.map((t) => (
        <div key={t.id} className={`flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-xl shadow-2xl font-medium text-sm ${colors[t.type]}`}
          style={{ animation: "slideIn 0.3s ease" }}>
          <span className="text-lg">{icons[t.type]}</span>{t.msg}
        </div>
      ))}
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", className = "", disabled = false, size = "md" }) {
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-5 py-2.5 text-sm", lg: "px-7 py-3.5 text-base" };
  const variants = {
    primary: "bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20",
    secondary: "bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20",
    danger: "bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-400 hover:to-rose-500",
    success: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:from-emerald-400 hover:to-teal-500 shadow-lg shadow-emerald-500/20",
    purple: "bg-gradient-to-r from-violet-600 to-purple-700 text-white hover:from-violet-500 hover:to-purple-600 shadow-lg shadow-violet-500/20",
    ghost: "text-slate-400 hover:text-slate-200 hover:bg-white/5",
  };
  return (
    <button onClick={onClick} disabled={disabled}
      className={`${sizes[size]} ${variants[variant]} rounded-xl font-semibold transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}>
      {children}
    </button>
  );
}

function Card({ children, className = "", glow = false, onClick }) {
  return (
    <div onClick={onClick}
      className={`rounded-2xl border border-white/5 backdrop-blur-sm transition-all duration-300 ${glow ? "shadow-lg shadow-cyan-500/10 border-cyan-500/20 hover:shadow-cyan-500/20" : "hover:border-white/10"} ${onClick ? "cursor-pointer" : ""} ${className}`}
      style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)" }}>
      {children}
    </div>
  );
}

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-[#111827] shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-100">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/5 text-slate-400 hover:text-slate-200 hover:bg-white/10 transition-all flex items-center justify-center">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Skeleton({ className = "", style = {} }) {
  return <div className={`rounded-xl ${className}`} style={{ background: "rgba(255,255,255,0.05)", animation: "pulse 2s ease infinite", ...style }} />;
}

function Badge({ children, color = "cyan" }) {
  const colors = {
    cyan: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    green: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    orange: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    red: "bg-red-500/10 text-red-400 border-red-500/20",
    purple: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${colors[color]}`}>{children}</span>;
}

function DiffBadge({ diff }) {
  const map = { Easy: "green", Medium: "orange", Hard: "red" };
  return <Badge color={map[diff]}>{diff}</Badge>;
}

function ProgressRing({ value, max, size = 80, color = "#00D4FF", label }) {
  const r = (size - 12) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (value / max) * c;
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s ease" }} />
      </svg>
      <span className="text-xs text-slate-400">{label}</span>
    </div>
  );
}

function MiniBarChart({ data, color = "#00D4FF" }) {
  const max = Math.max(...data.map((d) => d.v));
  return (
    <div className="flex items-end gap-1" style={{ height: "48px" }}>
      {data.map((d, i) => (
        <div key={i} className="flex-1 rounded-sm transition-all duration-700"
          style={{ height: `${(d.v / max) * 40}px`, background: color, opacity: 0.4 + (i / data.length) * 0.6 }} />
      ))}
    </div>
  );
}

// ============================================================
// DATA
// ============================================================
const QUESTIONS = [
  { id: 1, title: "Two Sum", diff: "Easy", tags: ["Array", "Hash Map"], solved: true, acceptance: "49.1%", time: "O(n)", submissions: "14.2M" },
  { id: 2, title: "Longest Substring Without Repeating Characters", diff: "Medium", tags: ["Sliding Window", "String"], solved: true, acceptance: "33.8%", time: "O(n)", submissions: "9.8M" },
  { id: 3, title: "Median of Two Sorted Arrays", diff: "Hard", tags: ["Binary Search", "Array"], solved: false, acceptance: "37.5%", time: "O(log n)", submissions: "5.2M" },
  { id: 4, title: "Valid Parentheses", diff: "Easy", tags: ["Stack", "String"], solved: true, acceptance: "40.9%", time: "O(n)", submissions: "12.1M" },
  { id: 5, title: "Merge K Sorted Lists", diff: "Hard", tags: ["Heap", "Linked List"], solved: false, acceptance: "47.2%", time: "O(n log k)", submissions: "3.9M" },
  { id: 6, title: "Maximum Subarray", diff: "Medium", tags: ["DP", "Divide & Conquer"], solved: true, acceptance: "50.1%", time: "O(n)", submissions: "11.4M" },
  { id: 7, title: "Binary Tree Level Order Traversal", diff: "Medium", tags: ["BFS", "Tree"], solved: false, acceptance: "65.3%", time: "O(n)", submissions: "4.7M" },
  { id: 8, title: "Trapping Rain Water", diff: "Hard", tags: ["Two Pointer", "Stack"], solved: false, acceptance: "60.4%", time: "O(n)", submissions: "6.1M" },
  { id: 9, title: "Climbing Stairs", diff: "Easy", tags: ["DP", "Math"], solved: true, acceptance: "52.5%", time: "O(n)", submissions: "10.3M" },
  { id: 10, title: "Word Search II", diff: "Hard", tags: ["Trie", "Backtracking"], solved: false, acceptance: "38.7%", time: "O(m·n·4^L)", submissions: "2.8M" },
];

const LEADERBOARD = [
  { rank: 1, name: "AlgoMaster_X", score: 9840, solved: 312, streak: 89, country: "🇺🇸", badge: "🏆" },
  { rank: 2, name: "CodeNinja_JP", score: 9210, solved: 298, streak: 72, country: "🇯🇵", badge: "🥈" },
  { rank: 3, name: "ByteWizard", score: 8760, solved: 284, streak: 65, country: "🇩🇪", badge: "🥉" },
  { rank: 4, name: "StackOverflow_Pro", score: 8340, solved: 271, streak: 58, country: "🇮🇳", badge: "⭐" },
  { rank: 5, name: "RecursiveRachel", score: 7920, solved: 259, streak: 44, country: "🇬🇧", badge: "⭐" },
  { rank: 6, name: "DynamicDev42", score: 7540, solved: 248, streak: 37, country: "🇧🇷", badge: "⭐" },
  { rank: 7, name: "NeuralNomad", score: 7180, solved: 236, streak: 31, country: "🇰🇷", badge: "⭐" },
  { rank: 8, name: "GraphGuru", score: 6850, solved: 225, streak: 28, country: "🇨🇦", badge: "⭐" },
  { rank: 9, name: "PivotTablePete", score: 6490, solved: 214, streak: 22, country: "🇫🇷", badge: "⭐" },
  { rank: 10, name: "you", score: 5120, solved: 178, streak: 14, country: "🇮🇳", badge: "🔥", isUser: true },
];

const INTERVIEW_QUESTIONS = [
  { id: 1, cat: "System Design", q: "Design a URL shortener like bit.ly. Walk me through your architecture decisions.", level: "Senior", time: "45 min" },
  { id: 2, cat: "Behavioral", q: "Tell me about a time you had to make a difficult technical decision with incomplete information.", level: "All", time: "10 min" },
  { id: 3, cat: "System Design", q: "How would you design Twitter's trending topics feature at scale?", level: "Senior", time: "45 min" },
  { id: 4, cat: "Technical", q: "Explain the difference between process and thread. When would you use each?", level: "Mid", time: "15 min" },
  { id: 5, cat: "Behavioral", q: "Describe a situation where you disagreed with your team lead. How did you handle it?", level: "All", time: "10 min" },
  { id: 6, cat: "Technical", q: "What happens when you type a URL in the browser? Be as detailed as possible.", level: "All", time: "20 min" },
];

const SUBMISSIONS = [
  { q: "Two Sum", lang: "Python", status: "Accepted", time: "48ms", mem: "16.8MB", ago: "2h ago" },
  { q: "Valid Parentheses", lang: "JavaScript", status: "Accepted", time: "52ms", mem: "14.2MB", ago: "5h ago" },
  { q: "Maximum Subarray", lang: "Python", status: "Wrong Answer", time: "—", mem: "—", ago: "1d ago" },
  { q: "Climbing Stairs", lang: "Java", status: "Accepted", time: "1ms", mem: "40.5MB", ago: "2d ago" },
  { q: "Maximum Subarray", lang: "Python", status: "Accepted", time: "64ms", mem: "17.1MB", ago: "2d ago" },
];

const CODE_TEMPLATE = `def two_sum(nums, target):
    """
    Given an array of integers nums and an integer target,
    return indices of the two numbers that add up to target.

    Time Complexity: O(n)
    Space Complexity: O(n)
    """
    seen = {}

    for i, num in enumerate(nums):
        complement = target - num

        if complement in seen:
            return [seen[complement], i]

        seen[num] = i

    return []


# Test cases
print(two_sum([2, 7, 11, 15], 9))   # Expected: [0, 1]
print(two_sum([3, 2, 4], 6))        # Expected: [1, 2]
print(two_sum([3, 3], 6))           # Expected: [0, 1]
`;

// ============================================================
// SIDEBAR
// ============================================================
const navItems = [
  { id: "dashboard", icon: "⊞", label: "Dashboard" },
  { id: "questions", icon: "≡", label: "Problems" },
  { id: "editor", icon: "⟨/⟩", label: "Editor" },
  { id: "interview", icon: "◎", label: "Interview" },
  { id: "leaderboard", icon: "◈", label: "Leaderboard" },
];

function Sidebar({ page, setPage, collapsed, setCollapsed }) {
  return (
    <div className="flex flex-col h-full border-r border-white/5 transition-all duration-300 flex-shrink-0"
      style={{ width: collapsed ? "64px" : "220px", background: "linear-gradient(180deg, #0D1120 0%, #0A0E1A 100%)" }}>
      <div className="flex items-center gap-3 px-4 border-b border-white/5 flex-shrink-0" style={{ minHeight: "64px" }}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0"
          style={{ background: "linear-gradient(135deg, #00D4FF, #3B82F6)" }}>AI</div>
        {!collapsed && <span className="font-black text-sm text-white tracking-wide whitespace-nowrap">CodeForge<span style={{ color: "#00D4FF" }}>.ai</span></span>}
      </div>
      <nav className="flex-1 px-2 py-4 flex flex-col gap-1">
        {navItems.map((item) => (
          <button key={item.id} onClick={() => setPage(item.id)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 w-full"
            style={page === item.id
              ? { background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", color: "#00D4FF" }
              : { border: "1px solid transparent", color: "#64748b" }}>
            <span className="text-lg w-5 text-center flex-shrink-0">{item.icon}</span>
            {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
            {!collapsed && page === item.id && <div className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: "#00D4FF" }} />}
          </button>
        ))}
      </nav>
      <div className="p-3 border-t border-white/5">
        <button onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-all text-sm">
          {collapsed ? "▶" : "◀"}
        </button>
      </div>
    </div>
  );
}

// ============================================================
// NAVBAR
// ============================================================
function Navbar({ page, addToast }) {
  const [ddOpen, setDdOpen] = useState(false);
  const titles = { dashboard: "Dashboard", questions: "Problem Set", editor: "Code Editor", interview: "Interview Practice", leaderboard: "Leaderboard" };
  return (
    <div className="flex items-center justify-between px-6 border-b border-white/5 flex-shrink-0"
      style={{ minHeight: "64px", background: "rgba(10,14,26,0.9)", backdropFilter: "blur(20px)" }}>
      <div>
        <h1 className="font-bold text-slate-100 text-lg">{titles[page]}</h1>
        <p className="text-xs text-slate-500">CodeForge AI Platform</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border"
          style={{ background: "rgba(245,158,11,0.08)", borderColor: "rgba(245,158,11,0.2)" }}>
          <span>🔥</span>
          <span className="text-sm font-bold" style={{ color: "#F59E0B" }}>14</span>
          <span className="text-xs" style={{ color: "rgba(245,158,11,0.5)" }}>streak</span>
        </div>
        <button onClick={() => addToast("No new notifications", "info")}
          className="relative w-9 h-9 rounded-xl flex items-center justify-center transition-all text-slate-400 hover:text-slate-200"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.05)" }}>
          🔔
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
        </button>
        <div className="relative">
          <button onClick={() => setDdOpen(!ddOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.05)" }}>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white"
              style={{ background: "linear-gradient(135deg, #7C3AED, #00D4FF)" }}>YU</div>
            <span className="text-sm text-slate-300 font-medium">you</span>
            <span className="text-slate-500 text-xs">{ddOpen ? "▲" : "▼"}</span>
          </button>
          {ddOpen && (
            <div className="absolute right-0 top-12 w-52 rounded-2xl border border-white/10 shadow-2xl py-2"
              style={{ background: "#111827", zIndex: 100 }}>
              {[["👤", "Profile"], ["⚙️", "Settings"], ["🎯", "Submissions"], ["🏅", "Achievements"]].map(([icon, label]) => (
                <button key={label} onClick={() => { addToast(`Opening ${label}`, "info"); setDdOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:text-slate-100 hover:bg-white/5 transition-all">
                  <span>{icon}</span>{label}
                </button>
              ))}
              <div className="h-px bg-white/5 my-1" />
              <button onClick={() => addToast("Logged out!", "info")}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-all">
                🚪 Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// SHARED AUTH LEFT PANEL
// ============================================================
function AuthLeftPanel() {
  return (
    <div className="hidden lg:flex flex-1 flex-col justify-center p-16 relative overflow-hidden">
      <div className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 30% 50%, rgba(124,58,237,0.15) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(0,212,255,0.1) 0%, transparent 50%)" }} />
      <div className="absolute inset-0 opacity-5"
        style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
      <div className="relative">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white"
            style={{ background: "linear-gradient(135deg, #00D4FF, #3B82F6)" }}>AI</div>
          <span className="font-black text-xl text-white">CodeForge<span style={{ color: "#00D4FF" }}>.ai</span></span>
        </div>
        <h2 className="text-5xl font-black text-white mb-4 leading-tight">
          Master Coding<br />
          <span style={{ background: "linear-gradient(135deg, #00D4FF, #7C3AED)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            with AI Feedback
          </span>
        </h2>
        <p className="text-slate-400 text-lg mb-10 leading-relaxed max-w-md">
          Practice 1,200+ curated problems, ace FAANG interviews, and get instant AI code reviews.
        </p>
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[["1,200+", "Problems"], ["50K+", "Users"], ["98%", "Hire Rate"]].map(([v, l]) => (
            <div key={l} className="rounded-2xl border border-white/5 p-4 text-center"
              style={{ background: "rgba(255,255,255,0.03)" }}>
              <div className="text-2xl font-black" style={{ color: "#00D4FF" }}>{v}</div>
              <div className="text-xs text-slate-500 mt-1">{l}</div>
            </div>
          ))}
        </div>
        {/* Feature list */}
        <div className="space-y-3">
          {[
            ["⚡", "Real-time AI code review & feedback"],
            ["🏆", "Compete on global leaderboards"],
            ["🎯", "Mock interviews with scoring"],
            ["📊", "Track your progress with analytics"],
          ].map(([icon, text]) => (
            <div key={text} className="flex items-center gap-3">
              <span className="text-lg">{icon}</span>
              <span className="text-slate-400 text-sm">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// LOGIN PAGE
// ============================================================
function LoginPage({ onLogin, onGoRegister }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = () => {
    setError("");
    if (!email || !pass) { setError("Please fill in all fields."); return; }
    if (!email.includes("@")) { setError("Please enter a valid email address."); return; }
    if (pass.length < 6) { setError("Password must be at least 6 characters."); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(); }, 1200);
  };

  return (
    <div className="min-h-screen flex" style={{ background: "#0A0E1A" }}>
      <AuthLeftPanel />
      {/* Right panel */}
      <div className="w-full lg:w-96 xl:w-[480px] flex flex-col justify-center p-8 lg:p-12 border-l border-white/5">
        <div className="max-w-sm mx-auto w-full">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-white text-sm"
              style={{ background: "linear-gradient(135deg, #00D4FF, #3B82F6)" }}>AI</div>
            <span className="font-black text-lg text-white">CodeForge<span style={{ color: "#00D4FF" }}>.ai</span></span>
          </div>

          {/* Tab switcher */}
          <div className="flex rounded-xl p-1 mb-8" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <div className="flex-1 py-2 rounded-lg text-sm font-bold text-center text-white"
              style={{ background: "linear-gradient(135deg, #00D4FF22, #3B82F622)", border: "1px solid rgba(0,212,255,0.2)" }}>
              Sign In
            </div>
            <button onClick={onGoRegister} className="flex-1 py-2 rounded-lg text-sm font-semibold text-center text-slate-500 hover:text-slate-300 transition-all">
              Register
            </button>
          </div>

          <h3 className="text-2xl font-black text-slate-100 mb-1">Welcome back</h3>
          <p className="text-slate-500 mb-6 text-sm">Sign in to continue your coding journey</p>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm text-red-400 border border-red-500/20" style={{ background: "rgba(239,68,68,0.08)" }}>
              ⚠ {error}
            </div>
          )}

          <div className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                className="w-full px-4 py-3 rounded-xl text-slate-100 text-sm focus:outline-none transition-all"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
                placeholder="you@company.com" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Password</label>
              <input value={pass} onChange={(e) => setPass(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                type="password"
                className="w-full px-4 py-3 rounded-xl text-slate-100 text-sm focus:outline-none transition-all"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
                placeholder="••••••••" />
            </div>
            <div className="flex justify-end">
              <button className="text-xs font-semibold transition-colors" style={{ color: "#00D4FF" }}>Forgot password?</button>
            </div>
            <button onClick={handleSubmit} disabled={loading}
              className="w-full py-3.5 rounded-xl text-white font-bold transition-all active:scale-95 disabled:opacity-70 text-sm"
              style={{ background: "linear-gradient(135deg, #00D4FF, #3B82F6)", boxShadow: "0 8px 32px rgba(0,212,255,0.2)" }}>
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-xs text-slate-600">or continue with</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[["🐙", "GitHub"], ["G", "Google"]].map(([icon, name]) => (
              <button key={name} onClick={handleSubmit}
                className="flex items-center justify-center gap-2 py-3 rounded-xl text-slate-300 transition-all text-sm font-medium hover:bg-white/8"
                style={{ border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)" }}>
                <span>{icon}</span>{name}
              </button>
            ))}
          </div>
          <p className="text-center text-slate-600 text-sm mt-6">
            New to CodeForge?{" "}
            <button onClick={onGoRegister} className="font-semibold transition-colors" style={{ color: "#00D4FF" }}>
              Create free account →
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// REGISTER PAGE
// ============================================================
function RegisterPage({ onRegister, onGoLogin }) {
  const [form, setForm] = useState({ name: "", username: "", email: "", pass: "", confirm: "", role: "Student" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [agree, setAgree] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = () => {
    setError("");
    if (!form.name || !form.username || !form.email || !form.pass || !form.confirm) {
      setError("Please fill in all required fields."); return;
    }
    if (!form.email.includes("@")) { setError("Please enter a valid email address."); return; }
    if (form.username.length < 3) { setError("Username must be at least 3 characters."); return; }
    if (form.pass.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (form.pass !== form.confirm) { setError("Passwords do not match."); return; }
    if (!agree) { setError("Please agree to the Terms of Service."); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); onRegister(); }, 1500);
  };

  const inputStyle = { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" };
  const labelClass = "text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block";
  const inputClass = "w-full px-4 py-3 rounded-xl text-slate-100 text-sm focus:outline-none transition-all";

  return (
    <div className="min-h-screen flex" style={{ background: "#0A0E1A" }}>
      <AuthLeftPanel />
      {/* Right panel */}
      <div className="w-full lg:w-96 xl:w-[480px] flex flex-col justify-center p-8 lg:p-12 border-l border-white/5 overflow-y-auto">
        <div className="max-w-sm mx-auto w-full py-8">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-white text-sm"
              style={{ background: "linear-gradient(135deg, #00D4FF, #3B82F6)" }}>AI</div>
            <span className="font-black text-lg text-white">CodeForge<span style={{ color: "#00D4FF" }}>.ai</span></span>
          </div>

          {/* Tab switcher */}
          <div className="flex rounded-xl p-1 mb-8" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <button onClick={onGoLogin} className="flex-1 py-2 rounded-lg text-sm font-semibold text-center text-slate-500 hover:text-slate-300 transition-all">
              Sign In
            </button>
            <div className="flex-1 py-2 rounded-lg text-sm font-bold text-center text-white"
              style={{ background: "linear-gradient(135deg, #7C3AED22, #A855F722)", border: "1px solid rgba(124,58,237,0.2)" }}>
              Register
            </div>
          </div>

          <h3 className="text-2xl font-black text-slate-100 mb-1">Create account</h3>
          <p className="text-slate-500 mb-6 text-sm">Join 50,000+ developers leveling up their skills</p>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm text-red-400 border border-red-500/20" style={{ background: "rgba(239,68,68,0.08)" }}>
              ⚠ {error}
            </div>
          )}

          <div className="flex flex-col gap-4">
            {/* Full Name */}
            <div>
              <label className={labelClass}>Full Name <span className="text-red-400">*</span></label>
              <input value={form.name} onChange={set("name")}
                className={inputClass} style={inputStyle} placeholder="John Doe" />
            </div>

            {/* Username */}
            <div>
              <label className={labelClass}>Username <span className="text-red-400">*</span></label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm">@</span>
                <input value={form.username} onChange={set("username")}
                  className={`${inputClass} pl-8`} style={inputStyle} placeholder="codegod42" />
              </div>
              {form.username.length >= 3 && (
                <p className="text-xs text-emerald-400 mt-1">✓ Username available</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className={labelClass}>Email <span className="text-red-400">*</span></label>
              <input value={form.email} onChange={set("email")} type="email"
                className={inputClass} style={inputStyle} placeholder="you@company.com" />
            </div>

            {/* Role */}
            <div>
              <label className={labelClass}>I am a</label>
              <div className="grid grid-cols-3 gap-2">
                {["Student", "Developer", "Interviewer"].map((r) => (
                  <button key={r} onClick={() => setForm(f => ({ ...f, role: r }))}
                    className="py-2.5 rounded-xl text-xs font-semibold transition-all"
                    style={form.role === r
                      ? { background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.3)", color: "#00D4FF" }
                      : { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", color: "#64748b" }}>
                    {r === "Student" ? "🎓" : r === "Developer" ? "💻" : "🏢"} {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Password */}
            <div>
              <label className={labelClass}>Password <span className="text-red-400">*</span></label>
              <input value={form.pass} onChange={set("pass")} type="password"
                className={inputClass} style={inputStyle} placeholder="Min. 6 characters" />
              {/* Strength bar */}
              {form.pass.length > 0 && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[1,2,3,4].map((i) => (
                      <div key={i} className="flex-1 h-1 rounded-full transition-all duration-300"
                        style={{ background: form.pass.length >= i * 3
                          ? i <= 1 ? "#EF4444" : i <= 2 ? "#F59E0B" : i <= 3 ? "#3B82F6" : "#10B981"
                          : "rgba(255,255,255,0.08)" }} />
                    ))}
                  </div>
                  <p className="text-xs mt-1" style={{ color: form.pass.length < 4 ? "#EF4444" : form.pass.length < 7 ? "#F59E0B" : form.pass.length < 10 ? "#3B82F6" : "#10B981" }}>
                    {form.pass.length < 4 ? "Weak" : form.pass.length < 7 ? "Fair" : form.pass.length < 10 ? "Good" : "Strong"} password
                  </p>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className={labelClass}>Confirm Password <span className="text-red-400">*</span></label>
              <input value={form.confirm} onChange={set("confirm")} type="password"
                className={inputClass} style={inputStyle} placeholder="Re-enter password" />
              {form.confirm.length > 0 && (
                <p className={`text-xs mt-1 ${form.pass === form.confirm ? "text-emerald-400" : "text-red-400"}`}>
                  {form.pass === form.confirm ? "✓ Passwords match" : "✕ Passwords don't match"}
                </p>
              )}
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3">
              <button onClick={() => setAgree(!agree)}
                className="mt-0.5 w-5 h-5 rounded-md flex-shrink-0 flex items-center justify-center transition-all"
                style={agree
                  ? { background: "linear-gradient(135deg, #00D4FF, #3B82F6)", border: "none" }
                  : { background: "transparent", border: "1px solid rgba(255,255,255,0.2)" }}>
                {agree && <span className="text-white text-xs font-bold">✓</span>}
              </button>
              <p className="text-xs text-slate-500 leading-relaxed">
                I agree to the{" "}
                <button className="font-semibold" style={{ color: "#00D4FF" }}>Terms of Service</button>
                {" "}and{" "}
                <button className="font-semibold" style={{ color: "#00D4FF" }}>Privacy Policy</button>
              </p>
            </div>

            <button onClick={handleSubmit} disabled={loading}
              className="w-full py-3.5 rounded-xl text-white font-bold transition-all active:scale-95 disabled:opacity-70 text-sm"
              style={{ background: "linear-gradient(135deg, #7C3AED, #A855F7)", boxShadow: "0 8px 32px rgba(124,58,237,0.25)" }}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.2" /><path d="M12 2a10 10 0 0 1 10 10" />
                  </svg>
                  Creating account...
                </span>
              ) : "Create Account →"}
            </button>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-xs text-slate-600">or sign up with</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[["🐙", "GitHub"], ["G", "Google"]].map(([icon, name]) => (
              <button key={name} onClick={handleSubmit}
                className="flex items-center justify-center gap-2 py-3 rounded-xl text-slate-300 transition-all text-sm font-medium hover:bg-white/8"
                style={{ border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)" }}>
                <span>{icon}</span>{name}
              </button>
            ))}
          </div>
          <p className="text-center text-slate-600 text-sm mt-6">
            Already have an account?{" "}
            <button onClick={onGoLogin} className="font-semibold transition-colors" style={{ color: "#00D4FF" }}>
              Sign in →
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// DASHBOARD PAGE
// ============================================================
function DashboardPage({ addToast, setPage }) {
  const [loading, setLoading] = useState(true);
  const solved = useAnimatedCounter(178);
  const score = useAnimatedCounter(5120);
  const rank = useAnimatedCounter(892);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(t);
  }, []);

  const activityData = [
    { v: 2 }, { v: 5 }, { v: 3 }, { v: 8 }, { v: 4 }, { v: 7 },
    { v: 12 }, { v: 6 }, { v: 9 }, { v: 11 }, { v: 5 }, { v: 8 },
  ];

  if (loading) return (
    <div className="p-6 space-y-4">
      <div className="grid grid-cols-3 gap-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28" />)}</div>
      <div className="grid grid-cols-3 gap-4">
        <Skeleton className="h-56 col-span-2" />
        <Skeleton className="h-56" />
      </div>
      <Skeleton className="h-48" />
    </div>
  );

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-100">
            Good morning, <span style={{ color: "#00D4FF" }}>you</span> 👋
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">You're on a 14-day streak. Keep it up!</p>
        </div>
        <Btn onClick={() => setPage("questions")} variant="primary" size="sm">Solve a Problem →</Btn>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Problems Solved", value: solved, pct: 14.8, color: "#00D4FF", icon: "✓", sub: "14.8% completion", total: 1200 },
          { label: "Total Score", value: score.toLocaleString(), color: "#10B981", icon: "◈", sub: "Top 15% globally" },
          { label: "Global Rank", value: `#${rank}`, color: "#7C3AED", icon: "⬆", sub: "↑ 43 this week" },
        ].map((s) => (
          <Card key={s.label} glow className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{s.label}</p>
                <p className="text-3xl font-black mt-1" style={{ color: s.color }}>{s.value}</p>
                <p className="text-xs text-slate-500 mt-1">{s.sub}</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                style={{ background: s.color + "15" }}>
                <span style={{ color: s.color }}>{s.icon}</span>
              </div>
            </div>
            {s.total && (
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                <div className="h-full rounded-full" style={{ width: `${s.pct}%`, background: s.color, transition: "width 1s ease" }} />
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5 lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-300 mb-4">Submissions Activity (Last 12 Weeks)</h3>
          <MiniBarChart data={activityData} color="#00D4FF" />
          <div className="flex mt-2">
            {["W1","W2","W3","W4","W5","W6","W7","W8","W9","W10","W11","W12"].map((d) => (
              <span key={d} className="text-xs text-slate-700 flex-1 text-center">{d}</span>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="text-sm font-bold text-slate-300 mb-4">Difficulty Breakdown</h3>
          <div className="flex justify-around items-center mb-4">
            <ProgressRing value={98} max={100} size={68} color="#10B981" label="Easy" />
            <ProgressRing value={63} max={100} size={68} color="#F59E0B" label="Medium" />
            <ProgressRing value={17} max={100} size={68} color="#EF4444" label="Hard" />
          </div>
          {[["Easy", 98, "#10B981"], ["Medium", 63, "#F59E0B"], ["Hard", 17, "#EF4444"]].map(([l, v, c]) => (
            <div key={l} className="flex items-center gap-2 mb-2 text-xs">
              <span className="text-slate-500 w-14">{l}</span>
              <div className="flex-1 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.05)" }}>
                <div className="h-full rounded-full" style={{ width: `${v}%`, background: c }} />
              </div>
              <span className="text-slate-400 font-semibold w-6 text-right">{v}</span>
            </div>
          ))}
        </Card>
      </div>

      {/* Submissions */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-300">Recent Submissions</h3>
          <Btn variant="ghost" size="sm">View All</Btn>
        </div>
        <div className="space-y-2">
          {SUBMISSIONS.map((s, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3 rounded-xl transition-all border border-transparent hover:border-white/5"
              style={{ background: "rgba(255,255,255,0.02)" }}>
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${s.status === "Accepted" ? "bg-emerald-500" : "bg-red-500"}`} />
              <span className="text-sm text-slate-200 font-medium flex-1">{s.q}</span>
              <Badge color={s.status === "Accepted" ? "green" : "red"}>{s.status}</Badge>
              <span className="text-xs text-slate-500 hidden md:block">{s.lang}</span>
              <span className="text-xs text-slate-500 hidden md:block">{s.time}</span>
              <span className="text-xs text-slate-600">{s.ago}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { icon: "⚡", label: "Daily Challenge", desc: "1 remaining", color: "#F59E0B", page: "editor" },
          { icon: "◎", label: "Mock Interview", desc: "45 min session", color: "#7C3AED", page: "interview" },
          { icon: "◈", label: "Leaderboard", desc: "Rank #892", color: "#00D4FF", page: "leaderboard" },
          { icon: "≡", label: "Problem Set", desc: "1022 unsolved", color: "#10B981", page: "questions" },
        ].map((a) => (
          <Card key={a.label} onClick={() => setPage(a.page)} className="p-4 hover:border-white/10">
            <div className="text-2xl mb-2" style={{ color: a.color }}>{a.icon}</div>
            <p className="text-sm font-bold text-slate-200">{a.label}</p>
            <p className="text-xs text-slate-500 mt-0.5">{a.desc}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// QUESTIONS PAGE
// ============================================================
function QuestionsPage({ setPage, setSelectedQ }) {
  const [search, setSearch] = useState("");
  const [diff, setDiff] = useState("All");
  const [tag, setTag] = useState("All");
  const [status, setStatus] = useState("All");

  const tags = ["All", "Array", "String", "DP", "Tree", "Graph", "Two Pointer", "Binary Search", "Stack"];

  const filtered = QUESTIONS.filter((q) => {
    const matchSearch = q.title.toLowerCase().includes(search.toLowerCase());
    const matchDiff = diff === "All" || q.diff === diff;
    const matchTag = tag === "All" || q.tags.some(t => t.toLowerCase().includes(tag.toLowerCase()));
    const matchStatus = status === "All" || (status === "Solved" ? q.solved : !q.solved);
    return matchSearch && matchDiff && matchTag && matchStatus;
  });

  return (
    <div className="p-6 h-full flex flex-col gap-4 overflow-hidden">
      <Card className="p-4 flex-shrink-0">
        <div className="flex flex-col md:flex-row gap-3">
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl text-slate-100 text-sm focus:outline-none"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
            placeholder="🔍  Search problems..." />
          <div className="flex gap-2 flex-wrap">
            {["All", "Easy", "Medium", "Hard"].map((d) => (
              <button key={d} onClick={() => setDiff(d)}
                className="px-3 py-2 rounded-xl text-xs font-semibold transition-all"
                style={diff === d
                  ? { background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.3)", color: "#00D4FF" }
                  : { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", color: "#64748b" }}>
                {d}
              </button>
            ))}
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 rounded-xl text-slate-300 text-sm focus:outline-none"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <option value="All">All Status</option>
            <option value="Solved">Solved</option>
            <option value="Unsolved">Unsolved</option>
          </select>
        </div>
        <div className="flex gap-2 mt-3 flex-wrap">
          {tags.map((t) => (
            <button key={t} onClick={() => setTag(t)}
              className="px-3 py-1 rounded-full text-xs font-medium transition-all"
              style={tag === t
                ? { background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)", color: "#A78BFA" }
                : { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", color: "#475569" }}>
              {t}
            </button>
          ))}
        </div>
      </Card>

      <div className="flex gap-4 text-sm flex-shrink-0">
        <span className="text-slate-500">Showing <span className="text-slate-200 font-semibold">{filtered.length}</span> problems</span>
        <span className="text-emerald-400">✓ {QUESTIONS.filter(q => q.solved).length} solved</span>
        <span className="text-slate-500">{QUESTIONS.filter(q => !q.solved).length} remaining</span>
      </div>

      <Card className="flex-1 overflow-hidden">
        <div className="overflow-auto h-full">
          <table className="w-full">
            <thead className="sticky top-0"
              style={{ background: "#0F1628", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <tr className="text-xs text-slate-500 uppercase tracking-wider">
                <th className="text-left px-5 py-3 font-semibold">#</th>
                <th className="text-left px-5 py-3 font-semibold">Title</th>
                <th className="text-left px-5 py-3 font-semibold hidden md:table-cell">Tags</th>
                <th className="text-left px-5 py-3 font-semibold">Difficulty</th>
                <th className="text-left px-5 py-3 font-semibold hidden lg:table-cell">Acceptance</th>
                <th className="text-left px-5 py-3 font-semibold hidden lg:table-cell">Complexity</th>
                <th className="text-center px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((q) => (
                <tr key={q.id}
                  onClick={() => { setSelectedQ(q); setPage("editor"); }}
                  className="transition-all cursor-pointer group"
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td className="px-5 py-3.5 text-slate-600 text-sm">{q.id}</td>
                  <td className="px-5 py-3.5">
                    <span className="text-sm text-slate-200 font-medium group-hover:text-cyan-400 transition-colors">{q.title}</span>
                  </td>
                  <td className="px-5 py-3.5 hidden md:table-cell">
                    <div className="flex gap-1 flex-wrap">{q.tags.map(t => <Badge key={t} color="purple">{t}</Badge>)}</div>
                  </td>
                  <td className="px-5 py-3.5"><DiffBadge diff={q.diff} /></td>
                  <td className="px-5 py-3.5 text-slate-500 text-sm hidden lg:table-cell">{q.acceptance}</td>
                  <td className="px-5 py-3.5 text-slate-500 text-xs font-mono hidden lg:table-cell">{q.time}</td>
                  <td className="px-5 py-3.5 text-center">
                    {q.solved ? <span className="text-emerald-400">✓</span> : <span className="text-slate-700">○</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ============================================================
// CODE EDITOR PAGE
// ============================================================
function CodeEditorPage({ question, addToast }) {
  const q = question || QUESTIONS[0];
  const [code, setCode] = useState(CODE_TEMPLATE);
  const [lang, setLang] = useState("Python");
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [output, setOutput] = useState(null);
  const [activeTab, setActiveTab] = useState("description");
  const [aiPanel, setAiPanel] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const [aiFeedback, setAiFeedback] = useState(null);
  const textareaRef = useRef(null);

  const handleRun = () => {
    setRunning(true); setOutput(null);
    setTimeout(() => {
      setRunning(false);
      setOutput({ status: "success", results: [
        { test: "two_sum([2,7,11,15], 9)", got: "[0, 1]", passed: true, ms: "12ms" },
        { test: "two_sum([3,2,4], 6)", got: "[1, 2]", passed: true, ms: "8ms" },
        { test: "two_sum([3,3], 6)", got: "[0, 1]", passed: true, ms: "9ms" },
      ]});
      addToast("All 3 test cases passed!", "success");
    }, 1400);
  };

  const handleSubmit = () => {
    setSubmitting(true); setOutput(null);
    setTimeout(() => {
      setSubmitting(false);
      setOutput({ status: "accepted", runtime: "48ms", memory: "16.8MB", runtimePct: 89, memoryPct: 74,
        results: [{ test: "All 57 test cases", got: "All Passed", passed: true, ms: "48ms" }],
      });
      addToast("🎉 Solution Accepted! +150 points", "success");
    }, 2000);
  };

  const handleAIReview = () => {
    setAiPanel(true); setAiThinking(true); setAiFeedback(null);
    setTimeout(() => {
      setAiThinking(false);
      setAiFeedback([
        { icon: "✅", color: "#10B981", text: "Great approach using a hash map! Your solution achieves optimal O(n) time complexity with O(n) space." },
        { icon: "💡", color: "#F59E0B", text: "Consider adding input validation for edge cases like empty arrays or null inputs." },
        { icon: "🔍", color: "#00D4FF", text: "Code Quality: Variable naming is clear and readable. The docstring is well-structured." },
        { icon: "⚡", color: "#7C3AED", text: "Optimization: Your current solution is already optimal. No further improvements needed." },
        { icon: "🎯", color: "#EC4899", text: "Interview Tip: Mention you considered O(n²) brute force first, then optimized with a hash map." },
      ]);
    }, 2000);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = e.target.selectionStart;
      const newCode = code.substring(0, start) + "    " + code.substring(e.target.selectionEnd);
      setCode(newCode);
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 4;
        }
      }, 0);
    }
  };

  const keywords = new Set(["def", "return", "for", "in", "if", "import", "class", "print", "enumerate", "not", "and", "or", "None", "True", "False"]);
  const builtins = new Set(["range", "len", "dict", "list", "set", "map", "filter"]);

  const renderHighlightedCode = () => {
    return code.split("\n").map((line, li) => {
      const parts = [];
      let i = 0;
      while (i < line.length) {
        if (line[i] === "#") {
          parts.push(<span key={i} style={{ color: "#4B5563" }}>{line.slice(i)}</span>);
          break;
        }
        const wordMatch = line.slice(i).match(/^[a-zA-Z_]\w*/);
        if (wordMatch) {
          const word = wordMatch[0];
          const color = keywords.has(word) ? "#A78BFA" : builtins.has(word) ? "#38BDF8" : "#CBD5E1";
          parts.push(<span key={i} style={{ color }}>{word}</span>);
          i += word.length;
        } else if (line[i] === '"' || line[i] === "'") {
          const q2 = line[i]; let j = i + 1;
          while (j < line.length && line[j] !== q2) j++;
          parts.push(<span key={i} style={{ color: "#34D399" }}>{line.slice(i, j + 1)}</span>);
          i = j + 1;
        } else if (/\d/.test(line[i])) {
          const num = line.slice(i).match(/^\d+/)[0];
          parts.push(<span key={i} style={{ color: "#FB923C" }}>{num}</span>);
          i += num.length;
        } else {
          parts.push(<span key={i} style={{ color: "#64748B" }}>{line[i]}</span>);
          i++;
        }
      }
      return <div key={li} style={{ minHeight: "24px" }}>{parts.length > 0 ? parts : <span>&nbsp;</span>}</div>;
    });
  };

  return (
    <div className="flex h-full overflow-hidden" style={{ background: "#0A0E1A" }}>
      {/* Left: Problem */}
      <div className="flex-shrink-0 flex flex-col overflow-hidden border-r border-white/5" style={{ width: "320px" }}>
        <div className="flex border-b border-white/5 flex-shrink-0">
          {["description", "hints", "solutions"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className="flex-1 py-3 text-xs font-semibold capitalize transition-all"
              style={activeTab === tab ? { color: "#00D4FF", borderBottom: "2px solid #00D4FF" } : { color: "#475569" }}>
              {tab}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === "description" && (
            <>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-slate-400 text-sm font-bold">#{q.id}.</span>
                  <h2 className="text-slate-100 font-bold text-sm">{q.title}</h2>
                </div>
                <div className="flex gap-2 mb-4 flex-wrap">
                  <DiffBadge diff={q.diff} />
                  {q.tags.map(t => <Badge key={t} color="purple">{t}</Badge>)}
                </div>
              </div>
              <div className="text-slate-400 text-sm leading-relaxed space-y-3">
                <p>Given an array of integers <code className="text-cyan-400 px-1 rounded text-xs font-mono" style={{ background: "rgba(0,212,255,0.08)" }}>nums</code> and integer <code className="text-cyan-400 px-1 rounded text-xs font-mono" style={{ background: "rgba(0,212,255,0.08)" }}>target</code>, return indices of the two numbers such that they add up to target.</p>
                <p>You may assume each input has exactly one solution, and you may not use the same element twice.</p>
              </div>
              {[["Example 1", "nums = [2,7,11,15], target = 9", "[0,1]"],
                ["Example 2", "nums = [3,2,4], target = 6", "[1,2]"]].map(([ex, inp, out]) => (
                <div key={ex} className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                  <p className="text-xs font-bold text-slate-400 mb-2">{ex}</p>
                  <div className="font-mono text-xs space-y-1">
                    <div><span className="text-slate-500">Input: </span><span className="text-slate-200">{inp}</span></div>
                    <div><span className="text-slate-500">Output: </span><span className="text-emerald-400">{out}</span></div>
                  </div>
                </div>
              ))}
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400">Constraints:</p>
                {["2 ≤ nums.length ≤ 10⁴", "-10⁹ ≤ nums[i] ≤ 10⁹", "Exactly one valid answer exists"].map(c => (
                  <p key={c} className="text-xs text-slate-500 font-mono flex gap-2">
                    <span style={{ color: "#00D4FF" }}>•</span>{c}
                  </p>
                ))}
              </div>
            </>
          )}
          {activeTab === "hints" && (
            <div className="space-y-3">
              {["Try brute force first: check all pairs O(n²). Then think about how to reduce it.",
                "If you fix x, you need to find target-x efficiently. What data structure supports O(1) lookup?",
                "A hash map stores num→index. On each element, check if complement exists in the map."
              ].map((h, i) => (
                <div key={i} className="rounded-xl p-3" style={{ background: "rgba(245,158,11,0.05)", border: "1px solid rgba(245,158,11,0.15)" }}>
                  <p className="text-xs font-bold text-amber-400 mb-1">Hint {i + 1}</p>
                  <p className="text-xs text-slate-400 leading-relaxed">{h}</p>
                </div>
              ))}
            </div>
          )}
          {activeTab === "solutions" && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">Unlock after submitting your solution.</p>
              {["Hash Map – O(n)", "Brute Force – O(n²)", "Two Pointer – O(n log n)"].map((s, i) => (
                <div key={i} className="rounded-xl p-3 flex items-center justify-between"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                  <div>
                    <p className="text-sm font-medium text-slate-300">{s}</p>
                    <p className="text-xs text-slate-600">by CodeMaster_{i + 1}</p>
                  </div>
                  <Badge color={i === 0 ? "green" : "orange"}>👍 {[2.4, 1.2, 0.8][i]}K</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Center: Editor */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 flex-shrink-0"
          style={{ background: "#0D1120" }}>
          <div className="flex items-center gap-2">
            <select value={lang} onChange={(e) => setLang(e.target.value)}
              className="px-3 py-1.5 rounded-lg text-slate-300 text-xs focus:outline-none"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
              {["Python", "JavaScript", "Java", "C++", "Go", "Rust"].map(l => <option key={l}>{l}</option>)}
            </select>
            <button onClick={() => setCode(CODE_TEMPLATE)}
              className="px-2 py-1.5 rounded-lg text-slate-500 hover:text-slate-300 text-xs transition-all"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
              Reset
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Btn onClick={handleAIReview} variant="purple" size="sm">🤖 AI Review</Btn>
            <Btn onClick={handleRun} variant="secondary" size="sm" disabled={running}>{running ? "Running..." : "▶ Run"}</Btn>
            <Btn onClick={handleSubmit} variant="success" size="sm" disabled={submitting}>{submitting ? "Submitting..." : "↑ Submit"}</Btn>
          </div>
        </div>

        {/* Editor */}
        <div className="flex-1 overflow-hidden relative" style={{ background: "#0D1120" }}>
          <div className="absolute inset-0 flex overflow-hidden">
            <div className="flex-shrink-0 pt-4 pr-3 pl-3 select-none text-right" style={{ minWidth: "52px" }}>
              {code.split("\n").map((_, i) => (
                <div key={i} className="font-mono text-xs" style={{ lineHeight: "24px", color: "#374151" }}>{i + 1}</div>
              ))}
            </div>
            <div className="flex-1 relative overflow-auto">
              <pre className="absolute inset-0 pt-4 pb-4 pl-3 pr-4 font-mono text-xs pointer-events-none select-none whitespace-pre"
                style={{ lineHeight: "24px", overflow: "hidden" }}>
                {renderHighlightedCode()}
              </pre>
              <textarea ref={textareaRef} value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleKeyDown}
                className="absolute inset-0 w-full h-full pt-4 pb-4 pl-3 pr-4 font-mono text-xs resize-none focus:outline-none border-0"
                style={{ lineHeight: "24px", background: "transparent", color: "transparent", caretColor: "#00D4FF" }}
                spellCheck={false} autoComplete="off" autoCorrect="off" />
            </div>
          </div>
        </div>

        {/* Output */}
        {output && (
          <div className="flex-shrink-0 border-t border-white/5 overflow-y-auto" style={{ maxHeight: "200px", background: "#0D1120" }}>
            <div className="flex items-center gap-3 px-4 py-2.5 border-b border-white/5">
              <span className={`text-sm font-bold ${output.status === "accepted" ? "text-emerald-400" : "text-cyan-400"}`}>
                {output.status === "accepted" ? "✅ Accepted" : "▶ Test Results"}
              </span>
              {output.status === "accepted" && (
                <div className="flex gap-4 ml-2">
                  <span className="text-xs text-slate-500">Runtime: <span className="text-emerald-400 font-semibold">{output.runtime}</span> (beats {output.runtimePct}%)</span>
                  <span className="text-xs text-slate-500">Memory: <span className="text-emerald-400 font-semibold">{output.memory}</span> (beats {output.memoryPct}%)</span>
                </div>
              )}
            </div>
            <div className="p-3 space-y-2">
              {output.results.map((r, i) => (
                <div key={i} className="flex items-center gap-3 px-3 py-2 rounded-lg"
                  style={{ background: r.passed ? "rgba(16,185,129,0.05)" : "rgba(239,68,68,0.05)", border: r.passed ? "1px solid rgba(16,185,129,0.15)" : "1px solid rgba(239,68,68,0.15)" }}>
                  <span className={r.passed ? "text-emerald-400" : "text-red-400"}>{r.passed ? "✓" : "✕"}</span>
                  <span className="font-mono text-xs text-slate-300 flex-1">{r.test}</span>
                  {r.got && <span className="text-xs text-slate-500">→ {r.got}</span>}
                  <span className="text-xs text-slate-600">{r.ms}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* AI Panel */}
      {aiPanel && (
        <div className="flex-shrink-0 flex flex-col border-l border-white/5" style={{ width: "280px", background: "#0D1120" }}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                style={{ background: "linear-gradient(135deg, #7C3AED, #A855F7)" }}>AI</div>
              <span className="text-sm font-bold text-slate-200">Code Review</span>
            </div>
            <button onClick={() => setAiPanel(false)} className="text-slate-600 hover:text-slate-300 text-sm">✕</button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {aiThinking ? (
              <div className="space-y-3">
                <p className="text-violet-400 text-sm">Analyzing your code...</p>
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-3" style={{ width: `${60 + i * 10}%` }} />)}
              </div>
            ) : aiFeedback ? aiFeedback.map((f, i) => (
              <div key={i} className="rounded-xl p-3"
                style={{ background: f.color + "08", border: `1px solid ${f.color}25` }}>
                <div className="flex items-start gap-2">
                  <span className="text-lg">{f.icon}</span>
                  <p className="text-xs text-slate-400 leading-relaxed">{f.text}</p>
                </div>
              </div>
            )) : null}
          </div>
          <div className="p-3 border-t border-white/5 flex-shrink-0">
            <Btn onClick={handleAIReview} variant="purple" size="sm" className="w-full">Re-analyze</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// LEADERBOARD PAGE
// ============================================================
function LeaderboardPage({ addToast }) {
  const [period, setPeriod] = useState("Weekly");
  const [category, setCategory] = useState("All");

  return (
    <div className="p-6 h-full overflow-y-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-100">🏆 Global Leaderboard</h2>
          <p className="text-slate-500 text-sm mt-0.5">Compete with developers worldwide</p>
        </div>
        <div className="flex gap-2">
          {["Weekly", "Monthly", "All-Time"].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
              style={period === p
                ? { background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.3)", color: "#00D4FF" }
                : { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", color: "#64748b" }}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Podium */}
      <div className="grid grid-cols-3 gap-4 items-end">
        {[
          { ...LEADERBOARD[1], podiumH: 120, grad: "linear-gradient(135deg, #94A3B8, #64748B)" },
          { ...LEADERBOARD[0], podiumH: 160, grad: "linear-gradient(135deg, #F59E0B, #EAB308)" },
          { ...LEADERBOARD[2], podiumH: 100, grad: "linear-gradient(135deg, #CD7C2F, #B45309)" },
        ].map((u, i) => (
          <div key={u.rank} className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-lg" style={{ background: u.grad }}>{u.country}</div>
            <p className="text-xs font-bold text-slate-200 truncate max-w-full text-center">{u.name}</p>
            <p className="text-xs text-slate-500">{u.score.toLocaleString()} pts</p>
            <div className="w-full rounded-t-xl flex items-start justify-center pt-3"
              style={{ height: `${u.podiumH}px`, background: u.grad, opacity: 0.5 }}>
              <span className="text-white font-black text-2xl">{u.badge}</span>
            </div>
          </div>
        ))}
      </div>

      <Card>
        <div className="p-4 border-b border-white/5 flex gap-2 flex-wrap">
          {["All", "Algorithms", "System Design", "SQL"].map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
              style={category === c
                ? { background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.3)", color: "#A78BFA" }
                : { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", color: "#64748b" }}>
              {c}
            </button>
          ))}
        </div>
        <table className="w-full">
          <thead style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
            <tr className="text-xs text-slate-600 uppercase tracking-wider">
              <th className="text-left px-5 py-3">Rank</th>
              <th className="text-left px-5 py-3">User</th>
              <th className="text-right px-5 py-3 hidden md:table-cell">Solved</th>
              <th className="text-right px-5 py-3 hidden md:table-cell">Streak</th>
              <th className="text-right px-5 py-3">Score</th>
            </tr>
          </thead>
          <tbody>
            {LEADERBOARD.map(u => (
              <tr key={u.rank}
                style={{ borderBottom: "1px solid rgba(255,255,255,0.03)", background: u.isUser ? "rgba(0,212,255,0.04)" : "transparent" }}>
                <td className="px-5 py-3.5">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black"
                    style={u.rank <= 3
                      ? { background: "linear-gradient(135deg, #F59E0B, #EAB308)", color: "white" }
                      : { background: "rgba(255,255,255,0.05)", color: "#94A3B8" }}>
                    {u.rank <= 3 ? u.badge : u.rank}
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold"
                      style={u.isUser
                        ? { background: "linear-gradient(135deg, #7C3AED, #00D4FF)", color: "white" }
                        : { background: "rgba(255,255,255,0.08)", color: "#64748b" }}>
                      {u.name[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: u.isUser ? "#00D4FF" : "#CBD5E1" }}>
                        {u.name} {u.isUser && <span style={{ color: "rgba(0,212,255,0.4)", fontSize: "11px" }}>(you)</span>}
                      </p>
                      <p className="text-xs text-slate-600">{u.country}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-right text-sm text-slate-400 hidden md:table-cell">{u.solved}</td>
                <td className="px-5 py-3.5 text-right hidden md:table-cell">
                  <span className="text-xs text-amber-400">🔥 {u.streak}</span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <span className="text-sm font-black" style={{ color: u.isUser ? "#00D4FF" : "#F1F5F9" }}>
                    {u.score.toLocaleString()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ============================================================
// INTERVIEW PAGE
// ============================================================
function InterviewPage({ addToast }) {
  const [active, setActive] = useState(null);
  const [recording, setRecording] = useState(false);
  const [time, setTime] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [thinking, setThinking] = useState(false);
  const intervalRef = useRef(null);

  const startSession = (q) => {
    setActive(q); setRecording(true); setTime(0); setAnswer(""); setFeedback(null);
    intervalRef.current = setInterval(() => setTime(t => t + 1), 1000);
  };
  const stopSession = () => { setRecording(false); clearInterval(intervalRef.current); };

  const getAIFeedback = () => {
    setThinking(true);
    setTimeout(() => {
      setThinking(false);
      setFeedback({
        score: 82, clarity: 78, depth: 85, structure: 83,
        summary: "Strong technical foundation. Your scalability trade-offs were excellent. Add concrete metrics (e.g. '10M requests/day') for more credibility. Use the STAR framework for behavioral answers.",
        strengths: ["Clear problem decomposition", "Proactively mentioned caching", "Considered failure modes"],
        improve: ["Add specific metrics and numbers", "Discuss monitoring/alerting", "Cover data consistency models"],
      });
    }, 2000);
  };

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const catColors = { "System Design": "cyan", "Behavioral": "green", "Technical": "purple" };

  return (
    <div className="p-6 h-full overflow-y-auto">
      {!active ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-100">Interview Practice</h2>
              <p className="text-slate-500 text-sm mt-0.5">AI-powered mock interviews with instant feedback</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl border"
              style={{ background: "rgba(16,185,129,0.08)", borderColor: "rgba(16,185,129,0.2)" }}>
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-emerald-400 text-sm font-semibold">AI Ready</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[["12", "Sessions Done", "🎯"], ["8.2", "Avg Score", "⭐"], ["3", "This Week", "🔥"]].map(([v, l, icon]) => (
              <Card key={l} className="p-4 text-center">
                <div className="text-2xl mb-1">{icon}</div>
                <div className="text-2xl font-black text-slate-100">{v}</div>
                <div className="text-xs text-slate-500 mt-0.5">{l}</div>
              </Card>
            ))}
          </div>
          <div className="space-y-3">
            {INTERVIEW_QUESTIONS.map(q => (
              <Card key={q.id} className="p-5 hover:border-white/10">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge color={catColors[q.cat] || "cyan"}>{q.cat}</Badge>
                      <Badge color="purple">{q.level}</Badge>
                      <span className="text-xs text-slate-600">⏱ {q.time}</span>
                    </div>
                    <p className="text-slate-200 text-sm font-medium leading-relaxed">{q.q}</p>
                  </div>
                  <Btn variant="secondary" size="sm" onClick={() => startSession(q)} className="flex-shrink-0">Practice →</Btn>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-5 max-w-3xl mx-auto">
          <div className="flex items-center justify-between">
            <button onClick={() => { setActive(null); stopSession(); }} className="text-slate-500 hover:text-slate-200 transition-colors text-sm">← Back</button>
            <div className="flex items-center gap-3">
              {recording && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border"
                  style={{ background: "rgba(239,68,68,0.08)", borderColor: "rgba(239,68,68,0.2)" }}>
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="text-red-400 font-mono text-sm font-bold">{fmt(time)}</span>
                </div>
              )}
              <Badge color={catColors[active.cat] || "cyan"}>{active.cat}</Badge>
            </div>
          </div>
          <Card glow className="p-6">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Interview Question</p>
            <p className="text-slate-100 text-lg font-medium leading-relaxed">{active.q}</p>
          </Card>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Your Answer / Notes</label>
              <div className="flex gap-2">
                {recording
                  ? <Btn onClick={stopSession} variant="danger" size="sm">⏹ Stop</Btn>
                  : <Btn onClick={() => { setRecording(true); intervalRef.current = setInterval(() => setTime(t => t + 1), 1000); }} variant="secondary" size="sm">▶ Resume</Btn>}
              </div>
            </div>
            <textarea value={answer} onChange={(e) => setAnswer(e.target.value)}
              className="w-full h-48 px-4 py-3 rounded-xl text-slate-200 text-sm resize-none leading-relaxed focus:outline-none"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
              placeholder="Type your answer, key points, or approach here..." />
          </div>
          <div className="flex gap-3">
            <Btn onClick={getAIFeedback} variant="purple" disabled={thinking} className="flex-1">
              {thinking ? "🤖 Analyzing..." : "🤖 Get AI Feedback"}
            </Btn>
            <Btn onClick={() => addToast("Session saved!", "success")} variant="secondary">Save</Btn>
          </div>
          {thinking && (
            <Card className="p-5 space-y-3">
              <Skeleton className="h-4 w-32" />
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-3" style={{ width: `${50 + i * 12}%` }} />)}
            </Card>
          )}
          {feedback && (
            <Card glow className="p-5 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-100">AI Feedback</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-black" style={{ color: "#00D4FF" }}>{feedback.score}</span>
                  <span className="text-slate-500 text-sm">/100</span>
                </div>
              </div>
              <div className="space-y-3">
                {[["Clarity", feedback.clarity, "#00D4FF"], ["Technical Depth", feedback.depth, "#10B981"], ["Structure", feedback.structure, "#7C3AED"]].map(([label, val, color]) => (
                  <div key={label} className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 w-28">{label}</span>
                    <div className="flex-1 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.05)" }}>
                      <div className="h-full rounded-full" style={{ width: `${val}%`, background: color, transition: "width 1s ease" }} />
                    </div>
                    <span className="text-xs font-bold w-6 text-right" style={{ color }}>{val}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">{feedback.summary}</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-bold text-emerald-400 mb-2">✅ Strengths</p>
                  <ul className="space-y-1">{feedback.strengths.map(s => <li key={s} className="text-xs text-slate-400">• {s}</li>)}</ul>
                </div>
                <div>
                  <p className="text-xs font-bold text-amber-400 mb-2">💡 Improve</p>
                  <ul className="space-y-1">{feedback.improve.map(s => <li key={s} className="text-xs text-slate-400">• {s}</li>)}</ul>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// MAIN APP
// ============================================================
export default function App() {
  const [authed, setAuthed] = useState(false);
  const [authScreen, setAuthScreen] = useState("login"); // "login" | "register"
  const [page, setPage] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [selectedQ, setSelectedQ] = useState(null);
  const { toasts, addToast } = useToast();

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Sora:wght@400;500;600;700;800;900&display=swap');
      *, *::before, *::after { box-sizing: border-box; font-family: 'Sora', sans-serif; }
      .font-mono, code, pre, textarea { font-family: 'JetBrains Mono', monospace !important; }
      ::-webkit-scrollbar { width: 5px; height: 5px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.07); border-radius: 8px; }
      ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.14); }
      @keyframes slideIn { from { opacity:0; transform:translateX(16px); } to { opacity:1; transform:translateX(0); } }
      @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
      @keyframes spin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
      .animate-spin { animation: spin 1s linear infinite; }
      select option { background: #111827; color: #94a3b8; }
    `;
    document.head.appendChild(style);
    return () => { if (document.head.contains(style)) document.head.removeChild(style); };
  }, []);

  if (!authed) return (
    <>
      {authScreen === "login" ? (
        <LoginPage
          onLogin={() => { setAuthed(true); addToast("Welcome back! 🎉", "success"); }}
          onGoRegister={() => setAuthScreen("register")}
        />
      ) : (
        <RegisterPage
          onRegister={() => { setAuthed(true); addToast("Account created! Welcome to CodeForge 🚀", "success"); }}
          onGoLogin={() => setAuthScreen("login")}
        />
      )}
      <ToastContainer toasts={toasts} />
    </>
  );

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "#0A0E1A" }}>
      <ToastContainer toasts={toasts} />
      <Sidebar page={page} setPage={setPage} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
        <Navbar page={page} addToast={addToast} />
        <div style={{ flex: 1, overflow: "hidden" }}>
          {page === "dashboard" && <DashboardPage addToast={addToast} setPage={setPage} />}
          {page === "questions" && <QuestionsPage setPage={setPage} setSelectedQ={setSelectedQ} addToast={addToast} />}
          {page === "editor" && <CodeEditorPage question={selectedQ} addToast={addToast} />}
          {page === "leaderboard" && <LeaderboardPage addToast={addToast} />}
          {page === "interview" && <InterviewPage addToast={addToast} />}
        </div>
      </div>
    </div>
  );
}
