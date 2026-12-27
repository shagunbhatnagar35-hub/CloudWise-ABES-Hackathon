# CloudWise – Cloud Service Model & Cost Advisor

## Project Description
CloudWise is a cloud cost and service model recommendation application developed for the ABES Hackathon 2026 – Problem 2.

It helps users choose suitable cloud service and deployment models by comparing costs and simulating workload elasticity.

## Features
- Cloud service model recommendation.
- Deployment model recommendation.
- Monthly cost comparison of five options:
  - On-demand IaaS
  - Reserved IaaS
  - PaaS
  - SaaS
  - On-premise
- 24-hour traffic and elasticity simulation.
- Instance scaling and SLA breach analysis.
- Save and compare workload scenarios.
- REST API for cost estimation.
- Health-check API.

## Technologies Used
- Next.js
- React.js
- JavaScript
- PostgreSQL
- Neon Database
- Recharts
- Vercel

## Installation and Setup

1. Clone the repository:

   `https://github.com/shagunbhatnagar35-hub/CloudWise-ABES-Hackathon`

2. Open the project folder:

   `cd CloudWise-ABES-Hackathon`

3. Install dependencies:

   `npm install`

4. Create `.env.local` in the project root:

   `DATABASE_URL=your_neon_connection_string`

   `ROLL_NO=your_roll_number`

5. Start the development server:

   `npm run dev`

6. Open `http://localhost:3000`.

## API Endpoints

- `GET /api/health` – Checks application health.
- `POST /api/estimate` – Calculates cloud cost estimates.
- `GET /api/scenarios` – Retrieves saved scenarios.

## Live Demo
[https://cloud-wise-abes-hackathon.vercel.app/]

## Architecture Diagram
See `docs/architecture.png` in this repository.

## Project Details
- **Project:** CloudWise
- **Hackathon:** ABES Hackathon 2026
- **Problem Statement:** Problem 2 – Cloud Service Model & Cost Advisor
