# FSHION HUB — Premium Fashion E-Commerce Platform

A complete, modern fashion e-commerce website built for Nanyuki, Kenya. Features flipping product cards, M-Pesa payment integration, AI shopping assistant, customer accounts, and a full admin dashboard.

## Project Structure

```
fshion-hub/
├── backend/                    # Django REST Framework API
│   ├── fshionhub_core/         # Django project settings
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── fshionhub_api/          # Main API app
│   │   ├── models.py           # Database models
│   │   ├── serializers.py      # DRF serializers
│   │   ├── views.py            # API views
│   │   ├── urls.py             # API routes
│   │   ├── mpesa_service.py    # Safaricom Daraja integration
│   │   ├── admin.py
│   │   └── apps.py
│   ├── media/                  # Uploaded images
│   ├── manage.py
│   ├── requirements.txt
│   ├── seed_data.py
│   └── .env.example
└── frontend/                   # React + Vite + TypeScript
    ├── src/
    │   ├── components/         # Reusable UI components
    │   │   ├── ui/             # Button, Card, Badge, Modal, Spinner
    │   │   ├── layout/         # Navbar, Footer
    │   │   ├── products/       # FlippingProductCard, NewArrivalCard
    │   │   └── AIChatbot.tsx
    │   ├── context/            # AuthContext, CartContext
    │   ├── pages/              # Home, Shop, ProductDetail, Cart, etc.
    │   ├── services/           # API client and endpoints
    │   ├── styles/             # Global CSS + Tailwind
    │   ├── types/              # TypeScript types
    │   ├── App.tsx
    │   └── main.tsx
    ├── public/
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── tsconfig.json
    └── .env.example
```

## Features

### Customer-Facing
- **Responsive Design** — Mobile-first, works on all devices
- **3D Flipping Product Cards** — Hover on desktop, tap on mobile
- **Smooth Animations** — Framer Motion with reduced-motion support
- **Shopping Cart** — Persistent cart with sizes, colours, quantities
- **Checkout** — Customer details, delivery location, order notes
- **M-Pesa Payments** — STK Push via Safaricom Daraja API
- **Customer Accounts** — Registration, login, JWT refresh, profile, order history, addresses
- **Password Reset** — Signed, expiring reset links (console email backend in dev, SMTP in production)
- **Newsletter** — Working subscription form backed by the API
- **Info Pages** — Privacy Policy, Terms of Service, Shipping & Returns
- **AI Shopping Assistant** — "FSHION HUB AI" chatbot with API-backed AI
- **Search & Filters** — Find products by category, price, and more
- **Product Details** — Images, sizes, colours, stock status, reviews

All primary UI controls are wired to real actions — there are no placeholder buttons or
client-only payment confirmations. Orders are only confirmed after the server verifies
the M-Pesa callback.

### Admin Dashboard
- Sales statistics and charts
- Product management (add, edit, delete, upload images)
- Category management
- Order management and status updates
- Payment tracking
- Customer management
- Low stock alerts

### Security
- JWT authentication with a working refresh endpoint and token blacklisting
- Password hashing via Django (a 260k-iteration PBKDF2 hasher keeps local logins responsive;
  the standard hashers remain enabled so existing hashes verify and upgrade on login)
- Signed, single-use password reset tokens via Django's `default_token_generator`
- API permission controls and admin-only endpoints
- Server-side payment verification — client never confirms payment itself
- Environment variables for secrets; `.env` is read by Django at startup
- Configurable CORS allowlist for production

## Setup Instructions

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment
cp .env.example .env

# Run migrations
python manage.py migrate

# Seed sample data
python -c "exec(open('seed_data.py').read())"

# Start server
python manage.py runserver 8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env

# Start development server
npm run dev

# Build for production
npm run build
```

The frontend runs at `http://localhost:5173` and proxies API requests to `http://localhost:8000/api`.

### Password reset in development

With `DEBUG=True`, Django uses the console email backend. Request a reset at
`/forgot-password` and the email (including the reset link) is printed to the backend
terminal. The API response also includes a `reset_url` field in DEBUG only, which can be
used to test the flow without opening an inbox. In production this field is never returned.

### Environment variables

Backend (`backend/.env`, see `.env.example`):
- `DJANGO_SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`
- `CORS_ALLOWED_ORIGINS`, `FRONTEND_URL`
- `MPESA_*` — Daraja credentials and callback URL
- `AI_API_KEY`, `AI_API_BASE_URL`
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USE_TLS`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL` (used when `DEBUG=False`)

Frontend (`frontend/.env`): `VITE_API_URL`

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@fshionhub.co.ke | admin123 |
| Customer | customer@example.com | customer123 |

## M-Pesa Daraja Setup

1. Create a Safaricom Daraja developer account at https://developer.safaricom.co.ke
2. Create an app in the sandbox environment
3. Copy credentials to `backend/.env`:
   - `MPESA_CONSUMER_KEY`
   - `MPESA_CONSUMER_SECRET`
   - `MPESA_PASSKEY`
   - `MPESA_SHORTCODE`
   - `MPESA_CALLBACK_URL`
4. For production, switch `MPESA_BASE_URL` to `https://api.safaricom.co.ke`

## AI Assistant Setup

Set `AI_API_KEY` in `backend/.env` to enable OpenAI-backed AI responses. Without it, the assistant uses built-in rule-based responses.

## API Documentation

Once the backend is running:
- Swagger UI: `http://localhost:8000/api/docs/`
- ReDoc: `http://localhost:8000/api/redoc/`
- Health check: `http://localhost:8000/api/health/`

## Technologies

**Frontend:** React 18, Vite 5, TypeScript, Tailwind CSS 3, Framer Motion, Lucide React, React Router 6, Axios

**Backend:** Django 4.2+ (tested with 6.1), Django REST Framework, SimpleJWT with token blacklist, django-cors-headers, drf-spectacular, Pillow, python-dotenv

**Database:** SQLite (development), PostgreSQL (production-ready via settings)

## License

© 2026 FSHION HUB. All rights reserved.
