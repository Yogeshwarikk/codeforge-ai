# 🎓 AI Student Life Manager

A full-stack student productivity platform built with **Next.js 14 (App Router)**, **React**, **Tailwind CSS**, and **AI-powered** study assistance.

---

## ✨ Features

- **🔐 Authentication** — Secure signup/login with credentials (NextAuth.js)
- **📊 Dashboard** — At-a-glance stats: assignments, attendance, deadlines
- **📅 Timetable Manager** — Day-wise class schedule with add/edit/delete
- **📚 Assignment Tracker** — Track tasks with priorities, deadlines, and completion
- **✅ Attendance Tracker** — Auto-calculate percentages, see how many classes you can skip
- **📝 Notes Manager** — Rich notes with PDF upload (base64), tags, and subject grouping
- **🤖 AI Assistant** — Ask study questions, get explanations, summaries, and study plans
- **🌙 Dark Mode** — System-aware with manual toggle
- **📱 Fully Responsive** — Mobile-first design with collapsible sidebar

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd ai-student-manager
npm install
```

### 2. Set Up Environment Variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
# Required for authentication
NEXTAUTH_SECRET=your-random-secret-here     # Generate: openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000

# Optional — for real AI responses (OpenAI)
OPENAI_API_KEY=sk-...your-key-here
```

> **Note:** The app works without an OpenAI key using built-in simulated responses.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Create Your Account

Navigate to [http://localhost:3000/register](http://localhost:3000/register) and sign up.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| UI | React + Tailwind CSS |
| Auth | NextAuth.js (Credentials) |
| Database | JSON file storage (`/data/*.json`) |
| AI | OpenAI GPT-3.5 Turbo (or demo mode) |
| Icons | Lucide React |
| Fonts | Playfair Display + DM Sans + JetBrains Mono |
| Notifications | React Hot Toast |
| Deployment | Vercel |

---

## 📂 Project Structure

```
ai-student-manager/
├── app/
│   ├── api/
│   │   ├── auth/           # NextAuth + register endpoints
│   │   ├── assignments/    # CRUD for assignments
│   │   ├── attendance/     # CRUD for attendance records
│   │   ├── timetable/      # CRUD for timetable entries
│   │   ├── notes/          # CRUD for notes (with PDF support)
│   │   └── ai/             # AI assistant endpoint
│   ├── dashboard/          # Dashboard page
│   ├── timetable/          # Timetable page
│   ├── assignments/        # Assignments page
│   ├── attendance/         # Attendance page
│   ├── notes/              # Notes page
│   ├── ai-assistant/       # AI chat page
│   ├── login/              # Login page
│   ├── register/           # Registration page
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Root redirect
│   ├── globals.css         # Global styles
│   └── providers.tsx       # Session + Theme providers
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx    # Main layout with topbar
│   │   └── Sidebar.tsx     # Navigation sidebar
│   └── ui/
│       └── ThemeProvider.tsx
├── lib/
│   ├── auth.ts             # NextAuth configuration
│   ├── db.ts               # JSON file database layer
│   └── utils.ts            # Helper functions
├── data/                   # Auto-created JSON storage files
├── .env.local.example      # Environment variable template
└── README.md
```

---

## 🌐 Deployment on Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo>
git push -u origin main
```

### 2. Import in Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repository
3. Add environment variables:
   - `NEXTAUTH_SECRET` → your secret key
   - `NEXTAUTH_URL` → your Vercel deployment URL (e.g., `https://your-app.vercel.app`)
   - `OPENAI_API_KEY` → your OpenAI key (optional)

### ⚠️ Vercel Storage Note

Vercel is serverless — the local JSON file storage **resets between deployments**. For persistent data in production, consider:

- [Vercel KV](https://vercel.com/docs/storage/vercel-kv) (Redis-based key-value store)
- [PlanetScale](https://planetscale.com/) (serverless MySQL)
- [Supabase](https://supabase.com/) (PostgreSQL with API)
- [Prisma + SQLite](https://www.prisma.io/) for local development only

The app is designed so the database layer (`lib/db.ts`) can be swapped out with minimal changes.

---

## 🔑 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new user account |
| GET/POST | `/api/assignments` | List/create assignments |
| PATCH/DELETE | `/api/assignments/[id]` | Update/delete assignment |
| GET/POST | `/api/attendance` | List/create attendance records |
| PATCH/DELETE | `/api/attendance/[id]` | Update/delete record |
| GET/POST | `/api/timetable` | List/create timetable entries |
| PATCH/DELETE | `/api/timetable/[id]` | Update/delete entry |
| GET/POST | `/api/notes` | List/create notes |
| GET/PATCH/DELETE | `/api/notes/[id]` | Read/update/delete note |
| POST | `/api/ai` | Send message to AI assistant |

---

## 🎨 UI Customization

Colors and theme variables are defined in `app/globals.css`:

```css
:root {
  --bg: #f8fafc;
  --bg-card: #ffffff;
  --bg-sidebar: #0f172a;
  --accent: #0c86e8;
  /* ... */
}
```

Dark mode variables are under `.dark { ... }`.

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

Built with ❤️ for students, by students.
