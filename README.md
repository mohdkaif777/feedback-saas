# Feedback Frontend

Next.js frontend for the Feedback SaaS app.

## Local Setup

1. Install dependencies.
2. Copy environment variables.
3. Run the dev server.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Environment Variables

Required in .env.local or your hosting provider:

- NEXT_PUBLIC_API_URL: Backend base API URL, for example https://api.yourdomain.com/api
- NEXT_PUBLIC_APP_URL: Public frontend URL, for example https://yourdomain.com

Share links and QR in the admin dashboard are generated from NEXT_PUBLIC_APP_URL.

## Production Build

```bash
npm run build
npm run start
```

## Deploy Checklist

1. Deploy backend on Render first and verify /health responds with 200.
2. Set NEXT_PUBLIC_API_URL to backend /api URL.
3. Set NEXT_PUBLIC_APP_URL to your final frontend domain.
4. Redeploy frontend after env changes.
5. Verify admin dashboard share link opens a working feedback URL.
6. Verify QR scan opens the same URL.

Example backend URL:

- https://your-backend.onrender.com

## Common Runtime Issue

If npm run dev says another Next.js dev server is already running, stop the old process shown in the error:

```bash
taskkill /PID <pid> /F
```
