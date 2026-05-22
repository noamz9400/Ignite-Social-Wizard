# 🔥 Ignite Social Wizard

כלי AI לניתוח סגנון כתיבה בלינקדאין וניסוח תוכן אישי.

הזן קישור לדף חברה → הכלי מנתח את סגנון הפוסטים → הכנס תוכן גולמי → קבל פוסט מלוטש.

---

## ארכיטקטורה

| שכבה | טכנולוגיה |
|------|-----------|
| Frontend | React + TypeScript + Vite + Tailwind |
| Backend | Python 3.9+ + FastAPI |
| Database | PostgreSQL (ענן) / SQLite (פיתוח מקומי) |
| LinkedIn data | Proxycurl API |
| AI | OpenAI GPT-4o |

---

## מסלול 1 — מפתח (מחשב פיתוח)

### דרישות
- Python 3.9+
- Node.js 18+
- PostgreSQL (ענן) או SQLite (מקומי לפיתוח)

### הגדרה

```bash
# שכפל את הפרויקט
git clone <repo-url>
cd ignite-social-wizard

# Backend
cd backend
cp .env.example .env        # ערוך ומלא את המפתחות
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload

# Frontend (טרמינל נפרד)
cd frontend
npm install
npm run dev
```

האפליקציה רצה על: http://localhost:5173

### משתני סביבה (backend/.env)

| משתנה | תיאור |
|-------|-------|
| `DATABASE_URL` | כתובת PostgreSQL בענן (asyncpg) או SQLite (aiosqlite) |
| `PROXYCURL_API_KEY` | מפתח Proxycurl לשליפת נתוני לינקדאין |
| `OPENAI_API_KEY` | מפתח OpenAI ל-GPT-4o |
| `CACHE_WINDOW_DAYS` | חלון cache בימים (ברירת מחדל: 7) |

### API Endpoints

| Method | Path | תיאור |
|--------|------|-------|
| POST | `/api/companies/analyze` | ניתוח חברה ויצירת style guide |
| GET | `/api/companies/{id}/posts` | שליפת פוסטים מקוריים |
| POST | `/api/posts/generate` | יצירת פוסט חדש |
| GET | `/api/usage/stats` | סטטיסטיקת עלויות |
| GET | `/health` | בדיקת תקינות |

תיעוד API מלא: http://localhost:8000/docs

---

## מסלול 2 — משתמש (Mac, ללא ידע טכני)

ראה את [SETUP_GUIDE.md](SETUP_GUIDE.md) למדריך מלא בעברית.

**בקצרה:**
1. התקן Python, Node.js, Git
2. שכפל את הפרויקט מ-GitHub
3. צור קובץ `backend/.env` מתוך `backend/.env.example` ומלא את המפתחות שקיבלת
4. לחץ פעמיים על `start.command`
5. לעדכונים: לחץ פעמיים על `update.command`

---

## מבנה הפרויקט

```
ignite-social-wizard/
├── backend/
│   ├── app/
│   │   ├── api/          # routes: companies, posts, usage
│   │   ├── core/         # config, database
│   │   ├── models/       # SQLAlchemy ORM
│   │   ├── schemas/      # Pydantic schemas
│   │   └── services/     # llm, cache, linkedin provider
│   ├── alembic/          # DB migrations
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   └── src/
│       ├── pages/        # HomePage, InspirationFeed, PostGenerator, UsageDashboard
│       ├── components/
│       └── api/          # Axios client
├── start.command         # הפעלה אוטומטית (Mac)
├── update.command        # עדכון גרסה (Mac)
├── SETUP_GUIDE.md        # מדריך למשתמש לא-טכני
└── .gitignore
```
