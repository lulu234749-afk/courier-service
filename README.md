# SwiftTrack Courier Service Website

A comprehensive courier service tracking platform with user authentication, order management, admin dashboard, customer support chat, and dynamic pricing configuration.

## Features

### Customer Features
- User Authentication (Sign up / Login)
- Place courier orders with detailed information
- Dashboard with order statistics and monthly charts
- Order history with tracking numbers
- Cancel pending orders
- Download PDF receipts for delivered orders
- Customer support chat for order inquiries

### Admin Features
- Admin dashboard with system-wide statistics
- Manage all customer orders (approve, update status, modify amounts)
- Customer support chat system
- Configure delivery pricing (Standard, Express, Overnight)
- Set tax rates
- View all registered users
- Real-time order management

## Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui components
- **Database**: MySQL
- **State Management**: React Context API
- **Charts**: Recharts
- **PDF Generation**: Browser print functionality
- **Icons**: Lucide React

## Project Structure

\`\`\`
courier-service/
├── app/
│   ├── api/                      # API routes
│   │   ├── auth/                 # Authentication endpoints
│   │   ├── orders/               # Order management endpoints
│   │   ├── chat/                 # Chat system endpoints
│   │   ├── settings/             # Settings endpoints
│   │   └── admin/                # Admin-specific endpoints
│   ├── admin/                    # Admin pages
│   │   ├── page.tsx              # Admin dashboard
│   │   ├── orders/               # Order management
│   │   ├── support/              # Customer support chat
│   │   ├── settings/             # Pricing configuration
│   │   └── users/                # User management
│   ├── dashboard/                # Customer pages
│   │   ├── page.tsx              # Customer dashboard
│   │   ├── new-order/            # Order placement
│   │   ├── orders/               # Order history
│   │   └── support/              # Customer support
│   ├── login/                    # Login page
│   ├── signup/                   # Signup page
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page
│   └── globals.css               # Global styles
├── components/
│   ├── dashboard-sidebar.tsx     # Navigation sidebar
│   └── ui/                       # shadcn/ui components
├── lib/
│   ├── auth-context.tsx          # Authentication context
│   ├── orders-context.tsx        # Orders context
│   ├── db.ts                     # MySQL connection
│   └── utils.ts                  # Utility functions
├── scripts/
│   ├── 01-create-database.sql    # Database schema
│   └── 02-seed-data.sql          # Initial data
└── package.json                  # Dependencies
\`\`\`

## Database Schema

### Tables

1. **users** - User accounts with role-based access
2. **orders** - Courier orders with tracking
3. **chat_messages** - Customer support messages
4. **settings** - System configuration (pricing, tax)

## Default Credentials

### Admin Account
- Email: `admin@courier.com`
- Password: `admin123`

### Sample Customer Account
- Email: `customer@example.com`
- Password: `customer123`

## Environment Variables

Create a `.env.local` file in the root directory:

\`\`\`env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=courier_service
\`\`\`

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- MySQL 8+ installed and running
- VS Code (recommended)

### Step 1: Download and Extract

1. Download the ZIP file from v0
2. Extract to your desired location
3. Open the folder in VS Code

### Step 2: Install Dependencies

Open the integrated terminal in VS Code (Ctrl+` or Cmd+`) and run:

\`\`\`bash
npm install
\`\`\`

This will install all required dependencies including:
- Next.js and React
- MySQL2 driver
- Tailwind CSS
- shadcn/ui components
- Recharts for charts
- And all other dependencies

### Step 3: Setup MySQL Database

#### Option A: Using MySQL Workbench or phpMyAdmin

1. Open MySQL Workbench or phpMyAdmin
2. Create a new connection to your MySQL server
3. Open the file `scripts/01-create-database.sql`
4. Execute the entire script to create the database and tables
5. Open the file `scripts/02-seed-data.sql`
6. Execute the script to insert default admin user and settings

#### Option B: Using MySQL Command Line

\`\`\`bash
# Login to MySQL
mysql -u root -p

# Run the schema script
source /path/to/your/project/scripts/01-create-database.sql

# Run the seed script
source /path/to/your/project/scripts/02-seed-data.sql

# Exit MySQL
exit
\`\`\`

#### Option C: Using VS Code MySQL Extension

1. Install "MySQL" extension by Jun Han in VS Code
2. Connect to your MySQL server
3. Right-click on your connection and select "New Query"
4. Copy and paste the contents of `01-create-database.sql`
5. Execute the query
6. Repeat for `02-seed-data.sql`

### Step 4: Configure Environment Variables

1. Create a file named `.env.local` in the root directory
2. Add your MySQL credentials:

\`\`\`env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=courier_service
\`\`\`

Replace `your_mysql_password_here` with your actual MySQL root password.

### Step 5: Run the Development Server

In the VS Code terminal, run:

\`\`\`bash
npm run dev
\`\`\`

The application will start on `http://localhost:3000`

### Step 6: Access the Application

1. Open your browser and go to `http://localhost:3000`
2. You'll be redirected to the login page
3. Login with admin credentials or create a new customer account

## Usage Guide

### For Customers

1. **Sign Up**: Create a new account with your name, email, and password
2. **Login**: Access your dashboard
3. **Place Order**: Click "New Order" and fill in sender, recipient, and package details
4. **View Dashboard**: See your order statistics and monthly chart
5. **Manage Orders**: View order history, track status, cancel orders, download receipts
6. **Get Support**: Use the support chat to communicate with admin about orders

### For Admins

1. **Login**: Use admin credentials (`admin@courier.com` / `admin123`)
2. **View Dashboard**: See system-wide statistics
3. **Manage Orders**: 
   - View all customer orders
   - Approve pending orders
   - Update order status (pending → approved → in-transit → delivered)
   - Modify order amounts
   - Cancel orders
4. **Customer Support**: 
   - View all customer conversations
   - Respond to customer inquiries
   - Help resolve delivery issues
5. **Configure Settings**:
   - Set delivery prices (Standard, Express, Overnight)
   - Configure tax rates
6. **View Users**: See all registered customers

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/login` - User login

### Orders
- `GET /api/orders?userId={id}&role={role}` - Get orders
- `POST /api/orders` - Create new order
- `PATCH /api/orders/[id]` - Update order status/amount
- `DELETE /api/orders/[id]` - Cancel order

### Chat
- `GET /api/chat?orderId={id}` - Get messages for order
- `POST /api/chat` - Send new message
- `GET /api/chat/orders` - Get all orders with messages (admin)

### Settings
- `GET /api/settings` - Get system settings
- `POST /api/settings` - Update settings (admin)

### Admin
- `GET /api/admin/stats` - Get dashboard statistics
- `GET /api/admin/users` - Get all users

## Building for Production

\`\`\`bash
# Build the application
npm run build

# Start production server
npm start
\`\`\`

## Troubleshooting

### Database Connection Issues

If you see "ECONNREFUSED" or connection errors:
1. Verify MySQL is running: `mysql -u root -p`
2. Check your `.env.local` credentials
3. Ensure the database exists: `SHOW DATABASES;`
4. Verify user permissions

### Port Already in Use

If port 3000 is already in use:
\`\`\`bash
# Use a different port
PORT=3001 npm run dev
\`\`\`

### Module Not Found Errors

\`\`\`bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
\`\`\`

### Database Schema Issues

If tables are missing or incorrect:
\`\`\`bash
# Drop and recreate database
mysql -u root -p
DROP DATABASE courier_service;
source scripts/01-create-database.sql
source scripts/02-seed-data.sql
\`\`\`

## Future Enhancements

- Payment gateway integration (Stripe)
- Real-time WebSocket chat
- Email notifications
- SMS tracking updates
- Advanced analytics
- Multi-language support
- Mobile app
- API rate limiting
- Advanced security features

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the code comments
3. Check MySQL logs
4. Review browser console for errors

## License

This project is for educational and commercial use.
