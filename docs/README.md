# NIN Verification System - Setup Guide

## Overview
This is a comprehensive National Identification Number (NIN) Verification System for the National Civil Registration Authority (NCRA) in Sierra Leone. The system allows secure verification of NINs by authorized organizations like banks and telecom companies.

## Project Structure

```
nin-verification-system/
├── frontend/
│   ├── index.html                 # Home page
│   ├── login.html                # Login page
│   ├── register.html              # Registration page
│   ├── dashboard.html             # User dashboard
│   ├── admin.html                 # Admin panel
│   ├── css/
│   │   └── style.css             # Styling
│   └── js/
│       ├── auth.js               # Authentication logic
│       ├── dashboard.js          # Dashboard functionality
│       └── admin.js              # Admin functionality
├── backend/
│   ├── server.js                 # Express server
│   ├── package.json              # Dependencies
│   ├── .env.example              # Environment variables template
│   ├── db/
│   │   ├── connection.js         # Database connection
│   │   └── schema.sql            # Database schema
│   ├── middleware/
│   │   └── auth.js               # Authentication middleware
│   └── routes/
│       ├── auth.js               # Authentication routes
│       ├── nin.js                # NIN verification routes
│       └── admin.js              # Admin routes
└── docs/
    └── README.md                 # This file
```

## Technology Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Responsive styling
- **Bootstrap 5** - UI framework for mobile responsiveness
- **JavaScript** - Dynamic functionality

### Backend
- **Node.js & Express** - Web server and framework
- **MySQL/PostgreSQL** - Database
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing

## Features

### User Features
1. **User Registration & Login**
   - Register as Bank Officer or Telecom Officer
   - Secure JWT-based authentication
   - Password hashing with bcryptjs

2. **NIN Verification**
   - Search NIN by number
   - Verify NIN with personal details (name, DOB)
   - View verification history

3. **Dashboard**
   - Personal verification logs
   - Search history
   - User profile management

### Admin Features
1. **User Management**
   - Create, update, delete users
   - Manage user roles and permissions
   - View user activity

2. **System Statistics**
   - Total users count
   - Total NIN records
   - Verification statistics
   - Success rate tracking

3. **NIN Record Management**
   - View all NIN records
   - Add new NIN records
   - Monitor verification requests

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MySQL or PostgreSQL
- npm or yarn
- Git

### Backend Setup

1. **Clone the repository**
```bash
cd backend
npm install
```

2. **Configure environment variables**
```bash
Copy .env.example to .env
Edit .env with your database credentials
```

3. **Setup Database**
```bash
# MySQL
mysql -u root -p < db/schema.sql

# Or use your database management tool to run schema.sql
```

4. **Start the server**
```bash
npm start          # Production mode
npm run dev        # Development mode with nodemon
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. **Install a local server** (optional but recommended)
```bash
# Using Python
python -m http.server 8000

# Using Node.js http-server
npm install -g http-server
http-server
```

2. **Open in browser**
```
http://localhost:8000/frontend/
```

## API Documentation

### Authentication Endpoints

#### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepassword",
  "firstName": "John",
  "lastName": "Doe",
  "organization": "First Bank",
  "roleId": 2
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "role": "BANK_OFFICER"
  }
}
```

### NIN Verification Endpoints

#### Search NIN
```
GET /api/nin/search/:nin
Headers: Authorization: Bearer <token>

Response:
{
  "data": {
    "nin": "123456789",
    "first_name": "John",
    "last_name": "Doe",
    "date_of_birth": "1990-01-15",
    "verified": true
  }
}
```

#### Verify NIN
```
POST /api/nin/verify
Headers: Authorization: Bearer <token>
Content-Type: application/json

{
  "nin": "123456789",
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": "1990-01-15"
}

Response:
{
  "verified": true,
  "data": {...}
}
```

#### Get Verification Logs
```
GET /api/nin/logs
Headers: Authorization: Bearer <token>

Response:
{
  "data": [
    {
      "id": 1,
      "nin": "123456789",
      "verification_type": "VERIFICATION",
      "status": "SUCCESS",
      "timestamp": "2025-12-03T10:30:00Z"
    }
  ]
}
```

### Admin Endpoints

#### Get All Users
```
GET /api/admin/users
Headers: Authorization: Bearer <token>
(Requires SUPER_ADMIN role)
```

#### Get Statistics
```
GET /api/admin/statistics
Headers: Authorization: Bearer <token>
(Requires NCRA_ADMIN or SUPER_ADMIN role)
```

## User Roles & Permissions

| Role | Permissions |
|------|------------|
| **SUPER_ADMIN** | Full system access, user management, all operations |
| **NCRA_ADMIN** | Manage NIN records, view logs, statistics |
| **BANK_OFFICER** | Search and verify NINs, view personal logs |
| **TELECOM_OFFICER** | Search and verify NINs, view personal logs |

## Security Features

1. **Password Security**
   - Bcryptjs hashing with 10 salt rounds
   - Minimum 8 characters recommended

2. **API Security**
   - JWT token-based authentication
   - CORS enabled for secure cross-origin requests
   - Helmet.js for HTTP security headers
   - SSL/TLS encryption ready

3. **Database Security**
   - Parameterized queries to prevent SQL injection
   - User input validation
   - Secure connection pooling

4. **Access Control**
   - Role-based access control (RBAC)
   - Permission-based authorization
   - User activity logging

## Database Schema

### Users Table
- id (PK)
- username (UNIQUE)
- email (UNIQUE)
- password_hash
- first_name
- last_name
- organization
- role_id (FK)
- is_active
- last_login
- created_at
- updated_at

### NIN Records Table
- id (PK)
- nin (UNIQUE)
- first_name
- middle_name
- last_name
- date_of_birth
- gender
- phone_number
- email
- address
- photo_path
- registration_date
- verified
- created_at
- updated_at

### Verification Logs Table
- id (PK)
- user_id (FK)
- nin
- verification_type
- status
- ip_address
- user_agent
- timestamp

## Testing

### Sample Login Credentials
After running the schema, you can create test users:

```sql
-- Run the schema.sql first, then add test user:
INSERT INTO users (username, email, password_hash, first_name, last_name, organization, role_id) 
VALUES ('testuser', 'test@example.com', '$2a$10$...', 'Test', 'User', 'Bank A', 2);
```

## Deployment

### Production Checklist
- [ ] Set up HTTPS/SSL certificates
- [ ] Configure environment variables for production
- [ ] Set up database backups
- [ ] Enable firewall rules
- [ ] Configure CORS for frontend domain
- [ ] Set up monitoring and logging
- [ ] Enable rate limiting
- [ ] Set JWT expiration appropriately

### Cloud Deployment Options
1. **AWS**
   - EC2 for backend
   - RDS for database
   - S3 for static files

2. **Azure**
   - App Service for backend
   - Database for MySQL
   - Blob Storage for files

3. **Heroku** (for development/testing)
   - Easy deployment from Git
   - Free tier available

## Troubleshooting

### Database Connection Issues
```
Error: ECONNREFUSED
Solution: Ensure MySQL is running and credentials are correct in .env
```

### CORS Errors
```
Error: Access to XMLHttpRequest blocked by CORS policy
Solution: Check CORS configuration in server.js
```

### Authentication Errors
```
Error: Invalid or expired token
Solution: Login again to get a new token
```

## Future Enhancements

1. **Biometric Integration**
   - Fingerprint verification
   - Face recognition
   - Photo comparison

2. **Mobile App**
   - Native iOS/Android app
   - Offline verification capability

3. **Advanced Features**
   - Bulk NIN uploads
   - API access for third parties
   - Advanced analytics dashboard
   - SMS/Email notifications

4. **Performance**
   - Redis caching
   - Database optimization
   - Load balancing

## Support & Maintenance

For issues or questions:
1. Check troubleshooting section
2. Review API documentation
3. Check error logs in console/server

## License

This project is developed for the National Civil Registration Authority (NCRA) of Sierra Leone.

## Contact

For inquiries, contact the NCRA IT Department.

---

**Last Updated:** December 3, 2025
**Version:** 1.0.0
