PharmaLine - Verified B2B Pharmaceutical Marketplace

Tagline: Move real medicine, fast and safe. Verified suppliers. Verified buyers. Trusted supply.

PharmaLine is a production-ready B2B platform connecting verified pharmaceutical suppliers and pharmacies in Ethiopia. It features secure authentication, manual license verification, QR code-based anti-counterfeit measures, escrow payments, and a lean logistics dashboard.

Project Structure

pharma-b2b-platform/
├── backend/                # Node.js Express API
│   ├── package.json
│   ├── src/
│   │   ├── server.js
│   │   ├── app.js
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   ├── env.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Pharmacy.js
│   │   │   ├── Drug.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── pharmacyController.js
│   │   │   ├── drugController.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── pharmacyRoutes.js
│   │   │   ├── drugRoutes.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   ├── verifyUpload.js
│   │   ├── utils/
│   │   │   ├── email.js
│   │   │   ├── fileUpload.js
│   │   └── tests/
│   ├── scripts/
│   │   ├── migrate.js
│   │   ├── seed.js
├── frontend/               # Next.js React app
│   ├── package.json
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.js
│   │   │   ├── page.js
│   │   │   ├── login/page.js
│   │   │   ├── dashboard/page.js
│   │   │   ├── verify-upload/page.js
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── Footer.js
│   │   │   ├── DrugCard.js
│   │   │   ├── PharmacyCard.js
│   │   ├── utils/
│   │   │   ├── api.js
│   │   │   ├── auth.js
│   │   ├── styles/
│   │   │   ├── globals.css
├── mobile/                # Expo React Native app
│   ├── package.json
│   ├── App.js
│   ├── src/
│   │   ├── screens/
│   │   │   ├── LoginScreen.js
│   │   │   ├── PharmacyListScreen.js
│   │   │   ├── DrugSearchScreen.js
│   │   │   ├── VerifyScreen.js
│   │   ├── components/
│   │   │   ├── DrugItem.js
│   │   │   ├── PharmacyItem.js
│   │   ├── utils/
│   │   │   ├── api.js
├── docs/
│   ├── architecture.md
│   ├── api-spec.yaml
│   ├── roadmap.md
├── scripts/
│   ├── migrate.js
│   ├── seed.js
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md

Setup Instructions

Prerequisites





Node.js 20+



Docker & Docker Compose



PostgreSQL 15+, Redis 7+



Firebase project (for Storage)



Telebirr/WeBirr API keys (sandbox for testing)

Environment Variables

Copy .env.example to .env:

DB_HOST=localhost
DB_PORT=5432
DB_NAME=pharmaline
DB_USER=postgres
DB_PASSWORD=secret
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_jwt_secret
FIREBASE_PROJECT_ID=your_project
FIREBASE_PRIVATE_KEY_ID=...
TELEBIRR_APP_ID=your_app_id
TELEBIRR_APP_SECRET=your_secret
WEBIRR_MERCHANT_ID=your_merchant_id
WEBIRR_SECRET=your_secret
BACKEND_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000
PORT=5000

Local Development





Start Docker: docker-compose up -d



Backend: cd backend && npm install && npm run migrate && npm start



Frontend: cd frontend && npm install && npm run dev



Mobile: cd mobile && npm install && npx expo start



Seed DB: cd backend && npm run seed

Production Deployment





Build & run: docker-compose -f docker-compose.prod.yml up



Or deploy to Vercel (frontend), Heroku/AWS (backend), and app stores (mobile).



Use PM2: cd backend && pm2 start src/server.js

Testing





Backend: cd backend && npm test



Frontend: cd frontend && npm test

API Endpoints





POST /api/v1/auth/register - Register user



POST /api/v1/auth/login - Login with JWT



POST /api/v1/upload/documents - Upload licenses



POST /api/v1/admin/approve/:id - Approve user



POST /api/v1/drugs - Add drug



GET /api/v1/drugs - Search drugs



POST /api/v1/orders - Place order



POST /api/v1/payments/telebirr - Initiate Telebirr payment

Next Steps





Integrate EFDA API for automated verification.



Add full logistics with courier APIs.



Implement blockchain for drug provenance.