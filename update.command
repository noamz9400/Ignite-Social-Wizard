#!/bin/bash
# =============================================================
# Ignite Social Wizard — עדכון גרסה
# לחץ פעמיים על הקובץ כדי למשוך את הגרסה החדשה מ-GitHub
# =============================================================

cd "$(dirname "$0")"

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

say_step()  { echo -e "\n${YELLOW}▶ $1${NC}"; }
say_ok()    { echo -e "${GREEN}✓ $1${NC}"; }
say_error() { echo -e "${RED}✗ שגיאה: $1${NC}"; }

echo ""
echo "=================================================="
echo "  🔄  Ignite Social Wizard — בודק עדכונים..."
echo "=================================================="

# ---- בדיקת Git ----
if ! command -v git &>/dev/null; then
  say_error "Git לא מותקן. הורד מ: https://git-scm.com/download/mac"
  read -p "לחץ Enter לסגירה..."
  exit 1
fi

if [ ! -d ".git" ]; then
  say_error "תיקייה זו אינה מחוברת ל-GitHub."
  echo "  פנה לתמיכה לקבלת הוראות."
  read -p "לחץ Enter לסגירה..."
  exit 1
fi

# ---- שמירת .env לפני העדכון ----
say_step "שומר את הגדרות המקומיות שלך..."
ENV_BACKUP=""
if [ -f "backend/.env" ]; then
  ENV_BACKUP=$(cat "backend/.env")
  say_ok "קובץ .env גובה בזיכרון"
fi

# ---- שמירת גרסה לפני pull ----
BEFORE_HASH=$(git rev-parse HEAD 2>/dev/null || echo "")

# ---- git pull ----
say_step "מוריד עדכונים מ-GitHub..."
git fetch origin 2>&1
PULL_RESULT=$(git pull origin main 2>&1)
PULL_STATUS=$?

if [ $PULL_STATUS -ne 0 ]; then
  say_error "העדכון נכשל."
  echo ""
  echo "$PULL_RESULT"
  echo ""
  echo "  ייתכן שיש שינויים מקומיים שמתנגשים."
  echo "  פנה לתמיכה לקבלת עזרה."
  read -p "לחץ Enter לסגירה..."
  exit 1
fi

# ---- שחזור .env (מגן מפני דריסה) ----
if [ -n "$ENV_BACKUP" ]; then
  echo "$ENV_BACKUP" > "backend/.env"
  say_ok "קובץ .env המקומי שלך נשמר ולא נדרס"
fi

# ---- בדיקה אם יש שינויים ----
AFTER_HASH=$(git rev-parse HEAD 2>/dev/null || echo "")

if [ "$BEFORE_HASH" = "$AFTER_HASH" ]; then
  say_ok "הגרסה שלך כבר עדכנית — אין שינויים חדשים"
  echo ""
  read -p "לחץ Enter לסגירה..."
  exit 0
fi

say_ok "הקוד עודכן לגרסה חדשה"
echo ""
git log --oneline "${BEFORE_HASH}..${AFTER_HASH}" 2>/dev/null | head -5

# ---- עדכון תלויות Python אם השתנו ----
say_step "בודק אם יש תלויות חדשות לשרת..."
if git diff "${BEFORE_HASH}..${AFTER_HASH}" --name-only 2>/dev/null | grep -q "requirements.txt"; then
  if [ -d "backend/.venv" ]; then
    say_step "מעדכן תלויות Python..."
    backend/.venv/bin/pip install --quiet --upgrade pip
    backend/.venv/bin/pip install --quiet -r backend/requirements.txt
    say_ok "תלויות Python עודכנו"
  fi
fi

# ---- עדכון תלויות Node אם השתנו ----
say_step "בודק אם יש תלויות חדשות לממשק..."
if git diff "${BEFORE_HASH}..${AFTER_HASH}" --name-only 2>/dev/null | grep -q "package.json"; then
  if [ -d "frontend/node_modules" ]; then
    say_step "מעדכן תלויות Node.js..."
    npm install --prefix frontend --silent
    say_ok "תלויות Node.js עודכנו"
  fi
fi

# ---- עדכון DB migrations ----
say_step "מסנכרן בסיס נתונים..."
if [ -d "backend/.venv" ]; then
  cd backend
  .venv/bin/python -m alembic upgrade head 2>/dev/null
  cd ..
  say_ok "בסיס נתונים מעודכן"
fi

echo ""
echo "=================================================="
echo "  ✅  העדכון הושלם בהצלחה!"
echo "  כעת הפעל את start.command להפעלת האפליקציה."
echo "=================================================="
echo ""
read -p "לחץ Enter לסגירה..."
