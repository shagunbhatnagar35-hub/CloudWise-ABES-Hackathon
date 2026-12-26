# CloudWise – ABES Cloud Hackathon 2026 (Problem 2)

**Summary:** A cloud advisor that recommends service models, compares monthly costs and simulates elastic scaling.

## 1. Project overview
- Project: CloudWise
- Student: [Your full name]
- Roll number: [Your university roll number]
- Problem chosen: 2 – CloudWise
- Summary: A cloud advisor that recommends service models, compares monthly costs and simulates elastic scaling.

## 2. System parameters
All shared values are in `config/cloudRates.js`.
- Target utilisation: 70% per instance
- Minimum instances: 1 at every hour
- Scale-up delay: 1 hour
- Month: 30 days / 720 hours

## 3. Technical architecture
- Frontend: Next.js pages, deployed on Vercel (PaaS).
- Backend: Next.js API routes/serverless functions, deployed on Vercel (PaaS).
- Database: Neon PostgreSQL (managed database / PaaS).
- Object storage: Not required.
- Diagram: `docs/architecture.png`.

## 4. Proof of zero cost
Use only free plans. Suggested stack: Vercel Hobby + Neon Free. No credit/debit card is required for the project setup described here. Check the current provider signup terms before creating accounts. Do not enable a paid plan.

## 5. Scaling to 800 users
The UI is a static Next.js page and API routes are stateless. At 800 simultaneous users, the first constraint is likely to be database connections/queries or the serverless function concurrency limit, depending on provider quotas. Use a pooled Neon connection, keep API handlers stateless, cache reusable data, and let the serverless platform add concurrent function instances. Load-test within free-tier limits; do not deliberately exceed provider quotas.

## 6. Setup and API
Requirements: Node.js 18 or later and a PostgreSQL database such as Neon.

```bash
npm install
cp .env.example .env.local
# Add your Neon connection string as DATABASE_URL in .env.local
npm run dev
```

Open http://localhost:3000.

### Environment variables
- `DATABASE_URL`: PostgreSQL connection string (required for saving scenarios)
- `ROLL_NO`: optional roll number displayed by `/api/health`

### API endpoints
- `GET /api/health` – health status JSON.
- `POST /api/estimate` – accepts workload JSON and returns recommendations, cost breakdown and simulator data.
- `GET /api/scenarios` – lists saved scenarios.
- `POST /api/scenarios` – saves `{ "name": "...", "workload": {...}, "result": {...} }`.
- `GET /api/scenarios/{id}` – retrieves one saved scenario.

Example estimate request:
```json
{
  "name": "College ERP",
  "users": 300,
  "storageGB": 100,
  "dataOutGB": 50,
  "osControl": false,
  "campusData": false,
  "template": "college ERP",
  "traffic": [20,18,15,12,10,12,25,60,90,120,140,130,110,100,120,150,170,130,90,60,40,30,25,20]
}
```

## 7. Important links
- Live demo: [Add deployed Vercel URL]
- Health: [Add deployed URL]/api/health
- GitHub: [Add public repository URL]
- Demo video: [Add unlisted video URL]

## 8. Declaration
This is an individual student project. I will review, understand and be able to explain every part of the code. AI assistance used: ChatGPT for project scaffolding, code suggestions and documentation; all code has to be tested and understood by the student before submission.

## Cost calculation notes
- IaaS size is selected based on peak traffic. Instance count per hour is `max(1, ceil(RPS / (capacity × 0.70)))`.
- Reserved IaaS is modelled at 40% off, billed for 720 hours.
- PaaS instances use 150 req/s capacity and ₹6/hour.
- SaaS uses ₹150/user/month.
- Storage uses ₹2/GB-month; data out uses ₹5/GB.
- On-premise monthly compute uses ₹2,40,000 / 36 + ₹3,000 upkeep.
- All amounts are simulated, not actual cloud bills.

## Important implementation note
The recommendation rules are deliberately transparent and simple for a classroom demonstration. The rate card does not specify SaaS storage/transfer inclusion, so this project adds the same listed storage and transfer charges to every option. Confirm this interpretation with your instructor if they expect a different convention.
