# Deployment Guide

## Backend on Render

1. Push repository to GitHub.
2. Create a new Web Service in Render.
3. Configure:
- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`
4. Add environment variables:
- `PORT` = `10000` (or leave Render default)
- `NODE_ENV` = `production`
- `MONGO_URI` = your MongoDB Atlas URI
- `JWT_SECRET` = strong secret
- `CLIENT_URL` = your Vercel frontend URL
5. Deploy.
6. Run seed once from Render Shell:

```bash
npm run seed
```

## Frontend on Vercel

1. Import same GitHub repo into Vercel.
2. Configure:
- Root Directory: `client`
- Build Command: `npm run build`
- Output Directory: `dist`
3. Add env variable:
- `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
4. Deploy.

## Post Deployment Checks

1. Open frontend login page.
2. Login with seeded admin account.
3. Create a sales officer and car models.
4. Verify slabs and reports.
5. Login as sales officer and submit monthly entry.
6. Confirm incentive calculation and reports update.
