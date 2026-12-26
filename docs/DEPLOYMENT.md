# Deployment checklist (free tiers only)

1. Create a public GitHub repository and push this project from your own account.
2. Create a Neon PostgreSQL project on its free plan. Copy its pooled connection string.
3. Import the GitHub repository into Vercel. Select the Next.js framework preset.
4. In Vercel project settings, add `DATABASE_URL` and `ROLL_NO` environment variables.
5. Deploy. Verify `/api/health`, then test an estimate and save a scenario.
6. Keep the deployment within free-plan quotas. Never add a payment card or enable a paid plan if prohibited by the hackathon.

Do not commit `.env.local`. The `.env.example` contains only variable names.
