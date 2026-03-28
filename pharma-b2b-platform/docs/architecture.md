# PharmaLine Architecture
## Verified B2B Pharmaceutical Marketplace

*Version: 2.0.0 | Last Updated: January 2024*

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [System Overview](#system-overview)
3. [Architecture Principles](#architecture-principles)
4. [Technology Stack](#technology-stack)
5. [High-Level Architecture](#high-level-architecture)
6. [Microservices Architecture](#microservices-architecture)
7. [Data Architecture](#data-architecture)
8. [Security Architecture](#security-architecture)
9. [Deployment Architecture](#deployment-architecture)
10. [Monitoring & Observability](#monitoring--observability)
11. [Scalability Strategy](#scalability-strategy)
12. [Disaster Recovery](#disaster-recovery)
13. [Future Architecture](#future-architecture)
14. [Compliance & Regulations](#compliance--regulations)
15. [Performance Metrics](#performance-metrics)
16. [Cost Optimization](#cost-optimization)

## Executive Summary

PharmaLine is a comprehensive B2B pharmaceutical marketplace designed to connect verified suppliers with pharmacies across Ethiopia. The platform ensures drug authenticity through blockchain provenance, enables secure transactions via escrow payments, and provides real-time logistics tracking. This document outlines the enterprise-grade architecture that supports these capabilities at scale.

**Key Business Objectives:**
- Reduce counterfeit drugs in supply chain by 90%
- Decrease procurement time from weeks to hours
- Increase supply chain transparency by 100%
- Enable secure digital payments for pharmaceutical trade
- Provide real-time inventory visibility

**Architecture Goals:**
- High availability (99.99% uptime)
- Scalable to handle 10,000+ concurrent users
- Sub-second response times for critical operations
- End-to-end security and compliance
- Cost-effective operation

## System Overview

### Core Components

┌─────────────────────────────────────────────────────────────────┐
│ CLIENT LAYER │
├────────────────┬─────────────────┬────────────────┬─────────────┤
│ Web App │ Mobile App │ Admin Panel │ APIs │
│ (Next.js) │ (React Native) │ (Dashboard) │ (Partners) │
└────────────────┴─────────────────┴────────────────┴─────────────┘
│
┌─────────────────────────────────────────────────────────────────┐
│ GATEWAY LAYER │
├────────────────┬─────────────────┬────────────────┬─────────────┤
│ API Gateway │ Load Balancer │ CDN/Edge │ WAF/DDOS │
│ (Nginx) │ (HAProxy) │ (Cloudflare) │ Protection │
└────────────────┴─────────────────┴────────────────┴─────────────┘
│
┌─────────────────────────────────────────────────────────────────┐
│ MICROSERVICES LAYER │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│ │ Auth │ │ Orders │ │ Payments │ │ Drugs │ │
│ │ Service │ │ Service │ │ Service │ │ Service │ │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│ │ Pharmacy │ │ Logistics│ │ Notify │ │ Analytics│ │
│ │ Service │ │ Service │ │ Service │ │ Service │ │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│ │Blockchain│ │ AI/ML │ │ Search │ │ Audit │ │
│ │ Service │ │ Service │ │ Service │ │ Service │ │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ │
└─────────────────────────────────────────────────────────────────┘
│
┌─────────────────────────────────────────────────────────────────┐
│ DATA LAYER │
├────────────────┬─────────────────┬────────────────┬─────────────┤
│ PostgreSQL │ Redis │ Firebase │ Kafka │
│ (Primary DB) │ (Cache/Queue) │ (Storage) │ (Events) │
├────────────────┼─────────────────┼────────────────┼─────────────┤
│ Hyperledger │ Elasticsearch │ MinIO/S3 │ MongoDB │
│ (Blockchain) │ (Search) │ (Documents) │ (Logs) │
└────────────────┴─────────────────┴────────────────┴─────────────┘
text


### System Characteristics

| Characteristic | Target | Measurement |
|----------------|---------|-------------|
| Availability | 99.99% | Uptime percentage |
| Response Time | < 200ms | API endpoint P95 |
| Throughput | 10,000 RPM | Requests per minute |
| Data Consistency | Strong | ACID compliance |
| Fault Tolerance | Automatic failover | Recovery time < 5min |
| Scalability | Auto-scaling | Up to 100 instances |

## Architecture Principles

### 1. Microservices First
- Each service owns its data and business logic
- Services communicate via well-defined APIs
- Independent deployment and scaling
- Technology agnostic per service

### 2. Event-Driven Design
- Loose coupling between services
- Real-time event processing
- Event sourcing for critical workflows
- Kafka for event backbone

### 3. Security by Design
- Zero-trust security model
- Defense in depth
- Encryption everywhere
- Regular security audits

### 4. Cloud Native
- Containerized deployment
- Infrastructure as Code
- Auto-scaling
- Multi-region deployment

### 5. Observability First
- Comprehensive logging
- Distributed tracing
- Real-time metrics
- Proactive monitoring

### 6. Compliance Ready
- GDPR, HIPAA, PCI-DSS compliance
- Audit trails for all operations
- Data retention policies
- Regulatory reporting

## Technology Stack

### Backend Services
| Service | Technology | Purpose | Scale |
|---------|------------|---------|-------|
| API Gateway | Nginx + Lua | Request routing, rate limiting | 100K RPM |
| Authentication | Node.js + Redis | JWT, 2FA, session management | 50K users |
| Order Processing | Node.js + PostgreSQL | Order lifecycle management | 10K orders/hour |
| Payment Service | Node.js + Redis | Payment gateway integration | 5K transactions/hour |
| Drug Catalog | Node.js + Elasticsearch | Drug search and filtering | 1M+ drugs |
| Pharmacy Service | Node.js + PostgreSQL | Pharmacy management | 50K pharmacies |
| Logistics Service | Python + Redis | Shipment tracking | 5K shipments/day |
| Notification Service | Node.js + Firebase | Email, SMS, push notifications | 100K notifications/hour |
| Analytics Service | Python + ClickHouse | Business intelligence | Real-time analytics |
| Blockchain Service | Hyperledger Fabric | Drug provenance | 100K transactions/day |
| AI/ML Service | Python + TensorFlow | Recommendations, predictions | Batch + real-time |
| Search Service | Elasticsearch | Full-text search | Sub-second responses |

### Frontend & Mobile
| Platform | Technology | Purpose | Target |
|----------|------------|---------|--------|
| Web Application | Next.js 14 + React 18 | Primary user interface | Desktop/Tablet |
| Mobile Application | React Native + Expo | On-the-go access | iOS & Android |
| Admin Dashboard | React + Material-UI | Management interface | Administrators |
| PWA | Service Workers | Offline capabilities | Mobile web |

### Data Storage
| Storage Type | Technology | Purpose | Capacity |
|--------------|------------|---------|----------|
| Primary Database | PostgreSQL 15 | Transactional data | 1TB+ |
| Cache | Redis 7 | Session, rate limiting | 32GB |
| Object Storage | Firebase Storage | User uploads, documents | Unlimited |
| Search Index | Elasticsearch 8 | Full-text search | 500GB |
| Event Streaming | Apache Kafka | Real-time events | 1M events/sec |
| Blockchain Ledger | Hyperledger Fabric | Immutable records | Append-only |
| Time-series Data | InfluxDB | Metrics, monitoring | 100GB |
| Log Storage | Loki + S3 | Application logs | 1TB |

### Infrastructure
| Component | Technology | Purpose | Configuration |
|-----------|------------|---------|---------------|
| Containerization | Docker | Application packaging | Multi-stage builds |
| Orchestration | Docker Swarm/Kubernetes | Container management | Auto-scaling |
| Service Mesh | Istio | Service-to-service communication | mTLS, traffic management |
| CI/CD | GitHub Actions | Automated deployment | Blue-green deployment |
| Monitoring | Prometheus + Grafana | Metrics collection | Real-time dashboards |
| Logging | Loki + Grafana | Log aggregation | Centralized logging |
| Tracing | Jaeger | Distributed tracing | End-to-end visibility |
| Load Balancing | HAProxy/Nginx | Traffic distribution | Round-robin + health checks |
| CDN | Cloudflare | Static asset delivery | Global edge network |

## High-Level Architecture

### Physical Architecture

┌─────────────────────────────────────────────────────────────────────────────┐
│ ETHIOPIA REGION (ADDIS ABABA) │
├─────────────────────────────────────────────────────────────────────────────┤
│ │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ PUBLIC CLOUD (AWS/Azure) │ │
│ │ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ │ │
│ │ │ Availability │ │ Availability │ │ Availability │ │ │
│ │ │ Zone A │ │ Zone B │ │ Zone C │ │ │
│ │ └─────────────────┘ └─────────────────┘ └─────────────────┘ │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│ │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ ON-PREMISE DATA CENTER │ │
│ │ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ │ │
│ │ │ Primary Site │ │ DR Site │ │ Edge Cache │ │ │
│ │ │ (Addis Ababa) │ │ (Bahir Dar) │ │ (Regions) │ │ │
│ │ └─────────────────┘ └─────────────────┘ └─────────────────┘ │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│ │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ HYBRID CONNECTIVITY │ │
│ │ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ │ │
│ │ │ VPN Tunnel │ │ Direct Connect│ │ SD-WAN │ │ │
│ │ │ (IPSec) │ │ (AWS) │ │ (Multi-link) │ │ │
│ │ └─────────────────┘ └─────────────────┘ └─────────────────┘ │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
text


### Network Architecture

┌─────────────────────────────────────────────────────────────────────────────┐
│ INTERNET │
│ │ │
│ ┌─────────▼─────────┐ │
│ │ GLOBAL LOAD │ │
│ │ BALANCER │ │
│ │ (Cloudflare/ │ │
│ │ AWS ALB) │ │
│ └─────────┬─────────┘ │
│ │ │
│ ┌───────────────┴─────────────────┐ │
│ ┌───────▼──────┐ ┌───────▼──────┐ │
│ │ WEB TIER │ │ API TIER │ │
│ │ (Public) │ │ (Private) │ │
│ │ │ │ │ │
│ │ • Frontend │ │ • Backend │ │
│ │ • CDN Edge │ │ • Microsvc │ │
│ │ • WAF │ │ • API GW │ │
│ └───────┬──────┘ └───────┬──────┘ │
│ │ │ │
│ ┌─────────▼─────────────────────────────────▼─────────┐ │
│ │ APPLICATION TIER │ │
│ │ (Private) │ │
│ │ │ │
│ │ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ │ │
│ │ │ Auth │ │ Orders │ │Payment │ │ Drug │ │ │
│ │ │ Service │ │ Service │ │ Service │ │ Service │ │ │
│ │ └─────────┘ └─────────┘ └─────────┘ └─────────┘ │ │
│ │ │ │
│ │ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ │ │
│ │ │Pharmacy │ │Logistics│ │Notify │ │Analytics│ │ │
│ │ │ Service │ │ Service │ │ Service │ │ Service │ │ │
│ │ └─────────┘ └─────────┘ └─────────┘ └─────────┘ │ │
│ └─────────────────┬─────────────────┬─────────────────┘ │
│ │ │ │
│ ┌─────────────────▼─────────────────▼─────────────────┐ │
│ │ DATA TIER │ │
│ │ (Private) │ │
│ │ │ │
│ │ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ │ │
│ │ │PostgreSQL│ │ Redis │ │ Kafka │ │ Firebase│ │ │
│ │ │ Cluster │ │ Cluster │ │ Cluster │ │ Storage │ │ │
│ │ └─────────┘ └─────────┘ └─────────┘ └─────────┘ │ │
│ │ │ │
│ │ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ │ │
│ │ │Hyper- │ │Elastic- │ │ MinIO │ │ Loki │ │ │
│ │ │ledger │ │ search │ │ (S3) │ │ (Logs) │ │ │
│ │ │Fabric │ │ Cluster │ │ │ │ │ │ │
│ │ └─────────┘ └─────────┘ └─────────┘ └─────────┘ │ │
│ └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
text


## Microservices Architecture

### Service Breakdown

#### 1. Authentication Service (`auth-service`)
**Purpose:** User authentication and authorization
**Technology:** Node.js + Redis + PostgreSQL
**Key Features:**
- JWT token generation/validation
- Role-Based Access Control (RBAC)
- Two-factor authentication
- Session management
- OAuth2 integration
- Rate limiting

**API Endpoints:**

POST /api/v1/auth/register # User registration
POST /api/v1/auth/login # User login
POST /api/v1/auth/logout # User logout
POST /api/v1/auth/refresh # Token refresh
POST /api/v1/auth/forgot-password # Password reset
POST /api/v1/auth/verify-email # Email verification
GET /api/v1/auth/profile # Get user profile
PUT /api/v1/auth/profile # Update profile
POST /api/v1/auth/2fa/enable # Enable 2FA
POST /api/v1/auth/2fa/verify # Verify 2FA
text


**Database Schema:**
```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('supplier', 'pharmacy', 'admin', 'courier', 'regulator')),
    is_verified BOOLEAN DEFAULT false,
    verification_status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- Sessions table
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    device_info JSONB,
    ip_address INET,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

2. Order Service (order-service)

Purpose: Order lifecycle management
Technology: Node.js + PostgreSQL + Redis
Key Features:

    Order creation and processing

    Inventory management

    Order status tracking

    Invoice generation

    Return/refund processing

Event Flow:

graph LR
    A[Order Created] --> B[Inventory Check]
    B --> C[Payment Processing]
    C --> D[Supplier Notification]
    D --> E[Logistics Assignment]
    E --> F[Shipment Tracking]
    F --> G[Delivery Confirmation]
    G --> H[Payment Settlement]

3. Payment Service (payment-service)

Purpose: Payment processing and reconciliation
Technology: Node.js + Redis + PostgreSQL
Key Features:

    Multiple payment gateway integration (Telebirr, WeBirr, bank transfer)

    Escrow account management

    Payment reconciliation

    Refund processing

    Fraud detection

Payment Flow:
text

1. User initiates payment → 2. Create payment record → 3. Redirect to gateway
4. Gateway callback → 5. Verify payment → 6. Update order status
7. Notify parties → 8. Settle to supplier account

4. Drug Service (drug-service)

Purpose: Drug catalog management
Technology: Node.js + Elasticsearch + PostgreSQL
Key Features:

    Drug search and filtering

    Inventory management

    Price management

    Batch tracking

    QR code generation

    Expiry management

Search Architecture:
text

User Query → API Gateway → Drug Service → Elasticsearch Cluster
                                           │
                                     ┌─────┴─────┐
                                     │  Primary  │
                                     │   Node    │
                                     └─────┬─────┘
                                           │
                                    ┌──────┴──────┐
                                    │ Data Nodes  │
                                    │ (Sharded)   │
                                    └─────────────┘

5. Pharmacy Service (pharmacy-service)

Purpose: Pharmacy management and verification
Technology: Node.js + PostgreSQL + Redis
Key Features:

    Pharmacy registration

    License verification

    EFDA API integration

    Location services

    Pharmacy rating system

6. Logistics Service (logistics-service)

Purpose: Shipment tracking and management
Technology: Python + Redis + PostgreSQL
Key Features:

    Multiple carrier integration (EthioPost, DHL, FedEx)

    Real-time tracking

    Route optimization

    Delivery scheduling

    Proof of delivery

7. Notification Service (notification-service)

Purpose: Multi-channel notifications
Technology: Node.js + Redis + Firebase
Key Features:

    Email notifications (SMTP, SendGrid)

    SMS notifications (Twilio, local providers)

    Push notifications (Firebase Cloud Messaging)

    In-app notifications

    Notification preferences

8. Analytics Service (analytics-service)

Purpose: Business intelligence and reporting
Technology: Python + ClickHouse + Redis
Key Features:

    Real-time analytics

    Sales reports

    Inventory analytics

    User behavior tracking

    Predictive analytics

9. Blockchain Service (blockchain-service)

Purpose: Drug provenance and traceability
Technology: Hyperledger Fabric + Node.js
Key Features:

    Drug batch registration

    Supply chain tracking

    Immutable audit trail

    Smart contracts

    Verification APIs

Blockchain Network:
text

Organization: PharmaLine
- Peer Nodes: 3 (for redundancy)
- Orderer Nodes: 3 (Raft consensus)
- CA: 1 (Certificate Authority)
- Channel: pharmaline-channel
- Chaincode: drug-provenance

10. AI/ML Service (ai-ml-service)

Purpose: Intelligent recommendations and predictions
Technology: Python + TensorFlow + Redis
Key Features:

    Drug recommendations

    Price prediction

    Demand forecasting

    Fraud detection

    Sentiment analysis

ML Pipeline:
text

Data Collection → Data Preprocessing → Model Training → Model Evaluation
       ↓                   ↓                  ↓               ↓
[PostgreSQL]        [Feature Engineering] [TensorFlow]  [Validation]
       ↓                   ↓                  ↓               ↓
[Real-time Data]   [Batch Processing]   [Model Registry] [Deployment]

Service Communication
Synchronous Communication (REST/gRPC)
yaml

# Service-to-service communication
auth-service → order-service: JWT validation
order-service → payment-service: Payment initiation
payment-service → notification-service: Payment confirmation
drug-service → blockchain-service: Batch registration

Asynchronous Communication (Kafka)
yaml

# Event publishing
Topics:
  - orders.created
  - payments.completed
  - shipments.updated
  - drugs.verified
  - notifications.sent

# Consumer groups:
  - analytics-service (reads all events)
  - notification-service (reads specific events)
  - audit-service (reads all events for compliance)

Service Mesh (Istio)
yaml

# Service mesh configuration
apiVersion: networking.istio.io/v1beta1
kind: VirtualService
metadata:
  name: order-service
spec:
  hosts:
  - order-service
  http:
  - route:
    - destination:
        host: order-service
        subset: v1
    timeout: 5s
    retries:
      attempts: 3
      perTryTimeout: 2s

Data Architecture
Database Design
PostgreSQL Schema Design
sql

-- Core tables
CREATE TABLE drugs (
    id UUID PRIMARY KEY,
    generic_name VARCHAR(255) NOT NULL,
    brand_name VARCHAR(255) NOT NULL,
    batch_number VARCHAR(100) UNIQUE NOT NULL,
    manufacturer VARCHAR(255) NOT NULL,
    expiry_date DATE NOT NULL,
    wholesale_price DECIMAL(10,2) NOT NULL,
    quantity_available INTEGER NOT NULL,
    supplier_id UUID REFERENCES users(id),
    qr_code TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_drugs_supplier (supplier_id),
    INDEX idx_drugs_expiry (expiry_date),
    INDEX idx_drugs_search (generic_name, brand_name)
);

CREATE TABLE orders (
    id UUID PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    pharmacy_id UUID REFERENCES pharmacies(id),
    supplier_id UUID REFERENCES users(id),
    status VARCHAR(50) NOT NULL,
    total_amount DECIMAL(12,2) NOT NULL,
    payment_status VARCHAR(50) NOT NULL,
    shipping_address JSONB NOT NULL,
    items JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_orders_pharmacy (pharmacy_id),
    INDEX idx_orders_supplier (supplier_id),
    INDEX idx_orders_status (status),
    INDEX idx_orders_created (created_at)
);

CREATE TABLE shipments (
    id UUID PRIMARY KEY,
    order_id UUID REFERENCES orders(id),
    tracking_number VARCHAR(100),
    carrier VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    estimated_delivery TIMESTAMP,
    actual_delivery TIMESTAMP,
    tracking_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_shipments_order (order_id),
    INDEX idx_shipments_tracking (tracking_number),
    INDEX idx_shipments_status (status)
);

Data Partitioning Strategy
sql

-- Time-based partitioning for orders
CREATE TABLE orders_2024_01 PARTITION OF orders
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

CREATE TABLE orders_2024_02 PARTITION OF orders
    FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');

-- Regional partitioning for pharmacies
CREATE TABLE pharmacies_addis PARTITION OF pharmacies
    FOR VALUES IN ('Addis Ababa');

CREATE TABLE pharmacies_oromia PARTITION OF pharmacies
    FOR VALUES IN ('Oromia');

Data Replication
yaml

# PostgreSQL replication
primary:
  database: pharmaline_primary
  replicas:
    - pharmaline_replica_1 (sync)
    - pharmaline_replica_2 (async)
    - pharmaline_replica_3 (async for analytics)

# Redis replication
redis_master:
  slaves:
    - redis_slave_1 (read replicas)
    - redis_slave_2 (read replicas)

Caching Strategy
Multi-level Caching
yaml

Level 1: In-memory cache (Redis)
  - TTL: 5 minutes to 1 hour
  - Size: 32GB per node
  - Use: Session data, rate limiting, frequently accessed data

Level 2: CDN Cache (Cloudflare)
  - TTL: 1 hour to 24 hours
  - Use: Static assets, API responses

Level 3: Browser Cache
  - TTL: Configurable per resource
  - Use: Static files, user-specific data

Cache Invalidation Strategy
javascript

// Pattern: Write-through cache with TTL
async function getDrug(drugId) {
  const cacheKey = `drug:${drugId}`;
  
  // Try cache first
  let drug = await redis.get(cacheKey);
  if (drug) {
    return JSON.parse(drug);
  }
  
  // Cache miss - fetch from database
  drug = await db.drugs.findByPk(drugId);
  
  // Update cache with TTL
  if (drug) {
    await redis.setex(cacheKey, 300, JSON.stringify(drug)); // 5 minutes
  }
  
  return drug;
}

// Invalidate on update
async function updateDrug(drugId, updates) {
  await db.drugs.update(updates, { where: { id: drugId } });
  
  // Invalidate cache
  await redis.del(`drug:${drugId}`);
  
  // Publish update event
  await kafka.publish('drugs.updated', { drugId, updates });
}

Data Flow Architecture
Real-time Data Processing
text

Data Sources → Kafka Topics → Stream Processing → Data Sinks
    ↓               ↓               ↓               ↓
[API Calls]   [orders.created] [Flink/Kafka] [PostgreSQL]
[User Actions][payments.completed] [Streams] [Elasticsearch]
[IoT Devices][shipments.updated]          [Redis]
                                     [Data Warehouse]

Batch Processing
text

Data Extraction → Transformation → Loading → Analysis
      ↓               ↓              ↓          ↓
[PostgreSQL]    [Python/Spark]  [ClickHouse] [Grafana]
[Log Files]     [ETL Pipeline]  [Data Mart]  [Reports]
[External APIs]                 [Cube.js]    [Dashboards]

Security Architecture
Defense in Depth Strategy
Layer 1: Perimeter Security
yaml

Web Application Firewall (WAF):
  - OWASP Top 10 protection
  - Rate limiting
  - Bot detection
  - DDoS mitigation

API Gateway:
  - Authentication
  - Authorization
  - Request validation
  - Rate limiting per API key

Layer 2: Network Security
yaml

Network Segmentation:
  - Public subnet: Web tier
  - Private subnet: Application tier
  - Database subnet: Data tier
  - Management subnet: Admin access

Security Groups:
  - Minimum necessary access
  - Port-based filtering
  - IP whitelisting

Layer 3: Application Security
javascript

// Input validation
const validateDrugInput = Joi.object({
  genericName: Joi.string().min(2).max(255).required(),
  batchNumber: Joi.string().pattern(/^[A-Z0-9-]+$/).required(),
  expiryDate: Joi.date().min('now').required(),
  // ... additional validation
});

// SQL injection prevention (using parameterized queries)
const drug = await db.query(
  'SELECT * FROM drugs WHERE id = $1 AND supplier_id = $2',
  [drugId, userId]
);

// XSS protection
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"]
    }
  }
}));

Layer 4: Data Security
yaml

Encryption:
  - At rest: AES-256
  - In transit: TLS 1.3
  - Database: Transparent Data Encryption (TDE)
  - Files: Client-side encryption

Key Management:
  - AWS KMS / Azure Key Vault
  - Key rotation every 90 days
  - Hardware Security Modules (HSM)

Authentication & Authorization
JWT Implementation
javascript

// Token generation
const token = jwt.sign(
  {
    userId: user.id,
    email: user.email,
    role: user.role,
    permissions: user.permissions
  },
  process.env.JWT_SECRET,
  {
    expiresIn: '7d',
    issuer: 'pharmaline-api',
    audience: 'pharmaline-app'
  }
);

// Token validation middleware
const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Additional validation
    if (decoded.iss !== 'pharmaline-api') {
      throw new Error('Invalid issuer');
    }
    
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Please authenticate' });
  }
};

Role-Based Access Control (RBAC)
yaml

Roles:
  - Supplier:
    - Create drugs
    - View own orders
    - Update inventory
    - View analytics
  
  - Pharmacy:
    - Browse drugs
    - Place orders
    - Track shipments
    - View purchase history
  
  - Admin:
    - Manage users
    - View all orders
    - Generate reports
    - System configuration
  
  - Courier:
    - Update shipment status
    - Upload delivery proof
    - View assigned deliveries
  
  - Regulator:
    - View audit logs
    - Verify licenses
    - Generate compliance reports

Permissions Matrix:
  - drugs:create (Supplier)
  - drugs:read (All authenticated)
  - orders:create (Pharmacy)
  - orders:read:own (Supplier, Pharmacy)
  - orders:read:all (Admin)
  - shipments:update (Courier, Admin)
  - users:manage (Admin)

Compliance & Audit
Audit Logging
sql

-- Audit table schema
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_user (user_id),
    INDEX idx_audit_entity (entity_type, entity_id),
    INDEX idx_audit_timestamp (timestamp)
);

-- Trigger for automatic audit logging
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_logs (
        user_id,
        action,
        entity_type,
        entity_id,
        old_values,
        new_values
    ) VALUES (
        current_setting('app.user_id', TRUE)::UUID,
        TG_OP,
        TG_TABLE_NAME,
        COALESCE(NEW.id, OLD.id),
        CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN row_to_json(OLD) END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) END
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

GDPR Compliance
yaml

Data Protection:
  - PII encryption
  - Data minimization
  - Purpose limitation
  - Storage limitation

User Rights:
  - Right to access
  - Right to rectification
  - Right to erasure
  - Right to data portability
  - Right to object

Data Processing Records:
  - Processing activities log
  - Data protection impact assessments
  - Data breach notification procedures

Deployment Architecture
Infrastructure as Code
Terraform Configuration
hcl

# main.tf
provider "aws" {
  region = "eu-central-1"
}

module "vpc" {
  source = "terraform-aws-modules/vpc/aws"
  
  name = "pharmaline-vpc"
  cidr = "10.0.0.0/16"
  
  azs             = ["eu-central-1a", "eu-central-1b", "eu-central-1c"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24", "10.0.103.0/24"]
  
  enable_nat_gateway = true
  single_nat_gateway = true
}

module "ecs" {
  source = "terraform-aws-modules/ecs/aws"
  
  name = "pharmaline-ecs"
  
  capacity_providers = ["FARGATE", "FARGATE_SPOT"]
  
  default_capacity_provider_strategy = [
    {
      capacity_provider = "FARGATE_SPOT"
      weight            = 1
    }
  ]
}

Docker Configuration
dockerfile

# Backend Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache tzdata
ENV TZ=Africa/Addis_Ababa
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./
USER node
EXPOSE 5000
CMD ["node", "dist/server.js"]

Container Orchestration
Kubernetes Deployment
yaml

# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: order-service
  namespace: pharmaline
spec:
  replicas: 3
  selector:
    matchLabels:
      app: order-service
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    metadata:
      labels:
        app: order-service
        version: v1.0.0
    spec:
      containers:
      - name: order-service
        image: pharmaline/order-service:1.0.0
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: database-secret
              key: url
        resources:
          requests:
            memory: "256Mi"
            cpu: "100m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5

Service Mesh Configuration
yaml

# istio-virtual-service.yaml
apiVersion: networking.istio.io/v1beta1
kind: VirtualService
metadata:
  name: drug-service
spec:
  hosts:
  - drug-service.pharmaline.svc.cluster.local
  http:
  - match:
    - headers:
        x-canary:
          exact: "true"
    route:
    - destination:
        host: drug-service.pharmaline.svc.cluster.local
        subset: canary
      weight: 10
  - route:
    - destination:
        host: drug-service.pharmaline.svc.cluster.local
        subset: stable
      weight: 90
---
apiVersion: networking.istio.io/v1beta1
kind: DestinationRule
metadata:
  name: drug-service
spec:
  host: drug-service.pharmaline.svc.cluster.local
  subsets:
  - name: stable
    labels:
      version: v1.0.0
  - name: canary
    labels:
      version: v1.1.0
  trafficPolicy:
    connectionPool:
      tcp:
        maxConnections: 100
      http:
        http1MaxPendingRequests: 10
        maxRequestsPerConnection: 10
    outlierDetection:
      consecutive5xxErrors: 5
      interval: 30s
      baseEjectionTime: 30s
      maxEjectionPercent: 100

CI/CD Pipeline
GitHub Actions Workflow
yaml

# .github/workflows/deploy.yml
name: Deploy PharmaLine
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '20'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
    
    - name: Run security scan
      run: npm run security

  build-and-push:
    needs: test
    runs-on: ubuntu-latest
    if: github.event_name == 'push' && (github.ref == 'refs/heads/main' || github.ref == 'refs/heads/develop')
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v2
    
    - name: Log in to Container Registry
      uses: docker/login-action@v2
      with:
        registry: ${{ env.REGISTRY }}
        username: ${{ github.actor }}
        password: ${{ secrets.GITHUB_TOKEN }}
    
    - name: Extract metadata
      id: meta
      uses: docker/metadata-action@v4
      with:
        images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
    
    - name: Build and push
      uses: docker/build-push-action@v4
      with:
        context: .
        push: true
        tags: ${{ steps.meta.outputs.tags }}
        labels: ${{ steps.meta.outputs.labels }}
        cache-from: type=gha
        cache-to: type=gha,mode=max

  deploy:
    needs: build-and-push
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - name: Deploy to production
      uses: appleboy/ssh-action@v0.1.5
      with:
        host: ${{ secrets.PRODUCTION_HOST }}
        username: ${{ secrets.PRODUCTION_USER }}
        key: ${{ secrets.PRODUCTION_SSH_KEY }}
        script: |
          cd /opt/pharmaline
          docker-compose pull
          docker-compose up -d
          docker system prune -f

Monitoring & Observability
Monitoring Stack
Prometheus Configuration
yaml

# prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alerts.yml"

scrape_configs:
  - job_name: 'node-exporter'
    static_configs:
      - targets: ['node-exporter:9100']
  
  - job_name: 'backend-services'
    static_configs:
      - targets: 
        - 'auth-service:3000'
        - 'order-service:3000'
        - 'payment-service:3000'
        - 'drug-service:3000'
    
  - job_name: 'databases'
    static_configs:
      - targets:
        - 'postgres-exporter:9187'
        - 'redis-exporter:9121'
    
  - job_name: 'kafka'
    static_configs:
      - targets: ['kafka-exporter:9308']

alerting:
  alertmanagers:
    - static_configs:
        - targets: ['alertmanager:9093']

Grafana Dashboards
json

{
  "dashboard": {
    "title": "PharmaLine Platform Overview",
    "panels": [
      {
        "title": "API Response Times",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le, service))",
            "legendFormat": "{{service}}"
          }
        ]
      },
      {
        "title": "Error Rate",
        "targets": [
          {
            "expr": "rate(http_requests_total{status=~\"5..\"}[5m]) / rate(http_requests_total[5m]) * 100",
            "legendFormat": "{{service}}"
          }
        ]
      },
      {
        "title": "Database Connections",
        "targets": [
          {
            "expr": "pg_stat_database_numbackends{datname=\"pharmaline\"}",
            "legendFormat": "Active Connections"
          }
        ]
      }
    ]
  }
}

Logging Architecture
Structured Logging
javascript

// Winston logger configuration
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error' 
    }),
    new winston.transports.File({ 
      filename: 'logs/combined.log' 
    }),
    new LokiTransport({
      host: 'http://loki:3100',
      labels: { 
        app: 'pharmaline',
        service: 'order-service',
        environment: process.env.NODE_ENV
      }
    })
  ]
});

// Usage with structured logging
logger.info('Order created', {
  orderId: order.id,
  userId: order.userId,
  amount: order.totalAmount,
  items: order.items.length,
  timestamp: new Date().toISOString()
});

Distributed Tracing
javascript

// OpenTelemetry setup
const { NodeTracerProvider } = require('@opentelemetry/node');
const { SimpleSpanProcessor } = require('@opentelemetry/tracing');
const { JaegerExporter } = require('@opentelemetry/exporter-jaeger');

const provider = new NodeTracerProvider();
provider.register();

const exporter = new JaegerExporter({
  serviceName: 'order-service',
  host: 'jaeger',
  port: 6832
});

provider.addSpanProcessor(new SimpleSpanProcessor(exporter));

// Instrumentation
const tracer = provider.getTracer('order-service');

async function createOrder(orderData) {
  const span = tracer.startSpan('createOrder');
  
  try {
    span.setAttribute('order.userId', orderData.userId);
    span.setAttribute('order.items', orderData.items.length);
    
    // Business logic
    const order = await processOrder(orderData);
    
    span.setStatus({ code: SpanStatusCode.OK });
    return order;
  } catch (error) {
    span.setStatus({
      code: SpanStatusCode.ERROR,
      message: error.message
    });
    span.recordException(error);
    throw error;
  } finally {
    span.end();
  }
}

Alerting Strategy
Alert Rules
yaml

# alerts.yml
groups:
  - name: critical
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]) * 100 > 5
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "High error rate on {{ $labels.service }}"
          description: "Error rate is {{ $value }}% for service {{ $labels.service }}"
      
      - alert: ServiceDown
        expr: up == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Service {{ $labels.job }} is down"
          description: "Service {{ $labels.job }} has been down for more than 1 minute"
  
  - name: warning
    rules:
      - alert: HighLatency
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High latency on {{ $labels.service }}"
          description: "95th percentile latency is {{ $value }}s for service {{ $labels.service }}"
      
      - alert: HighMemoryUsage
        expr: (node_memory_MemTotal_bytes - node_memory_MemAvailable_bytes) / node_memory_MemTotal_bytes * 100 > 80
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High memory usage on {{ $labels.instance }}"
          description: "Memory usage is {{ $value }}% on {{ $labels.instance }}"

Notification Channels
yaml

# alertmanager.yml
route:
  group_by: ['alertname', 'severity']
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 12h
  receiver: 'slack-notifications'
  routes:
    - match:
        severity: critical
      receiver: 'pagerduty'
      continue: true
    
    - match:
        severity: warning
      receiver: 'email-notifications'

receivers:
  - name: 'slack-notifications'
    slack_configs:
      - channel: '#alerts'
        api_url: '{{ secrets.SLACK_WEBHOOK_URL }}'
        title: '{{ .GroupLabels.alertname }}'
        text: '{{ .CommonAnnotations.summary }}'
  
  - name: 'pagerduty'
    pagerduty_configs:
      - routing_key: '{{ secrets.PAGERDUTY_KEY }}'
        description: '{{ .CommonAnnotations.summary }}'
  
  - name: 'email-notifications'
    email_configs:
      - to: 'ops@pharmaline.et'
        from: 'alerts@pharmaline.et'
        smarthost: 'smtp.gmail.com:587'
        auth_username: '{{ secrets.SMTP_USER }}'
        auth_password: '{{ secrets.SMTP_PASSWORD }}'

Scalability Strategy
Horizontal Scaling
Auto-scaling Configuration
yaml

# HPA configuration for Kubernetes
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: order-service-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: order-service
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
  - type: Pods
    pods:
      metric:
        name: http_requests_per_second
      target:
        type: AverageValue
        averageValue: 100

Database Scaling
sql

-- Read replicas for scaling reads
CREATE PUBLICATION pharmaline_publication FOR ALL TABLES;

-- On replica
CREATE SUBSCRIPTION pharmaline_subscription 
CONNECTION 'host=primary dbname=pharmaline user=replicator'
PUBLICATION pharmaline_publication;

-- Connection pooling with PgBouncer
[databases]
pharmaline = host=primary port=5432 dbname=pharmaline

[pgbouncer]
pool_mode = transaction
max_client_conn = 1000
default_pool_size = 20

Performance Optimization
Query Optimization
sql

-- Index optimization
CREATE INDEX CONCURRENTLY idx_orders_composite 
ON orders(pharmacy_id, status, created_at DESC)
WHERE status IN ('pending', 'processing');

-- Materialized views for complex queries
CREATE MATERIALIZED VIEW daily_sales_summary AS
SELECT 
  DATE(created_at) as sale_date,
  supplier_id,
  COUNT(*) as order_count,
  SUM(total_amount) as total_sales
FROM orders
WHERE status = 'completed'
GROUP BY DATE(created_at), supplier_id;

-- Refresh materialized view
REFRESH MATERIALIZED VIEW CONCURRENTLY daily_sales_summary;

Caching Strategy
redis

# Redis configuration for caching
# Cache hierarchy:
# 1. Hot data: Frequently accessed drugs (TTL: 5 min)
SETEX drug:12345 300 '{"id":"12345","name":"Paracetamol","price":50}'

# 2. Warm data: User sessions (TTL: 30 min)
SETEX session:abc123 1800 '{"userId":"user1","role":"pharmacy"}'

# 3. Cold data: Historical data (TTL: 24 hours)
SETEX analytics:daily:2024-01-01 86400 '{"orders":150,"revenue":50000}'

# Cache invalidation patterns
# - Write-through: Update cache on DB write
# - TTL-based: Automatic expiration
# - Manual invalidation: On specific events

Load Testing Results
yaml

# Load test configuration (using k6)
config:
  stages:
    - duration: "5m"
      target: 1000  # Ramp up to 1000 users
    - duration: "10m"
      target: 1000  # Stay at 1000 users
    - duration: "5m"
      target: 0     # Ramp down to 0

results:
  http_req_duration:
    p95: 150ms
    p99: 250ms
  http_req_failed: 0.1%
  requests_per_second: 500
  concurrent_users: 1000

Disaster Recovery
Backup Strategy
Database Backup
bash

#!/bin/bash
# backup.sh
BACKUP_DIR="/backups/database"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/pharmaline_$DATE.sql"

# Full database backup
pg_dump -h localhost -U postgres -d pharmaline \
  --format=custom \
  --blobs \
  --verbose \
  --file="$BACKUP_FILE"

# Sync to cloud storage
aws s3 cp "$BACKUP_FILE" s3://pharmaline-backups/database/

# Retention policy (keep 30 days)
find "$BACKUP_DIR" -name "*.sql" -mtime +30 -delete

File Backup
yaml

# Velero backup configuration
apiVersion: velero.io/v1
kind: Backup
metadata:
  name: pharmaline-daily
  namespace: velero
spec:
  includedNamespaces:
  - pharmaline
  storageLocation: default
  ttl: 720h
  hooks:
    resources:
    - name: pre-backup
      labelSelector:
        matchLabels:
          app: postgres
      pre:
      - exec:
          container: postgres
          command:
          - /bin/bash
          - -c
          - "pg_dumpall -U postgres > /tmp/backup.sql"
          onError: Fail
          timeout: 5m

Recovery Procedures
Database Recovery
sql

-- Point-in-time recovery
-- 1. Restore latest backup
pg_restore -h localhost -U postgres -d pharmaline \
  --clean --if-exists \
  /backups/database/pharmaline_latest.sql

-- 2. Apply WAL logs up to specific time
pg_waldump -p /var/lib/postgresql/data/pg_wal \
  --start=0/XXXXXXXX \
  --end=0/YYYYYYYY \
  | pg_receivewal -h primary -U replicator

Service Recovery
yaml

# Kubernetes Disaster Recovery
apiVersion: batch/v1
kind: Job
metadata:
  name: disaster-recovery
spec:
  template:
    spec:
      containers:
      - name: recovery
        image: pharmaline/recovery:latest
        env:
        - name: BACKUP_FILE
          value: "s3://pharmaline-backups/latest.tar.gz"
        - name: RESTORE_DATABASE
          value: "true"
        command: ["/bin/bash", "-c"]
        args:
        - |
          # Download backup
          aws s3 cp $BACKUP_FILE /tmp/backup.tar.gz
          
          # Extract
          tar -xzf /tmp/backup.tar.gz -C /tmp
          
          # Restore database
          psql -h postgres -U postgres -d pharmaline < /tmp/database.sql
          
          # Restore files
          rsync -av /tmp/uploads/ /app/uploads/
      
      restartPolicy: Never
  backoffLimit: 3

Future Architecture
Event-Driven Microservices with Kafka
yaml

# Future state: Complete event-driven architecture
event_topics:
  - domain_events:
      - drug.batch_created
      - order.placed
      - payment.processed
      - shipment.dispatched
      - inventory.updated
  
  - integration_events:
      - efda.verification_completed
      - telebirr.payment_confirmed
      - ethiopost.tracking_updated
  
  - system_events:
      - user.logged_in
      - audit.trail_created
      - alert.triggered

event_processing:
  - stream_processing: Apache Flink
  - complex_event_processing: Apache Flink CEP
  - event_sourcing: EventStoreDB
  - cqrs: Separate read/write models

Service Mesh with Istio
yaml

# Advanced service mesh features
features:
  - traffic_management:
      - canary_deployments
      - circuit_breaking
      - fault_injection
      - traffic_shifting
  
  - security:
      - mutual_tls
      - rbac_policies
      - jwt_validation
      - rate_limiting
  
  - observability:
      - distributed_tracing
      - metrics_collection
      - access_logging
      - service_graphs
  
  - policy_enforcement:
      - quota_management
      - attribute_based_access_control
      - external_authz

Blockchain Integration Expansion
solidity

// Future smart contracts
contract DrugProvenance {
    struct DrugBatch {
        string batchNumber;
        address manufacturer;
        address[] supplyChain;
        uint256 manufactureDate;
        uint256 expiryDate;
        bool isValid;
    }
    
    mapping(string => DrugBatch) public drugBatches;
    
    function registerBatch(
        string memory batchNumber,
        uint256 manufactureDate,
        uint256 expiryDate
    ) public {
        // Register new drug batch
    }
    
    function transferOwnership(
        string memory batchNumber,
        address newOwner
    ) public {
        // Transfer batch in supply chain
    }
    
    function verifyBatch(string memory batchNumber) 
        public view returns (bool) {
        // Verify drug batch authenticity
    }
}

contract EscrowPayment {
    struct Payment {
        address buyer;
        address seller;
        uint256 amount;
        uint256 createdAt;
        PaymentStatus status;
    }
    
    enum PaymentStatus { Pending, Released, Refunded }
    
    function createEscrow(
        address seller,
        uint256 orderId
    ) public payable {
        // Create escrow payment
    }
    
    function releasePayment(uint256 orderId) public {
        // Release payment to seller
    }
    
    function refundPayment(uint256 orderId) public {
        // Refund payment to buyer
    }
}

AI/ML Platform Expansion
python

# Future ML services
class MLPlatform:
    def __init__(self):
        self.models = {
            'recommendation': RecommendationModel(),
            'price_prediction': PricePredictionModel(),
            'demand_forecasting': DemandForecastingModel(),
            'fraud_detection': FraudDetectionModel(),
            'sentiment_analysis': SentimentAnalysisModel()
        }
    
    def train_recommendation_model(self, user_data, drug_data):
        # Collaborative filtering + content-based filtering
        model = self.models['recommendation']
        model.train(user_data, drug_data)
        return model
    
    def predict_demand(self, historical_data, market_trends):
        # Time series forecasting with external factors
        model = self.models['demand_forecasting']
        predictions = model.predict(historical_data, market_trends)
        return predictions
    
    def detect_fraud(self, transaction_data):
        # Anomaly detection using isolation forest + autoencoders
        model = self.models['fraud_detection']
        fraud_score = model.predict(transaction_data)
        return fraud_score

# MLOps pipeline
mlops_pipeline = Pipeline(
    steps=[
        DataCollection(),
        DataValidation(),
        FeatureEngineering(),
        ModelTraining(),
        ModelEvaluation(),
        ModelDeployment(),
        ModelMonitoring(),
        ModelRetraining()
    ]
)

Compliance & Regulations
Regulatory Requirements
yaml

compliance_frameworks:
  - gdpr:
      requirements:
        - data_protection_officer
        - privacy_by_design
        - data_subject_rights
        - data_breach_notification
        - international_data_transfers
  
  - hipaa:
      requirements:
        - phi_protection
        - access_controls
        - audit_controls
        - transmission_security
        - contingency_planning
  
  - pci_dss:
      requirements:
        - secure_network
        - cardholder_data_protection
        - vulnerability_management
        - access_control
        - monitoring_and_testing
  
  - efda_regulations:
      requirements:
        - drug_registration
        - license_verification
        - batch_tracking
        - quality_assurance
        - recall_procedures
  
  - ethiopian_laws:
      requirements:
        - data_localization
        - local_payment_processing
        - tax_compliance
        - business_licensing
        - consumer_protection

Audit & Compliance Reports
sql

-- Compliance reporting queries
-- GDPR: Data access report
SELECT 
  u.id as user_id,
  u.email,
  u.full_name,
  COUNT(al.id) as access_count,
  MAX(al.timestamp) as last_access
FROM users u
LEFT JOIN audit_logs al ON u.id = al.user_id
WHERE al.action IN ('READ', 'EXPORT')
GROUP BY u.id, u.email, u.full_name
ORDER BY access_count DESC;

-- HIPAA: PHI access audit
SELECT 
  al.user_id,
  u.full_name,
  al.action,
  al.entity_type,
  al.timestamp,
  al.ip_address
FROM audit_logs al
JOIN users u ON al.user_id = u.id
WHERE al.entity_type IN ('patients', 'prescriptions', 'medical_records')
ORDER BY al.timestamp DESC
LIMIT 100;

-- PCI DSS: Payment data access
SELECT 
  al.user_id,
  u.full_name,
  al.action,
  al.timestamp,
  al.ip_address
FROM audit_logs al
JOIN users u ON al.user_id = u.id
WHERE al.entity_type IN ('payments', 'cards', 'transactions')
  AND al.timestamp > NOW() - INTERVAL '90 days'
ORDER BY al.timestamp DESC;

Performance Metrics
Key Performance Indicators
yaml

performance_metrics:
  api_performance:
    - response_time_p95: < 200ms
    - response_time_p99: < 500ms
    - error_rate: < 0.1%
    - throughput: > 1000 RPM
    - availability: 99.99%
  
  database_performance:
    - query_latency_p95: < 50ms
    - connection_pool_utilization: < 80%
    - cache_hit_ratio: > 95%
    - replication_lag: < 1s
    - disk_io_utilization: < 70%
  
  application_performance:
    - memory_usage: < 80%
    - cpu_utilization: < 70%
    - gc_pause_time: < 100ms
    - thread_pool_utilization: < 80%
    - heap_usage: < 70%
  
  business_metrics:
    - order_processing_time: < 5 minutes
    - payment_processing_time: < 2 minutes
    - drug_search_time: < 1 second
    - user_registration_time: < 30 seconds
    - verification_time: < 24 hours

Capacity Planning
yaml

capacity_planning:
  current_capacity:
    users: 10,000
    orders_per_day: 5,000
    drugs_in_catalog: 100,000
    transactions_per_day: 10,000
    storage_used: 500 GB
  
  growth_projections:
    - 3_months:
        users: 25,000
        orders_per_day: 15,000
        drugs_in_catalog: 250,000
        storage_needed: 1 TB
    
    - 6_months:
        users: 50,000
        orders_per_day: 30,000
        drugs_in_catalog: 500,000
        storage_needed: 2 TB
    
    - 12_months:
        users: 100,000
        orders_per_day: 60,000
        drugs_in_catalog: 1,000,000
        storage_needed: 5 TB
  
  infrastructure_scaling:
    - database_nodes: 1 → 3
    - redis_nodes: 1 → 3
    - kafka_brokers: 1 → 3
    - application_instances: 3 → 10
    - load_balancers: 1 → 2

Cost Optimization
Cloud Cost Management
yaml

cost_optimization_strategies:
  compute:
    - use_spot_instances: 50% of non-critical workloads
    - right_sizing: Monitor and adjust instance sizes
    - auto_scaling: Scale down during off-peak hours
    - serverless: Use Lambda for event processing
  
  storage:
    - tiered_storage: Hot/warm/cold data separation
    - data_lifecycle: Automate archival and deletion
    - compression: Enable compression for databases
    - deduplication: Remove duplicate files
  
  database:
    - read_replicas: For read-heavy workloads
    - connection_pooling: Reduce connection overhead
    - query_optimization: Reduce resource usage
    - indexing_strategy: Optimal index creation
  
  network:
    - cdn_usage: For static assets
    - data_transfer_optimization: Minimize cross-region traffic
    - compression: Enable gzip/brotli compression
    - caching: Reduce origin hits
  
  monitoring:
    - cost_alerts: Set budget alerts
    - resource_tagging: Track costs by department
    - usage_reports: Weekly cost reports
    - optimization_recommendations: Automated suggestions

Cost Projections
yaml

monthly_cost_breakdown:
  development_environment:
    total: $1,500/month
    breakdown:
      - compute: $800
      - database: $400
      - storage: $200
      - network: $100
  
  staging_environment:
    total: $3,000/month
    breakdown:
      - compute: $1,500
      - database: $800
      - storage: $400
      - network: $300
  
  production_environment:
    total: $10,000/month
    breakdown:
      - compute: $5,000
      - database: $3,000
      - storage: $1,000
      - network: $500
      - monitoring: $500
  
cost_reduction_targets:
  - q1: 10% reduction through auto-scaling
  - q2: 15% reduction through spot instances
  - q3: 20% reduction through reserved instances
  - q4: 25% reduction through architecture optimization

Conclusion

PharmaLine's architecture is designed to be scalable, secure, compliant, and cost-effective while meeting the unique requirements of the Ethiopian pharmaceutical market. The microservices-based approach allows for independent scaling of components, while the event-driven architecture enables real-time processing and analytics.
Key Takeaways:

    Scalability: Horizontal scaling with auto-scaling groups and read replicas

    Security: Defense-in-depth with zero-trust principles

    Compliance: Built-in support for GDPR, HIPAA, PCI-DSS, and EFDA regulations

    Reliability: 99.99% availability with multi-region deployment

    Performance: Sub-second response times for critical operations

    Cost Optimization: Tiered storage, auto-scaling, and spot instances

    Future Proof: Event-driven architecture, service mesh, and blockchain integration

Next Steps:

    Phase 1: Implement core microservices (Auth, Orders, Payments, Drugs)

    Phase 2: Add advanced features (Blockchain, AI/ML, Analytics)

    Phase 3: Expand to multi-region deployment

    Phase 4: Implement advanced monitoring and auto-remediation

    Phase 5: Expand to other East African markets

This architecture provides a solid foundation for building a world-class B2B pharmaceutical marketplace that can scale to serve millions of users while maintaining security, compliance, and performance.

Document Version: 2.0.0
Last Updated: January 2024
Author: PharmaLine Architecture Team
Contact: architecture@pharmaline.et
