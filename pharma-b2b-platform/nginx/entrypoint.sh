#!/bin/sh
# PharmaLine Nginx Entrypoint Script

set -e

echo "🚀 Starting PharmaLine Nginx Configuration"

# Generate SSL certificates if they don't exist
if [ ! -f /etc/nginx/ssl/pharmaline.et/fullchain.pem ]; then
    echo "🔐 Generating placeholder SSL certificates..."
    
    # Create directory structure
    mkdir -p /etc/nginx/ssl/pharmaline.et \
             /etc/nginx/ssl/api.pharmaline.et \
             /etc/nginx/ssl/admin.pharmaline.et \
             /etc/nginx/ssl/static.pharmaline.et \
             /etc/nginx/ssl/monitor.pharmaline.et \
             /etc/nginx/ssl/maintenance.pharmaline.et
    
    # Generate self-signed certificates for each domain
    for domain in pharmaline.et api.pharmaline.et admin.pharmaline.et static.pharmaline.et monitor.pharmaline.et maintenance.pharmaline.et; do
        openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
            -keyout /etc/nginx/ssl/${domain}/privkey.pem \
            -out /etc/nginx/ssl/${domain}/fullchain.pem \
            -subj "/C=ET/ST=Addis Ababa/L=Addis Ababa/O=PharmaLine/CN=${domain}" \
            -addext "subjectAltName = DNS:${domain}, DNS:www.${domain}"
        
        # Create chain file (same as cert for self-signed)
        cp /etc/nginx/ssl/${domain}/fullchain.pem /etc/nginx/ssl/${domain}/chain.pem
        
        echo "✅ Generated certificate for ${domain}"
    done
    
    echo "⚠️  WARNING: Using self-signed certificates for development."
    echo "   Replace with real certificates from Let's Encrypt or your CA for production."
fi

# Generate .htpasswd files if they don't exist
if [ ! -f /etc/nginx/.htpasswd ]; then
    echo "🔐 Creating basic authentication files..."
    
    # Create admin user (change password in production!)
    echo 'admin:$apr1$r8C5dLvC$N.QhJ3cT8UvD7gKjLpBZR.' > /etc/nginx/.htpasswd
    
    # Create monitoring user
    echo 'monitor:$apr1$9K8mLv9C$p7VjH5tR2wX3yB6nC8vD0.' > /etc/nginx/.htpasswd-monitoring
    
    echo "✅ Created authentication files"
    echo "⚠️  WARNING: Using default credentials. Change in production!"
fi

# Generate blocked IPs list if it doesn't exist
if [ ! -f /etc/nginx/blocked_ips.conf ]; then
    echo "🛡️  Creating empty blocked IPs list..."
    echo "# Add blocked IPs here, one per line" > /etc/nginx/blocked_ips.conf
    echo "# Example: 1.2.3.4 1;" >> /etc/nginx/blocked_ips.conf
fi

# Test nginx configuration
echo "🔧 Testing nginx configuration..."
nginx -t

# Create log files with proper permissions
touch /var/log/nginx/access.log \
      /var/log/nginx/error.log \
      /var/log/nginx/access.json.log \
      /var/log/nginx/blocked.log

chown nginx:nginx /var/log/nginx/*.log

echo "✅ Nginx configuration validated successfully"
echo "🌐 Starting Nginx server..."

# Start nginx
exec "$@"