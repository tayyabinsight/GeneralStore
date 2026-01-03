# Deployment Guide

This guide covers deploying the POS and Inventory Management System to production.

## Prerequisites

- Node.js 18+ installed
- Supabase account
- Domain name (optional but recommended)
- SSL certificate (for production)

## Supabase Setup

### 1. Create Supabase Project

1. Go to [Supabase](https://supabase.com) and create a new project
2. Wait for the project to be ready
3. Note down your project URL and API keys

### 2. Set Up Database

1. Go to SQL Editor in Supabase dashboard
2. Copy and paste the contents of `backend/database/schema.sql`
3. Execute the SQL to create all tables
4. Optionally, run `backend/database/sample-data.sql` for test data

### 3. Configure Authentication

1. Go to Authentication > Providers
2. Enable Email provider
3. Configure email templates (optional)
4. Create user accounts for your employees:
   - Go to Authentication > Users
   - Add users matching the emails in your `users` table
   - Set secure passwords

### 4. Set Up Row Level Security

The schema includes RLS policies. Review and adjust them based on your security requirements:

```sql
-- Example: View all RLS policies
SELECT * FROM pg_policies;
```

## Backend Deployment

### Option 1: Traditional VPS (DigitalOcean, AWS EC2, etc.)

1. **Prepare the server:**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
sudo npm install -g pm2
```

2. **Deploy the application:**
```bash
# Clone repository
git clone <your-repo-url>
cd pos-inventory-system/backend

# Install dependencies
npm install --production

# Create .env file
nano .env
# Add your production environment variables

# Start with PM2
pm2 start server.js --name pos-backend
pm2 save
pm2 startup
```

3. **Configure Nginx as reverse proxy:**
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

4. **Set up SSL with Let's Encrypt:**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

### Option 2: Platform as a Service (Heroku, Railway, Render)

#### Render.com Deployment

1. Create a new Web Service
2. Connect your GitHub repository
3. Configure:
   - Build Command: `cd backend && npm install`
   - Start Command: `cd backend && npm start`
4. Add environment variables in the dashboard
5. Deploy

#### Railway.app Deployment

1. Create new project from GitHub repo
2. Add backend service
3. Configure environment variables
4. Set root directory to `backend`
5. Deploy automatically on push

## Frontend Deployment

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Deploy:**
```bash
cd frontend
vercel --prod
```

3. **Configure environment variables in Vercel dashboard:**
   - `VITE_API_URL`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

### Option 2: Netlify

1. **Build the project:**
```bash
cd frontend
npm run build
```

2. **Deploy via Netlify CLI:**
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

3. **Or use Netlify dashboard:**
   - Connect GitHub repository
   - Set build command: `cd frontend && npm run build`
   - Set publish directory: `frontend/dist`
   - Add environment variables

### Option 3: Static Hosting (Nginx)

1. **Build the project:**
```bash
cd frontend
npm run build
```

2. **Copy build files to server:**
```bash
scp -r dist/* user@server:/var/www/pos-frontend/
```

3. **Configure Nginx:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/pos-frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy (optional if same domain)
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Environment Variables

### Backend Production Variables

```env
PORT=5000
NODE_ENV=production

SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_key

JWT_SECRET=your_very_secure_random_string
JWT_EXPIRE=24h

CORS_ORIGIN=https://yourdomain.com
```

### Frontend Production Variables

```env
VITE_API_URL=https://api.yourdomain.com/api
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

## Post-Deployment Checklist

- [ ] Database schema created and migrated
- [ ] Sample users created in Supabase Auth
- [ ] Environment variables configured
- [ ] SSL certificates installed
- [ ] CORS configured correctly
- [ ] API health check passing
- [ ] Frontend can connect to API
- [ ] Authentication working
- [ ] Test all major features
- [ ] Set up monitoring and logging
- [ ] Configure database backups
- [ ] Document admin credentials securely

## Monitoring

### Backend Monitoring

Use PM2 monitoring:
```bash
pm2 monit
pm2 logs pos-backend
```

### Application Monitoring

Consider using:
- Sentry for error tracking
- LogRocket for session replay
- Google Analytics for usage tracking

## Backup Strategy

### Database Backups

Supabase provides automatic backups, but you can also:

1. **Manual backup:**
```bash
pg_dump -h db.project.supabase.co -U postgres -d postgres > backup.sql
```

2. **Automated backup script:**
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -h db.project.supabase.co -U postgres -d postgres > backup_$DATE.sql
# Upload to S3 or other storage
```

## Scaling Considerations

### Database Optimization

1. Monitor slow queries
2. Add indexes as needed
3. Use connection pooling
4. Consider read replicas for heavy read workloads

### Application Scaling

1. Use PM2 cluster mode:
```bash
pm2 start server.js -i max
```

2. Implement caching (Redis)
3. Use CDN for static assets
4. Load balancer for multiple instances

### Supabase Scaling

1. Upgrade Supabase plan as needed
2. Monitor database performance
3. Use Supabase Edge Functions for heavy operations

## Troubleshooting

### Common Issues

1. **CORS errors:**
   - Check CORS_ORIGIN environment variable
   - Ensure API URL is correct in frontend

2. **Authentication failures:**
   - Verify Supabase credentials
   - Check JWT_SECRET is set
   - Ensure users exist in both auth and users table

3. **Database connection issues:**
   - Verify Supabase URL and keys
   - Check firewall rules
   - Test connection from server

4. **Build failures:**
   - Clear node_modules and reinstall
   - Check Node.js version compatibility
   - Verify all environment variables are set

## Security Best Practices

1. Use HTTPS everywhere
2. Implement rate limiting
3. Regular security audits
4. Keep dependencies updated
5. Use strong JWT secrets
6. Enable database SSL
7. Implement proper logging
8. Regular backups
9. Monitor for suspicious activity
10. Use environment-specific configurations

## Support

For deployment issues:
1. Check application logs
2. Review Supabase logs
3. Test API endpoints individually
4. Verify environment variables
5. Check network connectivity

---

Remember to test thoroughly in a staging environment before deploying to production!
