# PharmaLine Nginx Dockerfile
# Production-Ready Nginx with Security Optimizations

# Use official Nginx Alpine image
FROM nginx:1.24-alpine

# Install required tools and modules
RUN apk add --no-cache \
    curl \
    openssl \
    certbot \
    certbot-nginx \
    brotli \
    geoip \
    geoip-dev \
    libmaxminddb-dev \
    && rm -rf /var/cache/apk/*

# Create necessary directories
RUN mkdir -p \
    /etc/nginx/ssl \
    /var/cache/nginx \
    /var/www/static \
    /var/www/error \
    /var/www/maintenance \
    /var/log/nginx

# Copy configuration files
COPY nginx.conf /etc/nginx/nginx.conf
COPY mime.types /etc/nginx/mime.types
COPY security-headers.conf /etc/nginx/conf.d/security-headers.conf
COPY rate-limiting.conf /etc/nginx/conf.d/rate-limiting.conf

# Copy SSL placeholder certificates
COPY ssl/placeholder.crt /etc/nginx/ssl/placeholder.crt
COPY ssl/placeholder.key /etc/nginx/ssl/placeholder.key

# Copy error pages
COPY error_pages/ /var/www/error/
COPY maintenance_page/ /var/www/maintenance/

# Copy entrypoint script
COPY entrypoint.sh /entrypoint.sh

# Set permissions
RUN chmod +x /entrypoint.sh \
    && chown -R nginx:nginx /var/cache/nginx \
    && chown -R nginx:nginx /var/log/nginx \
    && chown -R nginx:nginx /var/www

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost/health || exit 1

# Expose ports
EXPOSE 80 443

# Switch to non-root user
USER nginx

# Set working directory
WORKDIR /etc/nginx

# Entrypoint
ENTRYPOINT ["/entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]