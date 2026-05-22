#!/bin/bash
# =============================================================
# Ignite Social Wizard — הפעלה אוטומטית
# לחץ פעמיים על הקובץ כדי להפעיל את האפליקציה
# =============================================================

# עבור לתיקיית הפרויקט (גם אם הסקריפט הופעל מ-Finder)
cd "$(dirname "$0")"

# ---- צבעים להודעות ----
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

say_step()  { echo -e "\n${YELLOW}▶ $1${NC}"; }
say_ok()    { echo -e "${GREEN}✓ $1${NC}"; }
say_error() { echo -e "${RED}✗ שגיאה: $1${NC}"; }

echo ""
echo "=================================================="
echo "  🔥  Ignite Social Wizard  — מפעיל..."
echo "=================================================="

# ---- בדיקת Python ----
say_step "בודק Python..."
PYTHON=""
for cmd in python3.11 python3.10 python3.9 python3; do
  if command -v "$cmd" &>/dev/null; then
    PYTHON="$cmd"
    break
  fi
done

if [ -z "$PYTHON" ]; then
  say_error "Python לא מותקן על המחשב שלך."
  echo ""
  echo "  ➡️  להורדה: https://www.python.org/downloads/macos/"
  echo "  לאחר ההורדה וההתקנה, הפעל שוב קובץ זה."
  echo ""
  read -p "לחץ Enter לסגירה..."
  exit 1
fi
say_ok "נמצא: $($PYTHON --version)"

# ---- בדיקת Node.js ----
say_step "בודק Node.js..."
if ! command -v node &>/dev/null; then
  say_error "Node.js לא מותקן על המחשב שלך."
  echo ""
  echo "  ➡️  להורדה: https://nodejs.org/en/download/ (בחר LTS)"
  echo "  לאחר ההורדה וההתקנה, הפעל שוב קובץ זה."
  echo ""
  read -p "לחץ Enter לסגירה..."
  exit 1
fi
say_ok "נמצא: $(node --version)"

# ---- בדיקת Git ----
say_step "בודק Git..."
if ! command -v git &>/dev/null; then
  say_error "Git לא מותקן על המחשב שלך."
  echo ""
  echo "  ➡️  להורדה: https://git-scm.com/download/mac"
  echo ""
  read -p "לחץ Enter לסגירה..."
  exit 1
fi
say_ok "נמצא: $(git --version)"

# ---- בדיקת קובץ .env ----
say_step "בודק קובץ הגדרות (.env)..."
if [ ! -f "backend/.env" ]; then
  say_error "קובץ backend/.env לא קיים!"
  echo ""
  echo "  📋  צור קובץ בשם '.env' בתוך תיקיית backend/"
  echo "      העתק את התוכן מ- backend/.env.example"
  echo "      ומלא את המפתחות שקיבלת."
  echo ""
  read -p "לחץ Enter לסגירה..."
  exit 1
fi
say_ok "קובץ .env נמצא"

# ---- התקנת Backend (רק פעם ראשונה) ----
if [ ! -d "backend/.venv" ]; then
  say_step "הכנה ראשונה — מתקין את שרת האחורי (נא להמתין, עלול לקחת כמה דקות)..."
  $PYTHON -m venv backend/.venv
  backend/.venv/bin/pip install --quiet --upgrade pip
  backend/.venv/bin/pip install --quiet -r backend/requirements.txt
  if [ $? -ne 0 ]; then
    say_error "ההתקנה נכשלה. נסה לפתוח את הטרמינל ולהריץ: pip install -r backend/requirements.txt"
    read -p "לחץ Enter לסגירה..."
    exit 1
  fi
  say_ok "שרת האחורי הותקן בהצלחה"
fi

# ---- התקנת Frontend (רק פעם ראשונה) ----
if [ ! -d "frontend/node_modules" ]; then
  say_step "הכנה ראשונה — מתקין את ממשק המשתמש (נא להמתין...)..."
  npm install --prefix frontend --silent
  if [ $? -ne 0 ]; then
    say_error "התקנת ממשק המשתמש נכשלה."
    read -p "לחץ Enter לסגירה..."
    exit 1
  fi
  say_ok "ממשק המשתמש הותקן בהצלחה"
fi

# ---- עדכון בסיס נתונים ----
say_step "מסנכרן בסיס נתונים..."
cd backend
.venv/bin/python -m alembic upgrade head 2>/dev/null
cd ..
say_ok "בסיס הנתונים מעודכן"

# ---- הפעלת Backend ----
say_step "מפעיל שרת אחורי (port 8000)..."
cd backend
.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 > /tmp/ignite_backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# מחכה ששרת יקום
for i in {1..15}; do
  if curl -s http://127.0.0.1:8000/health &>/dev/null; then
    break
  fi
  sleep 1
done

if ! curl -s http://127.0.0.1:8000/health &>/dev/null; then
  say_error "השרת האחורי לא הצליח להתחיל."
  echo "  בדוק את הלוג: /tmp/ignite_backend.log"
  read -p "לחץ Enter לסגירה..."
  exit 1
fi
say_ok "שרת אחורי פעיל"

# ---- הפעלת Frontend ----
say_step "מפעיל ממשק משתמש (port 5173)..."
cd frontend
npm run dev -- --host 127.0.0.1 > /tmp/ignite_frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# מחכה שה-Vite יקום
sleep 4

say_ok "ממשק משתמש פעיל"

# ---- פתיחה בדפדפן ----
echo ""
echo "=================================================="
echo "  ✅  האפליקציה מוכנה!"
echo "  🌐  פותח דפדפן בכתובת: http://localhost:5173"
echo "=================================================="
echo ""
echo "  כדי לעצור: סגור את חלון הטרמינל"
echo ""

open "http://localhost:5173"

# ---- שמור פעיל ----
# מחכים לסגירה ואז מנקים
wait $FRONTEND_PID
kill $BACKEND_PID 2>/dev/null
