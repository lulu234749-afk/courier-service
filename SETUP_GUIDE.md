# Comprehensive Setup Guide for JINGO EXPRESS DELIVERY Platform

This guide provides complete step-by-step instructions for setting up the production-ready JINGO EXPRESS DELIVERY courier service website with multi-language support, real-time tracking, proof of delivery, and analytics.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Detailed Setup](#detailed-setup)
4. [Feature Configuration](#feature-configuration)
5. [Testing Guide](#testing-guide)
6. [Production Deployment](#production-deployment)
7. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software

- [ ] **Node.js 18+** - [Download](https://nodejs.org/)
- [ ] **MySQL 8+** - [Download](https://dev.mysql.com/downloads/)
- [ ] **VS Code** - [Download](https://code.visualstudio.com/)
- [ ] **Git** (optional) - [Download](https://git-scm.com/)

### Required Accounts

- [ ] **Stripe Account** - [Sign up](https://stripe.com)
- [ ] **SMTP Email Account** (Gmail, SendGrid, or Mailgun)
- [ ] **Google Analytics** (optional) - [Sign up](https://analytics.google.com/)

### Verify Installation

\`\`\`bash
node --version    # Should show v18.x.x or higher
npm --version     # Should show 9.x.x or higher
mysql --version   # Should show 8.x.x or higher
\`\`\`

## Quick Start

\`\`\`bash
# 1. Extract and navigate to project
cd courier-service

# 2. Install dependencies
npm install

# 3. Setup database
mysql -u root -p < scripts/01-create-database.sql
mysql -u root -p < scripts/02-seed-data.sql
mysql -u root -p < scripts/03-add-tracking-history.sql
mysql -u root -p < scripts/04-add-payment-fields.sql
mysql -u root -p < scripts/05-add-branding-settings.sql
mysql -u root -p < scripts/06-add-signature-fields.sql

# 4. Create .env.local file (see Environment Variables section)

# 5. Start development server
npm run dev

# 6. Open http://localhost:3000
\`\`\`

## Detailed Setup

### 1. Project Setup in VS Code

1. **Download and Extract**
   - Download ZIP from v0
   - Extract to `~/Projects/courier-service`

2. **Open in VS Code**
   - Launch VS Code
   - File > Open Folder
   - Select `courier-service` folder

3. **Install Recommended Extensions**
   - ES7+ React/Redux/React-Native snippets
   - Tailwind CSS IntelliSense
   - MySQL (by Jun Han)
   - Prettier - Code formatter
   - ESLint

### 2. Install Dependencies

Open integrated terminal (`` Ctrl+` `` or `` Cmd+` ``):

\`\`\`bash
npm install
\`\`\`

This installs all required packages including:
- Next.js 15 with App Router
- React 19
- next-intl (multi-language support)
- Stripe SDK (payments)
- MySQL2 (database)
- Nodemailer (emails)
- Recharts (analytics charts)
- shadcn/ui components

### 3. Database Setup

#### Option A: MySQL Workbench (Recommended)

1. Open MySQL Workbench
2. Connect to local MySQL server
3. Execute scripts in order:
   - `scripts/01-create-database.sql` - Creates database and tables
   - `scripts/02-seed-data.sql` - Adds default admin user and settings
   - `scripts/03-add-tracking-history.sql` - Adds tracking history table
   - `scripts/04-add-payment-fields.sql` - Adds payment fields
   - `scripts/05-add-branding-settings.sql` - Adds branding settings
   - `scripts/06-add-signature-fields.sql` - Adds signature fields

#### Option B: Command Line

\`\`\`bash
mysql -u root -p
# Enter password

source scripts/01-create-database.sql
source scripts/02-seed-data.sql
source scripts/03-add-tracking-history.sql
source scripts/04-add-payment-fields.sql
source scripts/05-add-branding-settings.sql
source scripts/06-add-signature-fields.sql

# Verify
USE courier_service;
SHOW TABLES;
# Should show: users, orders, chat_messages, settings, tracking_history

exit
\`\`\`

#### Default Admin Account

After running seed script:
- **Email**: `admin@courier.com`
- **Password**: `admin123`

**⚠️ IMPORTANT**: Change this password immediately in production!

### 4. Environment Variables

Create `.env.local` in project root:

\`\`\`env
# ============================================
# DATABASE CONFIGURATION
# ============================================
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=courier_service

# ============================================
# STRIPE PAYMENT GATEWAY
# ============================================
# Get from: https://dashboard.stripe.com/test/apikeys
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_MCP_KEY=your_stripe_mcp_key

# ============================================
# EMAIL NOTIFICATIONS (SMTP)
# ============================================
# Gmail Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_gmail_app_password

# Alternative: SendGrid
# SMTP_HOST=smtp.sendgrid.net
# SMTP_PORT=587
# SMTP_USER=apikey
# SMTP_PASSWORD=your_sendgrid_api_key

# Alternative: Mailgun
# SMTP_HOST=smtp.mailgun.org
# SMTP_PORT=587
# SMTP_USER=your_mailgun_username
# SMTP_PASSWORD=your_mailgun_password

# ============================================
# APPLICATION CONFIGURATION
# ============================================
NEXT_PUBLIC_APP_URL=http://localhost:3000

# ============================================
# ANALYTICS & MONITORING (Optional)
# ============================================
# Google Analytics
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX

# Sentry Error Monitoring
NEXT_PUBLIC_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
\`\`\`

#### Getting SMTP Credentials

**Gmail Setup:**
1. Enable 2-Step Verification in Google Account
2. Go to Security > 2-Step Verification > App passwords
3. Generate app password for "Mail"
4. Use this password in `SMTP_PASSWORD`

**SendGrid Setup:**
1. Sign up at https://sendgrid.com
2. Create API key in Settings > API Keys
3. Use `apikey` as `SMTP_USER`
4. Use API key as `SMTP_PASSWORD`

### 5. Start Development Server

\`\`\`bash
npm run dev
\`\`\`

Expected output:
\`\`\`
  ▲ Next.js 15.5.4
  - Local:        http://localhost:3000
  - Environments: .env.local

 ✓ Ready in 2.3s
\`\`\`

### 6. Access Application

Open browser and navigate to:
- **Homepage**: http://localhost:3000
- **Customer Login**: http://localhost:3000/en/login
- **Admin Login**: http://localhost:3000/en/login (use admin credentials)
- **Public Tracking**: http://localhost:3000/en/track

## Feature Configuration

### Multi-Language Support (24+ Languages)

The application supports 24 languages out of the box:

**Supported Languages:**
- English (en)
- Spanish (es)
- French (fr)
- German (de)
- Chinese (zh)
- Arabic (ar)
- Portuguese (pt)
- Russian (ru)
- Japanese (ja)
- Korean (ko)
- Italian (it)
- Dutch (nl)
- Polish (pl)
- Turkish (tr)
- Vietnamese (vi)
- Thai (th)
- Indonesian (id)
- Hindi (hi)
- Bengali (bn)
- Urdu (ur)
- Persian (fa)
- Hebrew (he)
- Swahili (sw)
- Malay (ms)

**Adding New Translations:**

1. Create new translation file in `messages/` folder:
   \`\`\`json
   // messages/ja.json
   {
     "nav": {
       "home": "ホーム",
       "about": "会社概要"
     }
   }
   \`\`\`

2. Add locale to `middleware.ts`:
   \`\`\`typescript
   locales: ['en', 'es', 'fr', 'ja', ...]
   \`\`\`

3. Update `components/language-selector.tsx`:
   \`\`\`typescript
   { code: 'ja', name: '日本語', flag: '🇯🇵' }
   \`\`\`

### Admin Branding Panel

Customize your company branding:

1. Login as admin
2. Navigate to Admin > Branding
3. Configure:
   - **Company Logo**: Upload PNG/JPG (max 2MB)
   - **Primary Color**: Choose brand color
   - **Company Information**: Name, tagline, contact details
   - **Social Media Links**: Facebook, Twitter, LinkedIn, etc.

**Accessing Branding Settings:**
\`\`\`
http://localhost:3000/en/admin/branding
\`\`\`

### Proof of Delivery System

Capture signatures and generate consignment notes:

**Admin Workflow:**
1. Go to Admin > Manage Orders
2. Select an order
3. Click "Confirm Delivery"
4. Add delivery notes (optional)
5. Capture recipient signature using touch/mouse
6. Submit to mark as delivered

**Generated Documents:**
- Signature saved as PNG image
- HTML consignment note with all details
- Printable PDF format
- Includes tracking history

**Accessing PoD:**
\`\`\`
http://localhost:3000/api/orders/{order_id}/pod
\`\`\`

### Real-Time Tracking System

**Public Tracking:**
- Anyone can track shipments using tracking number
- No login required
- Shows current status and location
- Displays complete tracking history

**Admin Tracking Management:**
1. Go to Admin > Tracking Management
2. Select order
3. Update:
   - Status (Pending, In Transit, Delivered, Cancelled)
   - Current Location
   - Add tracking notes
4. Customer receives email notification automatically

### Payment Gateway (Stripe)

**Test Mode:**
Use these test cards:
- **Success**: 4242 4242 4242 4242
- **Decline**: 4000 0000 0000 0002
- **3D Secure**: 4000 0025 0000 3155

**Production Setup:**
1. Complete Stripe account verification
2. Get production API keys from dashboard
3. Update `.env.local` with live keys:
   \`\`\`env
   STRIPE_SECRET_KEY=sk_live_...
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
   \`\`\`

### Email Notifications

Automatic emails sent for:
- Order confirmation
- Payment receipt
- Status updates
- Delivery confirmation

**Email Templates:**
Located in `lib/email.ts` - customize as needed.

### Analytics & Monitoring

**Google Analytics Setup:**
1. Create GA4 property at https://analytics.google.com
2. Get Measurement ID (G-XXXXXXXXXX)
3. Add to `.env.local`:
   \`\`\`env
   NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
   \`\`\`

**Admin Analytics Dashboard:**
- Total orders and revenue
- Monthly order charts
- Revenue trends
- Order status distribution
- User statistics

**Access Analytics:**
\`\`\`
http://localhost:3000/en/admin/analytics
\`\`\`

**Sentry Error Monitoring (Optional):**
1. Sign up at https://sentry.io
2. Create new project
3. Get DSN
4. Add to `.env.local`
5. Uncomment Sentry code in `lib/sentry.ts`

### Database Backups

**Automated Backup:**
\`\`\`bash
# Run backup script
npm run backup

# Backups saved to ./backups/ folder
# Automatically compressed as .sql.gz
# Old backups (30+ days) automatically deleted
\`\`\`

**Manual Backup:**
\`\`\`bash
mysqldump -u root -p courier_service > backup.sql
\`\`\`

**Restore from Backup:**
\`\`\`bash
npm run restore backups/courier_service_backup_20250109.sql.gz
\`\`\`

## Testing Guide

### Test Customer Journey

1. **Registration**
   \`\`\`
   http://localhost:3000/en/signup
   Name: Test Customer
   Email: customer@test.com
   Password: test123
   \`\`\`

2. **Place Order**
   - Click "New Order"
   - Fill sender/recipient details
   - Select delivery type
   - Proceed to payment

3. **Payment**
   - Use test card: 4242 4242 4242 4242
   - Expiry: 12/25
   - CVC: 123
   - Complete payment

4. **Track Order**
   - Copy tracking number
   - Go to homepage
   - Enter tracking number
   - View status

5. **Customer Support**
   - Go to Support
   - Select order
   - Send message to admin

### Test Admin Functions

1. **Login as Admin**
   \`\`\`
   Email: admin@courier.com
   Password: admin123
   \`\`\`

2. **Manage Orders**
   - View all customer orders
   - Update order status
   - Modify order amount
   - Cancel orders

3. **Tracking Management**
   - Update order location
   - Change status
   - Add tracking notes
   - Customer receives email

4. **Confirm Delivery**
   - Select delivered order
   - Capture signature
   - Generate PoD
   - Download consignment note

5. **Branding**
   - Upload company logo
   - Change primary color
   - Update company info
   - Add social media links

6. **Analytics**
   - View dashboard metrics
   - Check monthly charts
   - Review revenue trends
   - Monitor order distribution

### Test Multi-Language

1. Click language selector in navbar
2. Select different language
3. Verify translations load
4. Test navigation in new language

### Test Email Notifications

1. Create new order
2. Check email for confirmation
3. Update order status as admin
4. Check email for status update
5. Mark as delivered
6. Check email for delivery confirmation

## Production Deployment

### Pre-Deployment Checklist

- [ ] Change default admin password
- [ ] Use production Stripe keys
- [ ] Configure production database
- [ ] Set up production email service
- [ ] Add production domain to `.env`
- [ ] Enable SSL certificate
- [ ] Configure Google Analytics
- [ ] Set up error monitoring (Sentry)
- [ ] Test all features in staging
- [ ] Set up database backups
- [ ] Configure CORS if needed

### Deploy to Vercel

1. **Push to GitHub**
   \`\`\`bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/courier-service.git
   git push -u origin main
   \`\`\`

2. **Connect to Vercel**
   - Go to https://vercel.com
   - Click "Import Project"
   - Select GitHub repository
   - Configure project

3. **Add Environment Variables**
   - Go to Project Settings > Environment Variables
   - Add all variables from `.env.local`
   - Use production values

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Access your live site

### Deploy to VPS (Ubuntu)

\`\`\`bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MySQL
sudo apt-get install mysql-server

# Clone repository
git clone https://github.com/yourusername/courier-service.git
cd courier-service

# Install dependencies
npm install

# Setup database
mysql -u root -p < scripts/01-create-database.sql
# ... run all scripts

# Create .env.local with production values

# Build application
npm run build

# Install PM2 for process management
sudo npm install -g pm2

# Start application
pm2 start npm --name "courier-service" -- start

# Setup Nginx reverse proxy
sudo apt-get install nginx
# Configure Nginx (see Nginx configuration below)

# Setup SSL with Let's Encrypt
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
\`\`\`

**Nginx Configuration:**
\`\`\`nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
\`\`\`

### Database Backup Strategy

**Automated Daily Backups:**

1. Create cron job:
   \`\`\`bash
   crontab -e
   \`\`\`

2. Add daily backup at 2 AM:
   \`\`\`
   0 2 * * * cd /path/to/courier-service && npm run backup
   \`\`\`

3. Upload to cloud storage (optional):
   \`\`\`bash
   # Install AWS CLI
   sudo apt-get install awscli

   # Configure AWS
   aws configure

   # Add to backup script
   aws s3 cp backups/ s3://your-bucket/backups/ --recursive
   \`\`\`

## Troubleshooting

### Common Issues

#### Database Connection Failed

**Error**: `ECONNREFUSED` or `ER_ACCESS_DENIED_ERROR`

**Solutions**:
1. Verify MySQL is running:
   \`\`\`bash
   # Windows
   net start MySQL80
   
   # Mac
   brew services start mysql
   
   # Linux
   sudo systemctl start mysql
   \`\`\`

2. Check credentials in `.env.local`
3. Test connection:
   \`\`\`bash
   mysql -u root -p
   \`\`\`

#### Port 3000 Already in Use

**Error**: `EADDRINUSE: address already in use :::3000`

**Solutions**:
\`\`\`bash
# Find and kill process
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm run dev
\`\`\`

#### Module Not Found Errors

**Error**: `Cannot find module 'xyz'`

**Solution**:
\`\`\`bash
# Clear and reinstall
rm -rf node_modules package-lock.json .next
npm install
\`\`\`

#### Stripe Payment Fails

**Error**: Payment not processing

**Solutions**:
1. Verify Stripe keys in `.env.local`
2. Check keys start with `pk_test_` and `sk_test_`
3. Use test card: 4242 4242 4242 4242
4. Check browser console for errors
5. Verify Stripe webhook configuration

#### Email Not Sending

**Error**: Emails not received

**Solutions**:
1. Verify SMTP credentials
2. For Gmail, use App Password (not regular password)
3. Check spam folder
4. Test SMTP connection:
   \`\`\`bash
   telnet smtp.gmail.com 587
   \`\`\`
5. Review server logs for errors

#### Translations Not Loading

**Error**: Text showing as keys (e.g., "nav.home")

**Solutions**:
1. Verify translation file exists in `messages/` folder
2. Check locale code matches in middleware
3. Restart dev server
4. Clear browser cache

#### Signature Capture Not Working

**Error**: Canvas not responding

**Solutions**:
1. Check browser console for errors
2. Verify touch events enabled
3. Test on different device/browser
4. Ensure canvas element renders correctly

#### Database Backup Fails

**Error**: Backup script errors

**Solutions**:
1. Verify MySQL credentials
2. Check write permissions on `backups/` folder
3. Ensure mysqldump is in PATH
4. Run script with sudo if needed

### Performance Optimization

**Slow Page Load:**
1. Enable Next.js caching
2. Optimize images
3. Use CDN for static assets
4. Enable gzip compression
5. Implement lazy loading

**Database Slow:**
1. Add indexes to frequently queried columns
2. Optimize SQL queries
3. Use connection pooling
4. Consider read replicas for scaling

**High Memory Usage:**
1. Limit concurrent connections
2. Implement pagination
3. Use streaming for large datasets
4. Monitor with PM2 or similar

### Debugging Tips

**Enable Debug Logs:**
\`\`\`bash
DEBUG=* npm run dev
\`\`\`

**Check Application Logs:**
\`\`\`bash
# PM2 logs
pm2 logs courier-service

# Vercel logs
vercel logs
\`\`\`

**Database Query Logging:**
Add to `lib/db.ts`:
\`\`\`typescript
console.log('[DB Query]', sql, params)
\`\`\`

**Browser DevTools:**
- Network tab: Check API calls
- Console tab: Check JavaScript errors
- Application tab: Check localStorage/cookies

## API Documentation

See `API_DOCUMENTATION.md` for complete API reference including:
- Authentication endpoints
- Order management
- Tracking system
- Payment processing
- Admin operations
- Chat system

## Security Best Practices

1. **Change Default Credentials**
   - Update admin password immediately
   - Use strong passwords (12+ characters)

2. **Environment Variables**
   - Never commit `.env.local` to Git
   - Use different keys for dev/production
   - Rotate API keys regularly

3. **Database Security**
   - Use strong MySQL password
   - Limit database user permissions
   - Enable SSL for database connections
   - Regular backups

4. **Application Security**
   - Keep dependencies updated
   - Enable CORS properly
   - Implement rate limiting
   - Use HTTPS in production
   - Sanitize user inputs

5. **Monitoring**
   - Set up error tracking (Sentry)
   - Monitor server resources
   - Track failed login attempts
   - Review access logs regularly

## Additional Resources

- **Next.js**: https://nextjs.org/docs
- **next-intl**: https://next-intl-docs.vercel.app/
- **MySQL**: https://dev.mysql.com/doc/
- **Stripe**: https://stripe.com/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **shadcn/ui**: https://ui.shadcn.com/
- **Nodemailer**: https://nodemailer.com/
- **Recharts**: https://recharts.org/

## Support

For issues or questions:
1. Check this guide's troubleshooting section
2. Review API documentation
3. Check browser console and server logs
4. Verify environment variables
5. Test database connection
6. Review error messages carefully

## License

This project is proprietary software. All rights reserved.

---

**Version**: 2.0.0  
**Last Updated**: January 2025  
**Maintained by**: JINGO EXPRESS DELIVERY Development Team
