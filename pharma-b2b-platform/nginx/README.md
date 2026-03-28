# SSL Certificates Configuration

This directory contains SSL certificates for PharmaLine domains.

## Certificate Structure

ssl/
├── pharmaline.et/
│ ├── privkey.pem # Private key
│ ├── fullchain.pem # Full certificate chain
│ └── chain.pem # Intermediate certificates
├── api.pharmaline.et/
│ ├── privkey.pem
│ ├── fullchain.pem
│ └── chain.pem
├── admin.pharmaline.et/
│ ├── privkey.pem
│ ├── fullchain.pem
│ └── chain.pem
├── static.pharmaline.et/
│ ├── privkey.pem
│ ├── fullchain.pem
│ └── chain.pem
├── monitor.pharmaline.et/
│ ├── privkey.pem
│ ├── fullchain.pem
│ └── chain.pem
└── maintenance.pharmaline.et/
├── privkey.pem
├── fullchain.pem
└── chain.pem
text


## Obtaining Certificates

### Option 1: Let's Encrypt (Recommended)
```bash
# Install certbot
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificates
sudo certbot --nginx -d pharmaline.et -d www.pharmaline.et
sudo certbot --nginx -d api.pharmaline.et
sudo certbot --nginx -d admin.pharmaline.et
sudo certbot --nginx -d static.pharmaline.et
sudo certbot --nginx -d monitor.pharmaline.et

# Auto-renewal
sudo certbot renew --dry-run

Option 2: Commercial CA

    Generate CSR:

bash

openssl req -new -newkey rsa:2048 -nodes -keyout privkey.pem -out csr.pem

    Submit CSR to your CA

    Install provided certificates

Option 3: Self-Signed (Development Only)
bash

# Generate self-signed certificate
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout privkey.pem \
    -out fullchain.pem \
    -subj "/C=ET/ST=Addis Ababa/L=Addis Ababa/O=PharmaLine/CN=pharmaline.et" \
    -addext "subjectAltName = DNS:pharmaline.et, DNS:www.pharmaline.et"

Certificate Renewal
Automated Renewal with cron
bash

# Add to crontab
0 12 * * * /usr/bin/certbot renew --quiet

Manual Renewal
bash

sudo certbot renew
sudo systemctl reload nginx

Security Best Practices

    Key Security

        Keep private keys secure (600 permissions)

        Store keys separately from certificates

        Use strong passphrases for keys

        Rotate keys annually

    Certificate Management

        Use 2048-bit RSA or ECDSA keys

        Set appropriate expiration (90 days for Let's Encrypt)

        Monitor certificate expiration

        Implement OCSP stapling

    TLS Configuration

        Use TLS 1.2 or higher

        Disable weak ciphers

        Enable HSTS

        Implement perfect forward secrecy

Troubleshooting
Test SSL Configuration
bash

# Check certificate validity
openssl x509 -in fullchain.pem -text -noout

# Test TLS connection
openssl s_client -connect pharmaline.et:443 -servername pharmaline.et

# Test with SSL Labs
# Visit: https://www.ssllabs.com/ssltest/

Common Issues

    Certificate Chain Issues

        Ensure fullchain.pem includes all intermediate certificates

        Order: Server certificate → Intermediate(s) → Root

    Mixed Content Warnings

        Ensure all resources are loaded via HTTPS

        Update hardcoded HTTP URLs

    HSTS Issues

        Clear browser cache if experiencing HSTS issues

        Use Chrome's chrome://net-internals/#hsts to manage HSTS

Monitoring
Certificate Expiry Monitoring
bash

# Check expiration date
openssl x509 -enddate -noout -in fullchain.pem

# Set up monitoring alerts
# Use tools like Nagios, Zabbix, or custom scripts

OCSP Stapling Verification
bash

openssl s_client -connect pharmaline.et:443 -status -servername pharmaline.et

Emergency Procedures
Certificate Expired

    Immediately renew certificates

    If auto-renewal fails, use manual method

    Deploy new certificates

    Reload nginx

Private Key Compromised

    Revoke compromised certificate

    Generate new key pair

    Request new certificate

    Deploy new key and certificate

    Update all servers

OCSP Responder Issues

    Check OCSP responder status

    Temporarily disable OCSP stapling if needed

    Contact CA for support

    Re-enable once resolved

References

    Let's Encrypt Documentation

    Mozilla SSL Configuration Generator

    SSL Labs Test

    OWASP TLS Cheat Sheet

text


This comprehensive Nginx configuration provides:

## Key Features:

1. **Performance Optimizations**:
   - HTTP/2 and HTTP/3 support
   - Gzip and Brotli compression
   - Connection pooling and keepalive
   - Caching strategies
   - Load balancing

2. **Security Features**:
   - TLS 1.2/1.3 with modern ciphers
   - HSTS with preload
   - CSP headers
   - Rate limiting and connection limiting
   - IP whitelisting for admin areas
   - Bot protection
   - File type restrictions

3. **High Availability**:
   - Multiple upstream servers
   - Health checks
   - Failover configuration
   - Maintenance mode support

4. **Monitoring & Logging**:
   - JSON access logs
   - Error logging
   - Blocked request logging
   - Health check endpoints
   - Metrics endpoints

5. **Domain Management**:
   - Multiple subdomains (api, admin, static, monitor)
   - SSL certificate management
   - Redirects and rewrites

6. **Error Handling**:
   - Custom error pages
   - Graceful degradation
   - Maintenance mode
   - API error responses

7. **Development Features**:
   - Self-signed certificate generation
   - Development mode optimizations
   - Easy configuration updates

## Usage:

The configuration is production-ready and includes:
- **Development**: Self-signed certs, relaxed limits
- **Staging**: Stricter security, limited access
- **Production**: Full security, monitoring, high availability