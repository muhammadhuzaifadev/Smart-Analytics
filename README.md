# Smart Analytics — Frontend

A professional React dashboard application with full UI implementation.

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173

## 📁 Project Structure

```
src/
├── assets/styles/     # Global CSS + variables
├── components/
│   ├── common/        # Button, Input, Card, Loader
│   └── layout/        # Sidebar, Header, PageWrapper
├── context/           # AuthContext (global auth state)
├── pages/
│   ├── auth/          # Login, Register
│   ├── dashboard/     # Dashboard
│   ├── reports/       # ReportInsight, ReportPrediction
│   ├── payment/       # PaymentMethods
│   └── support/       # SupportCenter
├── routes/            # AppRoutes (React Router)
├── services/          # API layer (for backend developer)
└── styles/            # Page-specific CSS
```

## 🔌 Backend Integration Points

All API calls are in `src/services/`. Backend developer needs to implement:

- `POST /auth/login` — user login
- `POST /auth/register` — business registration
- `GET /reports/insights` — report insight data
- `GET /reports/predictions` — prediction data
- `GET /payments/cards` — saved payment methods
- `POST /payments/cards` — add payment method
- `GET /support/tickets` — support tickets
- `POST /support/tickets/:id/messages` — send message

Set `VITE_API_URL=http://your-backend-url/api` in `.env`

## 📦 Dependencies

- React 18 + Vite
- React Router DOM v6
- Recharts (charts)
- Lucide React (icons)
