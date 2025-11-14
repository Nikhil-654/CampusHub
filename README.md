# EventHub - College Event Management System

A comprehensive web-based event management system built with Node.js, MySQL, and modern web technologies. EventHub streamlines the entire event lifecycle from creation to completion, providing a seamless experience for students, faculty, and administrators.

## 🚀 Features

### Core Functionality
- **User Management**: Role-based access control (Student, Faculty, Admin)
- **Event Management**: Create, update, delete, and manage events
- **Registration System**: Real-time event registration with capacity management
- **Venue Management**: Manage different venues and their capacities
- **Category System**: Organize events by categories (Sports, Cultural, Academic, etc.)
- **Payment Tracking**: Track registration fees and payment status
- **Attendance Management**: Mark attendance and track participation
- **Feedback System**: Collect and display event feedback
- **Analytics Dashboard**: Comprehensive reporting and statistics

### User Roles
- **Students**: Browse events, register for events, view their registrations
- **Faculty**: Create and manage events, view registrations, manage attendance
- **Administrators**: Full system access, user management, system analytics

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MySQL** database with connection pooling
- **JWT** authentication with bcrypt password hashing
- **RESTful API** design

### Frontend
- **HTML5** with semantic markup
- **CSS3** with modern styling and responsive design
- **Vanilla JavaScript** with ES6+ features
- **Mobile-first** responsive design

### Development Tools
- **Nodemon** for development server
- **Git** for version control
- **MySQL Workbench** for database management

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher)
- **MySQL** (v8.0 or higher)
- **npm** or **yarn** package manager
- **Git** for version control

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/college-event-management.git
cd college-event-management
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Database Setup

#### Create MySQL Database
```sql
CREATE DATABASE college_events;
```

#### Import Database Schema
```bash
mysql -u your_username -p college_events < database/schema.sql
```

#### Import Sample Data (Optional)
```bash
mysql -u your_username -p college_events < database/sample_data.sql
```

### 4. Environment Configuration

Create a `.env` file in the root directory:
```env
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=college_events
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=3000
NODE_ENV=development
```

### 5. Start the Application

#### Development Mode
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

The application will be available at `http://localhost:3000`

## 👥 Demo Accounts

The system comes with pre-configured demo accounts:

### Admin Account
- **Email**: admin@college.edu
- **Password**: password123
- **Access**: Full system administration

### Faculty Account
- **Email**: prof.wilson@college.edu
- **Password**: password123
- **Access**: Event creation and management

### Student Account
- **Email**: john.doe@college.edu
- **Password**: password123
- **Access**: Event browsing and registration

## 📱 Usage Guide

### For Students
1. **Register/Login**: Create an account or login with existing credentials
2. **Browse Events**: View all available events with filtering options
3. **Register**: Click on events to view details and register
4. **Manage Registrations**: View and cancel registrations from your profile
5. **Provide Feedback**: Submit feedback for attended events

### For Faculty
1. **Login**: Access with faculty credentials
2. **Create Events**: Use the "Create Event" option to set up new events
3. **Manage Events**: Update event details, change status, manage capacity
4. **View Registrations**: See who has registered for your events
5. **Mark Attendance**: Track attendance for completed events

### For Administrators
1. **Admin Panel**: Access comprehensive administration features
2. **User Management**: View, edit, and manage all user accounts
3. **Event Oversight**: Monitor all events and registrations
4. **Analytics**: Generate reports and view system statistics
5. **System Configuration**: Manage categories, venues, and settings

## 🗄️ Database Schema

### Core Tables
- **Users**: User accounts with role-based access
- **Events**: Event information and metadata
- **Venues**: Venue details and capacity information
- **Categories**: Event categorization system
- **Registrations**: User event registrations and status
- **EventFeedback**: User feedback and ratings

### Key Relationships
- Users can register for multiple Events
- Events belong to Categories and Venues
- Events have one Organizer (User)
- Users can provide feedback for Events

## 🔌 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Events Endpoints
- `GET /api/events` - List all events (with filtering)
- `GET /api/events/:id` - Get event details
- `POST /api/events` - Create new event (Faculty/Admin)
- `PUT /api/events/:id` - Update event (Faculty/Admin)
- `DELETE /api/events/:id` - Delete event (Faculty/Admin)

### Registration Endpoints
- `POST /api/registrations` - Register for event
- `GET /api/registrations/my-registrations` - Get user registrations
- `DELETE /api/registrations/:id` - Cancel registration
- `POST /api/registrations/:eventId/feedback` - Submit feedback

### Admin Endpoints
- `GET /api/users` - List all users (Admin)
- `GET /api/users/statistics` - Get system statistics (Admin)
- `PUT /api/users/:id` - Update user (Admin)
- `DELETE /api/users/:id` - Delete user (Admin)

## 🎨 Customization

### Adding New Event Categories
1. Insert new category into `Categories` table
2. Category will automatically appear in event creation forms

### Adding New Venues
1. Insert new venue into `Venues` table
2. Venue will be available for event selection

### Styling Customization
- Modify `public/css/style.css` for visual changes
- Update color scheme by changing CSS variables
- Add new components following existing patterns

## 🚀 Deployment

### Production Deployment
1. Set `NODE_ENV=production` in environment variables
2. Use a production-grade MySQL database
3. Set up SSL certificates for HTTPS
4. Configure reverse proxy (nginx/Apache)
5. Use PM2 for process management

### Environment Variables for Production
```env
NODE_ENV=production
DB_HOST=your_production_db_host
DB_USER=your_production_db_user
DB_PASSWORD=your_secure_db_password
DB_NAME=college_events
JWT_SECRET=your_very_secure_jwt_secret
PORT=3000
```

## 🧪 Testing

### Manual Testing
1. Test all user registration flows
2. Verify event creation and management
3. Test registration and cancellation
4. Validate admin panel functionality
5. Test responsive design on different devices

### Database Testing
```sql
-- Test user creation
SELECT * FROM Users WHERE user_type = 'student';

-- Test event queries
SELECT * FROM Events WHERE status = 'published';

-- Test registration counts
SELECT event_id, COUNT(*) as registrations 
FROM Registrations 
GROUP BY event_id;
```

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Input sanitization
- **CSRF Protection**: Token-based request validation
- **Role-based Access Control**: Granular permission system

## 📊 Performance Considerations

- **Database Indexing**: Optimized queries with proper indexes
- **Connection Pooling**: MySQL connection pooling for scalability
- **Image Optimization**: Compressed and optimized images
- **CSS/JS Minification**: Minified assets for production
- **Caching**: Implement Redis for session management (future enhancement)

## 🐛 Troubleshooting

### Common Issues

#### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
**Solution**: Ensure MySQL is running and credentials are correct

#### JWT Token Error
```
Error: invalid signature
```
**Solution**: Check JWT_SECRET in environment variables

#### Port Already in Use
```
Error: listen EADDRINUSE :::3000
```
**Solution**: Change PORT in .env file or kill existing process

### Debug Mode
Enable debug logging by setting:
```env
DEBUG=app:*
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines
- Follow existing code style and patterns
- Add comments for complex logic
- Test all new features thoroughly
- Update documentation for new features

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Team

**Code X Team**
- **Nikhil Rawat** (Team Lead) - 230111267 | rawatnikhil654@gmail.com
- **Akshat Sharma** - 230114944 | Sharmaakshat8077@gmail.com
- **Gaurav Kumar** - 230114969 | kumargaurav17890@gmail.com
- **Amit Fulara** - 230111028 | gehu.amitfulara.k2@gmail.com

## 🙏 Acknowledgments

- Express.js community for the excellent framework
- MySQL documentation and community support
- Modern web development best practices
- College event management requirements and feedback

## 📞 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team via email
- Check the documentation and troubleshooting guide

---

**EventHub** - Making college event management simple and efficient! 🎉
