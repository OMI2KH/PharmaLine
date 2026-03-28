# SSL/TLS Certificates Configuration

## Overview

This directory contains SSL/TLS certificates for the PharmaLine platform. SSL certificates are essential for securing communications between clients and the server, ensuring data privacy and integrity.

## File Structure

nginx/ssl/
├── README.md # This file
├── certificate.crt # Server certificate (primary)
├── private.key # Private key (keep secret!)
├── ca_bundle.crt # Intermediate CA bundle (if applicable)
├── dhparam.pem # Diffie-Hellman parameters (optional)
├── generate-self-signed.sh # Script to generate self-signed certs
├── generate-letsencrypt.sh # Script to generate Let's Encrypt certs
├── renew-certs.sh # Script to renew certificates
└── verify-certs.sh # Script to verify certificate chain
text


## Certificate Types

### 1. Self-Signed Certificates (Development)
For local development and testing environments.

### 2. Let's Encrypt Certificates (Staging/Production)
Free, automated, and open certificate authority.

### 3. Commercial SSL Certificates (Production)
For enterprise production environments (DigiCert, GlobalSign, etc.).

## Certificate Generation

### Method 1: Self-Signed (Development)

```bash
# Run the generation script
cd nginx/ssl
chmod +x generate-self-signed.sh
./generate-self-signed.sh

# Or generate manually
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout private.key \
  -out certificate.crt \
  -subj "/C=ET/ST=Addis Ababa/L=Addis Ababa/O=PharmaLine Technologies/CN=pharmaline.local"

Method 2: Let's Encrypt (Production)
bash

# Run the Let's Encrypt script
cd nginx/ssl
chmod +x generate-letsencrypt.sh
./generate-letsencrypt.sh

# Required parameters:
# - DOMAIN: Your domain name (e.g., pharmaline.et)
# - EMAIL: Administrative email address
# - STAGING: Set to true for testing

Method 3: Commercial Certificates

    Generate CSR (Certificate Signing Request):

bash

openssl req -new -newkey rsa:2048 -nodes \
  -keyout private.key \
  -out csr.pem \
  -subj "/C=ET/ST=Addis Ababa/L=Addis Ababa/O=PharmaLine Technologies/CN=pharmaline.et"

    Submit CSR to Certificate Authority

    Receive certificates and place in this directory

File Descriptions
certificate.crt

    Purpose: Public certificate

    Format: PEM encoded X.509 certificate

    Permissions: Readable by nginx user

    Contains: Server public key and identity information

private.key

    Purpose: Private key (KEEP SECRET!)

    Format: PEM encoded RSA private key

    Permissions: Readable only by nginx user (chmod 400)

    Security: Never share or commit to version control

ca_bundle.crt

    Purpose: Intermediate CA certificates

    Format: PEM encoded certificate chain

    Required when: Using certificates from commercial CAs

    Contains: Chain of trust from server to root CA

dhparam.pem

    Purpose: Diffie-Hellman parameters for perfect forward secrecy

    Generation: openssl dhparam -out dhparam.pem 2048

    Note: Generate once and reuse (takes several minutes)

Security Best Practices
1. Key Protection
bash

# Set proper permissions
chmod 400 private.key
chmod 644 certificate.crt

# Verify ownership
chown nginx:nginx private.key certificate.crt

# Check key permissions
ls -la private.key
# Should show: -r--------

2. Certificate Verification
bash

# Verify certificate
openssl x509 -in certificate.crt -text -noout

# Verify private key
openssl rsa -in private.key -check

# Verify certificate matches private key
openssl x509 -noout -modulus -in certificate.crt | openssl md5
openssl rsa -noout -modulus -in private.key | openssl md5
# Both MD5 hashes should match

3. Chain Verification
bash

# Verify certificate chain
openssl verify -CAfile ca_bundle.crt certificate.crt

# Check SSL Labs rating (online)
# Visit: https://www.ssllabs.com/ssltest/

Configuration Examples
Nginx Configuration
nginx

server {
    listen 443 ssl http2;
    server_name pharmaline.et www.pharmaline.et;
    
    # Certificate files
    ssl_certificate /etc/nginx/ssl/certificate.crt;
    ssl_certificate_key /etc/nginx/ssl/private.key;
    
    # Intermediate chain (if using commercial CA)
    ssl_trusted_certificate /etc/nginx/ssl/ca_bundle.crt;
    
    # Diffie-Hellman parameters
    ssl_dhparam /etc/nginx/ssl/dhparam.pem;
    
    # SSL protocols (disable old, insecure versions)
    ssl_protocols TLSv1.2 TLSv1.3;
    
    # Cipher suites
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;
    
    # SSL session settings
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    ssl_session_tickets off;
    
    # OCSP stapling
    ssl_stapling on;
    ssl_stapling_verify on;
    
    # HSTS header
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    
    # Rest of configuration...
}

Docker Compose Configuration
yaml

services:
  nginx:
    volumes:
      - ./nginx/ssl:/etc/nginx/ssl:ro
    environment:
      - SSL_CERTIFICATE=/etc/nginx/ssl/certificate.crt
      - SSL_CERTIFICATE_KEY=/etc/nginx/ssl/private.key

Certificate Renewal
Let's Encrypt Auto-Renewal
bash

# Run renewal script (set as cron job)
./renew-certs.sh

# Cron job example (runs daily at 2 AM)
0 2 * * * /opt/pharmaline/nginx/ssl/renew-certs.sh >> /var/log/cert-renewal.log 2>&1

Manual Renewal Process

    Generate new CSR if needed

    Submit to CA for renewal

    Download new certificates

    Replace old files

    Reload nginx: nginx -s reload

    Test configuration: nginx -t

Monitoring & Alerts
Certificate Expiry Monitoring
bash

# Check certificate expiration
openssl x509 -in certificate.crt -dates -noout

# Check days until expiration
openssl x509 -in certificate.crt -checkend 86400 -noout
# Returns 0 if expires in less than 24 hours

Monitoring Script
bash

#!/bin/bash
# monitor-certs.sh
CERT_FILE="certificate.crt"
DAYS_WARNING=30

expiry_date=$(openssl x509 -in "$CERT_FILE" -enddate -noout | cut -d= -f2)
expiry_seconds=$(date -d "$expiry_date" +%s)
current_seconds=$(date +%s)
seconds_left=$((expiry_seconds - current_seconds))
days_left=$((seconds_left / 86400))

if [ $days_left -le $DAYS_WARNING ]; then
    echo "WARNING: Certificate expires in $days_left days"
    # Send alert email
    echo "Certificate for PharmaLine expires in $days_left days" | mail -s "SSL Certificate Expiry Alert" admin@pharmaline.et
fi

Troubleshooting
Common Issues
1. Certificate Chain Issues

Symptoms: Browser shows "Invalid certificate chain"
Solution:
bash

# Ensure ca_bundle.crt contains all intermediate certificates
cat intermediate1.crt intermediate2.crt > ca_bundle.crt

2. Private Key Mismatch

Symptoms: Nginx fails to start with "key values mismatch"
Solution:
bash

# Verify key matches certificate
openssl x509 -noout -modulus -in certificate.crt | openssl md5
openssl rsa -noout -modulus -in private.key | openssl md5

3. Permission Issues

Symptoms: Nginx can't read private key
Solution:
bash

# Fix permissions
chown nginx:nginx private.key
chmod 400 private.key

4. Expired Certificate

Symptoms: Browser shows "Certificate has expired"
Solution: Renew certificate immediately
Testing Tools
Command Line Testing
bash

# Test SSL connection
openssl s_client -connect pharmaline.et:443 -servername pharmaline.et

# Check TLS version support
nmap --script ssl-enum-ciphers -p 443 pharmaline.et

# Test from different locations
curl -I https://pharmaline.et

Online Testing Tools

    SSL Labs - Comprehensive SSL test

    SSL Checker - Quick certificate check

    Mozilla SSL Config Generator - Configuration generator

    Cipher Suite Search - Cipher suite information

Production Checklist
Before Deployment

    Certificate is from trusted CA

    Private key is secured (chmod 400)

    Certificate chain is complete

    Certificate covers all domains (SAN if needed)

    OCSP stapling is configured

    HSTS header is set

    Cipher suites are modern and secure

    TLS 1.0 and 1.1 are disabled

    Certificate expiry monitoring is setup

    Renewal process is documented

Regular Maintenance

    Monitor certificate expiry (30-day warning)

    Renew certificates before expiration

    Update cipher suites as needed

    Test SSL configuration quarterly

    Review security headers annually

    Backup certificates and keys

    Document any changes

Security Compliance
PCI DSS Requirements

    Requirement 4.1: Use strong cryptography and security protocols

    Requirement 6.5: Protect against common vulnerabilities

    Solution: TLS 1.2+, strong ciphers, regular updates

HIPAA Requirements

    § 164.312(e)(1): Implement encryption for ePHI in transit

    Solution: Valid SSL certificates, TLS encryption

GDPR Requirements

    Article 32: Security of processing

    Solution: Encrypt personal data in transit

Emergency Procedures
Certificate Compromise

If private key is compromised:

    Immediate Actions:

        Revoke compromised certificate with CA

        Generate new key pair

        Issue new certificate

        Replace on all servers

        Update load balancers/CDN

    Investigation:

        Determine scope of compromise

        Check for unauthorized access

        Review logs for suspicious activity

        Update incident response documentation

Certificate Expiry

If certificate expires:

    Emergency Renewal:

        Generate new CSR

        Submit to CA (expedited if available)

        Install new certificate

        Reload services

    Mitigation:

        Use backup certificate if available

        Redirect to HTTP temporarily (not recommended)

        Communicate with users about the issue

Appendix
Certificate Formats
PEM (Privacy Enhanced Mail)
text

-----BEGIN CERTIFICATE-----
BASE64 ENCODED DATA
-----END CERTIFICATE-----

    Extension: .pem, .crt, .cer

    Human readable ASCII format

    Commonly used by Apache, nginx

DER (Distinguished Encoding Rules)

    Extension: .der, .cer

    Binary format

    Commonly used by Windows, Java

PKCS#12

    Extension: .p12, .pfx

    Password protected

    Contains both certificate and private key

    Commonly used for Windows/IIS

Certificate Types
Domain Validation (DV)

    Validates domain ownership only

    Issued quickly (minutes)

    Suitable for basic websites

Organization Validation (OV)

    Validates organization identity

    Includes company information

    Takes 1-3 days to issue

    Suitable for business websites

Extended Validation (EV)

    Highest level of validation

    Green address bar in browsers

    Takes 5-10 days to issue

    Suitable for financial institutions

Subject Alternative Names (SAN)

For certificates covering multiple domains:
text

Subject: CN = pharmaline.et
X509v3 Subject Alternative Name: 
    DNS:pharmaline.et, 
    DNS:www.pharmaline.et,
    DNS:api.pharmaline.et,
    DNS:admin.pharmaline.et

Support

For SSL certificate issues:

    Primary Contact: DevOps Team devops@pharmaline.et

    Secondary Contact: Security Team security@pharmaline.et

    Emergency: On-call Engineer (+251 11 123 4567)

References

    Mozilla SSL Configuration Generator

    Let's Encrypt Documentation

    SSL Labs Best Practices

    Nginx SSL Termination

    OpenSSL Documentation

⚠️ SECURITY WARNING ⚠️

The private key file (private.key) is extremely sensitive. It should:

    Never be committed to version control

    Have permissions set to 400 (read-only for owner)

    Be accessible only by the nginx process

    Be backed up securely

    Be rotated regularly

Last Updated: $(date +%Y-%m-%d)
Next Certificate Expiry: Check with openssl x509 -in certificate.crt -dates -noout
text


## Additional Script Files:

**pharma-b2b-platform/nginx/ssl/generate-self-signed.sh:**
```bash
#!/bin/bash

# PharmaLine Self-Signed Certificate Generator
# Usage: ./generate-self-signed.sh [domain]

set -e

# Default domain
DOMAIN=${1:-"pharmaline.local"}

# Configuration
DAYS=365
KEY_SIZE=2048
COUNTRY="ET"
STATE="Addis Ababa"
LOCALITY="Addis Ababa"
ORGANIZATION="PharmaLine Technologies PLC"
COMMON_NAME="$DOMAIN"
EMAIL="admin@pharmaline.et"

echo "🔐 Generating self-signed SSL certificate for: $DOMAIN"
echo "📅 Valid for: $DAYS days"
echo "🔑 Key size: $KEY_SIZE bits"

# Generate private key
echo "Generating private key..."
openssl genrsa -out private.key $KEY_SIZE

# Generate certificate signing request
echo "Generating certificate signing request..."
openssl req -new -key private.key -out csr.pem \
  -subj "/C=$COUNTRY/ST=$STATE/L=$LOCALITY/O=$ORGANIZATION/CN=$COMMON_NAME/emailAddress=$EMAIL"

# Generate self-signed certificate
echo "Generating self-signed certificate..."
openssl x509 -req -days $DAYS -in csr.pem -signkey private.key -out certificate.crt

# Generate Diffie-Hellman parameters (optional, takes time)
echo "Generating Diffie-Hellman parameters (this may take several minutes)..."
openssl dhparam -out dhparam.pem 2048

# Set proper permissions
echo "Setting file permissions..."
chmod 400 private.key
chmod 644 certificate.crt dhparam.pem

# Clean up CSR
rm -f csr.pem

# Verify certificate
echo "Verifying certificate..."
openssl x509 -in certificate.crt -text -noout | grep -E "Subject:|Issuer:|Not Before:|Not After :"

# Create simple chain file (self-signed cert is its own CA)
cp certificate.crt ca_bundle.crt

echo ""
echo "✅ Certificate generation complete!"
echo ""
echo "📋 Generated files:"
echo "   - private.key        (Private key - KEEP SECRET!)"
echo "   - certificate.crt    (Public certificate)"
echo "   - ca_bundle.crt      (CA bundle)"
echo "   - dhparam.pem        (Diffie-Hellman parameters)"
echo ""
echo "⚠️  IMPORTANT:"
echo "   - Self-signed certificates are for DEVELOPMENT ONLY"
echo "   - Browsers will show security warnings"
echo "   - Not suitable for production"
echo ""
echo "🔧 To use with nginx, update your configuration:"
echo "   ssl_certificate /etc/nginx/ssl/certificate.crt;"
echo "   ssl_certificate_key /etc/nginx/ssl/private.key;"
echo ""

pharma-b2b-platform/nginx/ssl/generate-letsencrypt.sh:
bash

#!/bin/bash

# PharmaLine Let's Encrypt Certificate Generator
# Usage: ./generate-letsencrypt.sh [domain] [email]

set -e

# Configuration
DOMAIN=${1:-"pharmaline.et"}
EMAIL=${2:-"admin@pharmaline.et"}
STAGING=${3:-"false"}  # Set to "true" for testing

echo "🔐 Generating Let's Encrypt SSL certificate for: $DOMAIN"
echo "📧 Contact email: $EMAIL"
echo "🚀 Staging mode: $STAGING"

# Install certbot if not present
if ! command -v certbot &> /dev/null; then
    echo "Installing certbot..."
    apt-get update
    apt-get install -y certbot python3-certbot-nginx
fi

# Determine certbot arguments
CERTBOT_ARGS=""
if [ "$STAGING" = "true" ]; then
    CERTBOT_ARGS="--test-cert"
    echo "Using Let's Encrypt staging environment (for testing)"
fi

# Create nginx configuration for ACME challenge
echo "Creating temporary nginx configuration..."
cat > /tmp/acme-nginx.conf <<EOF
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;
    
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    location / {
        return 301 https://\$host\$request_uri;
    }
}
EOF

# Create webroot directory
mkdir -p /var/www/certbot

# Run certbot
echo "Requesting certificate from Let's Encrypt..."
certbot certonly --webroot \
    --webroot-path /var/www/certbot \
    --email "$EMAIL" \
    --agree-tos \
    --no-eff-email \
    --domain "$DOMAIN" \
    --domain "www.$DOMAIN" \
    --domain "api.$DOMAIN" \
    --domain "admin.$DOMAIN" \
    $CERTBOT_ARGS

# Copy certificates to ssl directory
echo "Copying certificates to ssl directory..."
CERT_PATH="/etc/letsencrypt/live/$DOMAIN"
cp "$CERT_PATH/fullchain.pem" ./certificate.crt
cp "$CERT_PATH/privkey.pem" ./private.key
cp "$CERT_PATH/chain.pem" ./ca_bundle.crt

# Generate Diffie-Hellman parameters
echo "Generating Diffie-Hellman parameters..."
openssl dhparam -out dhparam.pem 2048

# Set permissions
chmod 400 private.key
chmod 644 certificate.crt ca_bundle.crt dhparam.pem

# Verify
echo "Verifying certificate chain..."
openssl verify -CAfile ca_bundle.crt certificate.crt

# Create renewal script
cat > renew-certs.sh <<EOF
#!/bin/bash
# PharmaLine Certificate Renewal Script

echo "\$(date): Renewing SSL certificates..."

# Renew certificates
certbot renew --quiet --post-hook "systemctl reload nginx"

# Copy renewed certificates
cp /etc/letsencrypt/live/$DOMAIN/fullchain.pem ./certificate.crt
cp /etc/letsencrypt/live/$DOMAIN/privkey.pem ./private.key
cp /etc/letsencrypt/live/$DOMAIN/chain.pem ./ca_bundle.crt

# Set permissions
chmod 400 private.key
chmod 644 certificate.crt ca_bundle.crt

echo "\$(date): Certificates renewed successfully"
EOF

chmod +x renew-certs.sh

echo ""
echo "✅ Let's Encrypt certificate generation complete!"
echo ""
echo "📋 Generated files:"
echo "   - private.key        (Private key)"
echo "   - certificate.crt    (Public certificate)"
echo "   - ca_bundle.crt      (Intermediate CA bundle)"
echo "   - dhparam.pem        (Diffie-Hellman parameters)"
echo "   - renew-certs.sh     (Renewal script)"
echo ""
echo "📅 Certificate expires in 90 days"
echo "🔄 Auto-renewal setup:"
echo "   Add to crontab: 0 2 * * * $(pwd)/renew-certs.sh"
echo ""
echo "🔧 Production nginx configuration:"
echo "   ssl_certificate /etc/nginx/ssl/certificate.crt;"
echo "   ssl_certificate_key /etc/nginx/ssl/private.key;"
echo "   ssl_trusted_certificate /etc/nginx/ssl/ca_bundle.crt;"
echo ""

pharma-b2b-platform/nginx/ssl/verify-certs.sh:
bash

#!/bin/bash

# PharmaLine Certificate Verification Script
# Usage: ./verify-certs.sh

set -e

echo "🔍 Verifying SSL certificates..."
echo "================================"

# Check if files exist
echo "1. Checking file existence..."
[ -f "private.key" ] && echo "✅ private.key exists" || echo "❌ private.key missing"
[ -f "certificate.crt" ] && echo "✅ certificate.crt exists" || echo "❌ certificate.crt missing"
[ -f "ca_bundle.crt" ] && echo "✅ ca_bundle.crt exists" || echo "❌ ca_bundle.crt missing"

echo ""
echo "2. Checking file permissions..."
KEY_PERMS=$(stat -c "%a" private.key 2>/dev/null || echo "missing")
CERT_PERMS=$(stat -c "%a" certificate.crt 2>/dev/null || echo "missing")

[ "$KEY_PERMS" = "400" ] && echo "✅ private.key permissions: 400 (correct)" || echo "⚠️  private.key permissions: $KEY_PERMS (should be 400)"
[ "$CERT_PERMS" = "644" ] && echo "✅ certificate.crt permissions: 644 (correct)" || echo "⚠️  certificate.crt permissions: $CERT_PERMS (should be 644)"

echo ""
echo "3. Verifying certificate details..."
if [ -f "certificate.crt" ]; then
    echo "Certificate Information:"
    openssl x509 -in certificate.crt -text -noout | grep -E "Subject:|Issuer:|Not Before:|Not After :|DNS:"
    
    # Check expiration
    EXPIRY_DATE=$(openssl x509 -in certificate.crt -enddate -noout | cut -d= -f2)
    EXPIRY_SECONDS=$(date -d "$EXPIRY_DATE" +%s)
    CURRENT_SECONDS=$(date +%s)
    SECONDS_LEFT=$((EXPIRY_SECONDS - CURRENT_SECONDS))
    DAYS_LEFT=$((SECONDS_LEFT / 86400))
    
    if [ $DAYS_LEFT -le 30 ]; then
        echo "❌ WARNING: Certificate expires in $DAYS_LEFT days (needs renewal!)"
    elif [ $DAYS_LEFT -le 60 ]; then
        echo "⚠️  Notice: Certificate expires in $DAYS_LEFT days"
    else
        echo "✅ Certificate valid for $DAYS_LEFT more days"
    fi
fi

echo ""
echo "4. Verifying private key..."
if [ -f "private.key" ]; then
    openssl rsa -in private.key -check -noout && echo "✅ Private key is valid" || echo "❌ Private key is invalid"
fi

echo ""
echo "5. Verifying certificate chain..."
if [ -f "certificate.crt" ] && [ -f "ca_bundle.crt" ]; then
    openssl verify -CAfile ca_bundle.crt certificate.crt && echo "✅ Certificate chain is valid" || echo "❌ Certificate chain is invalid"
fi

echo ""
echo "6. Verifying key/certificate match..."
if [ -f "certificate.crt" ] && [ -f "private.key" ]; then
    CERT_MODULUS=$(openssl x509 -noout -modulus -in certificate.crt | openssl md5)
    KEY_MODULUS=$(openssl rsa -noout -modulus -in private.key | openssl md5)
    
    if [ "$CERT_MODULUS" = "$KEY_MODULUS" ]; then
        echo "✅ Certificate and private key match"
    else
        echo "❌ ERROR: Certificate and private key DO NOT MATCH!"
    fi
fi

echo ""
echo "7. Testing SSL/TLS configuration..."
if command -v curl &> /dev/null; then
    if [ -f "certificate.crt" ]; then
        SUBJECT=$(openssl x509 -in certificate.crt -subject -noout | sed 's/subject=//')
        echo "Certificate Subject: $SUBJECT"
        
        # Test local connection if nginx is running
        if curl -s -o /dev/null -w "%{http_code}" https://localhost:443 --insecure 2>/dev/null | grep -q "200\|301\|302"; then
            echo "✅ Local SSL connection successful"
        else
            echo "⚠️  Could not establish local SSL connection (nginx may not be running)"
        fi
    fi
fi

echo ""
echo "================================"
echo "Verification complete!"

# Summary
echo ""
echo "📋 SUMMARY:"
[ -f "private.key" ] && [ "$KEY_PERMS" = "400" ] && echo "✅ Private key: OK" || echo "❌ Private key: Issues found"
[ -f "certificate.crt" ] && [ "$DAYS_LEFT" -gt 30 ] 2>/dev/null && echo "✅ Certificate: OK" || echo "❌ Certificate: Issues found"
[ -f "ca_bundle.crt" ] && echo "✅ CA bundle: OK" || echo "⚠️  CA bundle: Missing (may be OK for self-signed)"

if [ -f "certificate.crt" ] && [ -f "private.key" ] && [ "$CERT_MODULUS" = "$KEY_MODULUS" ] 2>/dev/null; then
    echo "✅ Key match: OK"
else
    echo "❌ Key match: ISSUE - Certificate and key don't match!"
fi

echo ""
echo "🔧 Recommendations:"
[ "$KEY_PERMS" != "400" ] && echo "   - Fix private key permissions: chmod 400 private.key"
[ "$DAYS_LEFT" -le 30 ] 2>/dev/null && echo "   - Renew certificate immediately"
[ ! -f "ca_bundle.crt" ] && echo "   - Add CA bundle for commercial certificates"

pharma-b2b-platform/nginx/ssl/renew-certs.sh:
bash

#!/bin/bash

# PharmaLine Certificate Renewal Script
# Run daily via cron job to auto-renew Let's Encrypt certificates

set -e

echo "========================================"
echo "🔄 PharmaLine SSL Certificate Renewal"
echo "Date: $(date)"
echo "========================================"

# Configuration
DOMAIN="pharmaline.et"
EMAIL="admin@pharmaline.et"
LOG_FILE="/var/log/pharmaline/cert-renewal.log"
SSL_DIR="$(dirname "$0")"

# Create log directory
mkdir -p "$(dirname "$LOG_FILE")"

# Log function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "Starting certificate renewal process..."

# Check if certbot is installed
if ! command -v certbot &> /dev/null; then
    log "ERROR: certbot not installed. Installing..."
    apt-get update
    apt-get install -y certbot python3-certbot-nginx
fi

# Check certificate expiration
if [ -f "$SSL_DIR/certificate.crt" ]; then
    EXPIRY_DATE=$(openssl x509 -in "$SSL_DIR/certificate.crt" -enddate -noout | cut -d= -f2)
    EXPIRY_SECONDS=$(date -d "$EXPIRY_DATE" +%s)
    CURRENT_SECONDS=$(date +%s)
    SECONDS_LEFT=$((EXPIRY_SECONDS - CURRENT_SECONDS))
    DAYS_LEFT=$((SECONDS_LEFT / 86400))
    
    log "Current certificate expires in $DAYS_LEFT days ($EXPIRY_DATE)"
    
    # Only renew if less than 30 days left
    if [ $DAYS_LEFT -gt 30 ]; then
        log "Certificate still valid for $DAYS_LEFT days. Skipping renewal."
        echo "========================================"
        exit 0
    fi
else
    log "WARNING: No existing certificate found. Will attempt to obtain new one."
fi

# Attempt renewal
log "Attempting certificate renewal..."
if certbot renew --quiet --post-hook "systemctl reload nginx"; then
    log "✅ Certificate renewed successfully!"
    
    # Copy renewed certificates
    CERT_PATH="/etc/letsencrypt/live/$DOMAIN"
    
    if [ -d "$CERT_PATH" ]; then
        cp "$CERT_PATH/fullchain.pem" "$SSL_DIR/certificate.crt"
        cp "$CERT_PATH/privkey.pem" "$SSL_DIR/private.key"
        cp "$CERT_PATH/chain.pem" "$SSL_DIR/ca_bundle.crt"
        
        # Set permissions
        chmod 400 "$SSL_DIR/private.key"
        chmod 644 "$SSL_DIR/certificate.crt" "$SSL_DIR/ca_bundle.crt"
        
        log "Certificates copied to $SSL_DIR"
        
        # Verify new certificates
        log "Verifying new certificates..."
        "$SSL_DIR/verify-certs.sh" >> "$LOG_FILE"
        
        # Test nginx configuration
        if nginx -t; then
            log "✅ Nginx configuration test passed"
            
            # Reload nginx
            if systemctl reload nginx; then
                log "✅ Nginx reloaded successfully"
            else
                log "❌ Failed to reload nginx"
            fi
        else
            log "❌ Nginx configuration test failed"
        fi
    else
        log "❌ ERROR: Could not find certificate files at $CERT_PATH"
    fi
else
    log "❌ ERROR: Certificate renewal failed"
    
    # Send alert email
    if command -v mail &> /dev/null; then
        echo "Certificate renewal for $DOMAIN failed on $(date)" | \
            mail -s "ALERT: SSL Certificate Renewal Failed" "$EMAIL"
    fi
fi

# Log disk usage of certificates
log "Certificate directory size:"
du -sh "$SSL_DIR" | tee -a "$LOG_FILE"

echo "========================================"
log "Renewal process completed"
echo "========================================"

# Send success notification (optional)
if [ $? -eq 0 ] && [ -f "$SSL_DIR/certificate.crt" ]; then
    NEW_EXPIRY=$(openssl x509 -in "$SSL_DIR/certificate.crt" -enddate -noout | cut -d= -f2)
    log "✅ SUCCESS: New certificate valid until $NEW_EXPIRY"
    
    # Optional: Send success email
    # echo "Certificate for $DOMAIN renewed successfully. Valid until $NEW_EXPIRY" | \
    #     mail -s "SSL Certificate Renewed Successfully" "$EMAIL"
fi

exit 0

This comprehensive SSL/TLS configuration includes:
Key Features:

    Complete Documentation: Step-by-step guides for all certificate types

    Automation Scripts: Self-signed, Let's Encrypt, and verification scripts

    Security Best Practices: Proper permissions, verification, and monitoring

    Production Ready: Includes all needed files and configurations

    Compliance Information: PCI DSS, HIPAA, GDPR requirements

    Troubleshooting Guide: Common issues and solutions

    Monitoring Setup: Expiry alerts and renewal automation

    Emergency Procedures: Handling compromised certificates

Usage:
bash

# Generate self-signed certificates (development)
./generate-self-signed.sh pharmaline.local

# Generate Let's Encrypt certificates (production)
./generate-letsencrypt.sh pharmaline.et admin@pharmaline.et

# Verify certificates
./verify-certs.sh

# Set up auto-renewal (cron job)
0 2 * * * /path/to/nginx/ssl/renew-certs.sh