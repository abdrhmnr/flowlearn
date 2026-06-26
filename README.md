# ⚡ FlowLearn — منصة التعلم والإنتاجية الذكية

> دمج كامل بين Rize.io + Learning Journey + ميزات حصرية جديدة

---

## 🚀 تشغيل المشروع في 5 دقائق

### المتطلبات
- Node.js v18+
- npm v9+

### 1. تجهيز Backend

```bash
cd backend
cp .env.example .env          # انسخ ملف البيئة
# عدّل .env وضع ANTHROPIC_API_KEY الخاص بك

npm install
npx prisma generate
npx prisma db push            # أنشئ قاعدة البيانات
npm run dev                   # شغّل السيرفر على :3001
```

### 2. تجهيز Frontend

```bash
cd frontend
npm install
npm run dev                   # شغّل التطبيق على :5173
```

### 3. افتح المتصفح
```
http://localhost:5173
```

---

## 🌟 الميزات الكاملة

### أدوات التعلم
| الميزة | الوصف |
|--------|-------|
| 📚 خطط التعلم | مجموعات + مهام هرمية |
| 🗺️ Road Map AI | خارطة طريق بالذكاء الاصطناعي لأي مهارة |
| 🃏 Flashcards | مراجعة بـ Spaced Repetition |
| 📔 يوميات | Markdown + مزاج + تحليل AI |
| 🎬 YouTube Tracker | متابعة الكورسات |
| 💪 العادات | تتبع يومي مع Streak |
| 📋 Kanban | لوحات مهام مرئية |
| 🛠️ المشاريع | تتبع مراحل المشروع |

### التركيز والإنتاجية (مستوحى من Rize)
| الميزة | الوصف |
|--------|-------|
| 🍅 بومودورو | مؤقت + Focus Mode كامل الشاشة |
| 📊 Focus Quality Score | درجة تركيز يومية 0-100 |
| ⏰ Session Timeline | عرض مرئي لجلسات اليوم |
| 🤖 AI Coach | اقتراحات يومية مخصصة |
| ☀️ Daily Check-in | تسجيل الصباح اليومي |
| 🌙 Evening Review | مراجعة نهاية اليوم |
| 🎯 Weekly/Monthly Goals | أهداف أسبوعية وشهرية |

### الاجتماعي والتنافس
| الميزة | الوصف |
|--------|-------|
| 👥 Study With Me | غرف مذاكرة مشتركة real-time |
| 👤 الأصدقاء | إضافة + دردشة + مراسلة |
| 🏆 Leaderboard | ترتيب عالمي وبين الأصدقاء |
| 🏅 الإنجازات | 13+ إنجاز + سجل تاريخي |
| 🎊 Year Wrapped | ملخص سنوي قابل للمشاركة |

### التكاملات
| الميزة | الوصف |
|--------|-------|
| 🎵 Spotify | تشغيل موسيقى الدراسة مباشرة |
| 🎮 Discord | Rich Presence + ربط غرف الدراسة |
| 📅 Google Calendar | مزامنة الأحداث |
| 📅 Microsoft Calendar | Outlook & M365 |
| 📅 Apple Calendar | iCal & iCloud |

### التخصيص
| الميزة | الوصف |
|--------|-------|
| 🌐 i18n | عربي + إنجليزي + قابل للتوسع |
| 🌙 Dark/Light Mode | مع اكتشاف تلقائي |
| 🎨 Theme Customizer | 6 ألوان accent |
| 📱 PWA | قابل للتثبيت على الهاتف |
| ⌨️ Cmd+K | Command Palette سريع |
| 📤 تصدير | JSON + Markdown |

---

## 🗄️ قاعدة البيانات

```bash
# محلياً — SQLite (لا يحتاج تثبيت)
DB_PROVIDER=sqlite
DATABASE_URL="file:./prisma/dev.db"

# إنتاج — PostgreSQL
DB_PROVIDER=postgresql
DATABASE_URL="postgresql://..."
```

---

## 📱 تحويل لتطبيق موبايل (مستقبلاً)

```bash
# الطريقة 1: Capacitor.js
npm install @capacitor/core @capacitor/cli
npx cap init FlowLearn com.flowlearn.app
npx cap add android
npx cap add ios
npm run build && npx cap sync

# الطريقة 2: نفس الكود كـ PWA يعمل على الهاتف مباشرة
```

---

## 🚀 النشر على الإنترنت

### Render.com
```yaml
# render.yaml موجود في المشروع
# 1. ارفع على GitHub
# 2. اربط render.com
# 3. الإعدادات تلقائية
```

### Railway.app
```bash
railway login
railway up
```

---

## 🔑 متغيرات البيئة المهمة

| المتغير | الوصف | مطلوب |
|---------|-------|--------|
| `ANTHROPIC_API_KEY` | مفتاح Claude AI | ✅ للـ AI |
| `JWT_SECRET` | مفتاح تشفير (32+ حرف) | ✅ دائماً |
| `SPOTIFY_CLIENT_ID/SECRET` | ربط Spotify | اختياري |
| `DISCORD_CLIENT_ID/SECRET` | ربط Discord | اختياري |

---

## 📁 هيكل المشروع

```
flowlearn/
├── frontend/               ← React + Vite + Tailwind
│   ├── src/
│   │   ├── locales/        ← ar.json + en.json (i18n)
│   │   ├── components/     ← Layout, UI, Dashboard, Music
│   │   ├── pages/          ← 20+ صفحة
│   │   ├── store/          ← Zustand stores
│   │   └── lib/            ← api.js + i18n.js
│   └── package.json
│
└── backend/                ← Node.js + Express + Prisma
    ├── prisma/
    │   └── schema.prisma   ← 20+ model
    ├── src/
    │   ├── routes/         ← 18+ route file
    │   ├── middleware/     ← auth.js
    │   ├── lib/            ← prisma.js + xp.js
    │   └── socket/         ← real-time study rooms
    └── package.json
```

---

صُنع بـ ❤️ | FlowLearn v1.0
