# EventHub Setup Guide

This guide will walk you through setting up the EventHub College Event Management System from scratch.

## 📋 Prerequisites Checklist

Before starting, ensure you have:

- [ ] **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- [ ] **MySQL** (v8.0 or higher) - [Download here](https://dev.mysql.com/downloads/)
- [ ] **Git** - [Download here](https://git-scm.com/downloads)
- [ ] **Text Editor** (VS Code recommended) - [Download here](https://code.visualstudio.com/)
- [ ] **MySQL Workbench** (optional but recommended) - [Download here](https://dev.mysql.com/downloads/workbench/)

## 🚀 Step-by-Step Setup

### Step 1: Verify Prerequisites

Open your terminal/command prompt and verify installations:

```bash
# Check Node.js version
node --version

# Check npm version
npm --version

# Check MySQL version
mysql --version

# Check Git version
git --version
```

All commands should return version numbers. If any fail, install the missing software.

### Step 2: Clone the Repository

```bash
# Navigate to your desired directory
cd /path/to/your/projects

# Clone the repository
git clone https://github.com/your-username/college-event-management.git

# Navigate to project directory
cd college-event-management
```

### Step 3: Install Dependencies

```bash
# Install all required packages
npm install
```

This will install all dependencies listed in `package.json`.

### Step 4: Database Setup

#### 4.1 Start MySQL Service

**Windows:**
```bash
# Start MySQL service
net start mysql
```

**macOS (with Homebrew):**
```bash
brew services start mysql
```

**Linux:**
```bash
sudo systemctl start mysql
```

#### 4.2 Create Database and User

Open MySQL command line or MySQL Workbench:

```sql
-- Login as root user
mysql -u root -p

-- Create database
CREATE DATABASE college_events;

-- Create user (optional - you can use root)
CREATE USER 'eventhub_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON college_events.* TO 'eventhub_user'@'localhost';
FLUSH PRIVILEGES;

-- Exit MySQL
EXIT;
```

#### 4.3 Import Database Schema

```bash
# Import schema
mysql -u your_username -p college_events < database/schema.sql
```

#### 4.4 Import Sample Data (Optional)

```bash
# Import sample data for testing
mysql -u your_username -p college_events < database/sample_data.sql
```

### Step 5: Environment Configuration

Create a `.env` file in the project root:

```bash
# Create .env file
touch .env
```

Add the following content to `.env`:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=college_events

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Server Configuration
PORT=3000
NODE_ENV=development
```

**Important:** Replace the placeholder values with your actual MySQL credentials.

### Step 6: Test Database Connection

```bash
# Test the application
npm start
```

If everything is set up correctly, you should see:
```
Server running on http://localhost:3000
Connected to MySQL database
```

### Step 7: Access the Application

Open your web browser and navigate to:
```
http://localhost:3000
```

You should see the EventHub homepage.

## 🔐 Demo Account Access

Use these accounts to test the system:

### Admin Account
- **Email:** admin@college.edu
- **Password:** password123
- **Features:** Full system access, user management, analytics

### Faculty Account
- **Email:** prof.wilson@college.edu
- **Password:** password123
- **Features:** Create events, manage registrations, view analytics

### Student Account
- **Email:** john.doe@college.edu
- **Password:** password123
- **Features:** Browse events, register, view profile

## 🛠️ Development Setup

### For Active Development

```bash
# Install nodemon for auto-restart
npm install -g nodemon

# Start development server
npm run dev
```

This will start the server with auto-restart on file changes.

### Project Structure

```
college-event-management/
├── database/
│   ├── connection.js      # Database connection
│   ├── schema.sql         # Database schema
│   └── sample_data.sql    # Sample data
├── middleware/
│   └── auth.js           # Authentication middleware
├── public/
│   ├── css/
│   │   └── style.css     # Main stylesheet
│   └── js/
│       ├── main.js       # Core JavaScript
│       ├── dashboard.js  # Dashboard functionality
│       ├── events.js     # Events page functionality
│       ├── admin.js      # Admin panel functionality
│       ├── profile.js    # Profile page functionality
│       └── create-event.js # Event creation functionality
├── routes/
│   ├── auth.js           # Authentication routes
│   ├── events.js         # Event management routes
│   ├── users.js          # User management routes
│   └── registrations.js  # Registration routes
├── views/
│   ├── index.html        # Homepage
│   ├── login.html        # Login page
│   ├── register.html     # Registration page
│   ├── dashboard.html    # User dashboard
│   ├── events.html       # Events listing
│   ├── admin.html        # Admin panel
│   ├── create-event.html # Event creation
│   └── profile.html      # User profile
├── server.js             # Main server file
├── package.json          # Dependencies and scripts
└── README.md             # Project documentation
```

## 🔧 Configuration Options

### Database Configuration

You can modify database settings in `database/connection.js`:

```javascript
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'college_events',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};
```

### Server Configuration

Modify server settings in `server.js`:

```javascript
const PORT = process.env.PORT || 3000;
```

### Security Configuration

Update JWT settings in `.env`:

```env
JWT_SECRET=your_very_secure_secret_key_at_least_32_characters_long
```

## 🐛 Troubleshooting

### Common Issues and Solutions

#### 1. Database Connection Failed
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Solutions:**
- Ensure MySQL service is running
- Check database credentials in `.env`
- Verify database exists
- Check firewall settings

#### 2. Port Already in Use
```
Error: listen EADDRINUSE :::3000
```

**Solutions:**
- Change PORT in `.env` file
- Kill existing process: `npx kill-port 3000`
- Use different port: `PORT=3001 npm start`

#### 3. Module Not Found
```
Error: Cannot find module 'express'
```

**Solutions:**
- Run `npm install` to install dependencies
- Delete `node_modules` and `package-lock.json`, then run `npm install`
- Check Node.js version compatibility

#### 4. JWT Token Errors
```
Error: invalid signature
```

**Solutions:**
- Check JWT_SECRET in `.env` file
- Ensure secret is at least 32 characters
- Restart the server after changing JWT_SECRET

#### 5. Permission Denied (MySQL)
```
Error: Access denied for user 'root'@'localhost'
```

**Solutions:**
- Check MySQL username and password
- Grant proper privileges to user
- Use MySQL root account with correct password

### Debug Mode

Enable debug logging:

```bash
# Set debug environment variable
DEBUG=app:* npm start
```

### Database Debugging

Connect to MySQL and check tables:

```sql
-- Connect to database
mysql -u your_username -p college_events

-- Check tables
SHOW TABLES;

-- Check users
SELECT * FROM Users LIMIT 5;

-- Check events
SELECT * FROM Events LIMIT 5;

-- Check registrations
SELECT * FROM Registrations LIMIT 5;
```

## 📊 Verification Checklist

After setup, verify these components:

- [ ] ✅ Server starts without errors
- [ ] ✅ Database connection successful
- [ ] ✅ Homepage loads correctly
- [ ] ✅ Login page accessible
- [ ] ✅ Registration page works
- [ ] ✅ Demo accounts can login
- [ ] ✅ Events page displays events
- [ ] ✅ Dashboard loads for logged-in users
- [ ] ✅ Admin panel accessible for admin users
- [ ] ✅ Responsive design works on mobile

## 🚀 Next Steps

Once setup is complete:

1. **Explore the System**: Use demo accounts to explore all features
2. **Create Test Data**: Add your own events and test registrations
3. **Customize**: Modify colors, logos, and content as needed
4. **Deploy**: Follow deployment guide for production setup
5. **Monitor**: Set up logging and monitoring for production use

## 📞 Getting Help

If you encounter issues:

1. Check this troubleshooting guide
2. Review the main README.md file
3. Check GitHub issues for similar problems
4. Contact the development team

---

**Congratulations!** 🎉 Your EventHub system is now ready to use!
