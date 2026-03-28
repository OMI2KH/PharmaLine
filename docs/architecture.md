PharmaLine Architecture

Overview

PharmaLine is a B2B pharmaceutical marketplace with a Node.js/Express backend, Next.js frontend, and Expo React Native mobile app. It uses PostgreSQL for data, Redis for sessions, and Firebase for file storage.

Components





Backend: Express.js, PostgreSQL, Redis, Firebase Storage, Telebirr/WeBirr stubs.



Frontend: Next.js with TailwindCSS, App Router.



Mobile: Expo React Native with NativeWind.



Security: JWT, bcrypt, helmet, rate limiting.



Deployment: Docker Compose, PM2.

Data Flow





User registers/logs in → JWT issued.



Suppliers/pharmacies upload documents → Firebase Storage → PostgreSQL.



Admins approve documents → Verification status updated.



Suppliers add drugs with QR codes → Pharmacies search/order.



Payments via Telebirr/WeBirr → Escrow until delivery.

Scalability





Redis caching for performance.



PostgreSQL for relational data.



Docker for easy deployment.