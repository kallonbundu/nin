# Quick Start Guide

## 1. Database Setup (MySQL)

### Step 1: Create Database
```bash
mysql -u root -p < backend/db/schema.sql
```

Or manually:
1. Open MySQL Workbench or phpMyAdmin
2. Create new database: `nin_verification_db`
3. Run the SQL script from `backend/db/schema.sql`

### Step 2: Insert Sample Data (Optional)
```sql
INSERT INTO nin_records (nin, first_name, last_name, date_of_birth, gender, phone_number, email) VALUES
('123456789', 'John', 'Doe', '1990-01-15', 'M', '+232-76-123456', 'john@example.com'),
('987654321', 'Mary', 'Smith', '1992-05-22', 'F', '+232-76-654321', 'mary@example.com');
```

---

## 2. Backend Setup

### Step 1: Navigate to Backend
```bash
cd backend
npm install
```

### Step 2: Configure Environment
Copy `.env.example` to `.env` and update:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=nin_verification_db
PORT=5000
JWT_SECRET=your_secret_key
```

### Step 3: Start Backend Server
```bash
npm start          # Production
npm run dev        # Development with auto-reload
```

Backend runs on: `http://localhost:5000`

---

## 3. Frontend Setup

### Option A: Using Python HTTP Server
```bash
cd frontend
python -m http.server 8000
```

### Option B: Using Node HTTP Server
```bash
npm install -g http-server
cd frontend
http-server
```

### Option C: Using VS Code Live Server
1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

Open in browser: `http://localhost:8000/`

---

## 4. First Time Usage

### Access Points:
- **Home Page:** `http://localhost:8000/index.html`
- **Login:** `http://localhost:8000/login.html`
- **Register:** `http://localhost:8000/register.html`
- **User Dashboard:** `http://localhost:8000/dashboard.html`
- **Admin Panel:** `http://localhost:8000/admin.html`

### Create First Admin User

In MySQL:
```sql
INSERT INTO users (username, email, password_hash, first_name, last_name, role_id, is_active) VALUES 
('admin', 'admin@ncra.sl', '$2a$10$...', 'System', 'Admin', 4, TRUE);
```

Then login with the credentials.

---

## 5. Test the System

### Register as Bank Officer
1. Go to `/register.html`
2. Fill form:
   - Username: `bank_officer`
   - Email: `officer@bank.com`
   - First Name: `John`
   - Last Name: `Officer`
   - Organization: `First Bank`
   - User Type: **Bank Officer**
   - Password: `SecurePass123!`
3. Click Register

### Login
1. Go to `/login.html`
2. Email: `officer@bank.com`
3. Password: `SecurePass123!`
4. Click Login → Dashboard

### Verify a NIN
1. On Dashboard → "Verify NIN" tab
2. Fill:
   - NIN: `123456789`
   - First Name: `John`
   - Last Name: `Doe`
   - Date of Birth: `1990-01-15`
3. Click Verify → Shows result

### Search a NIN
1. Dashboard → "Search NIN" tab
2. Enter NIN: `123456789`
3. Click Search → Shows record details

### View Logs
1. Dashboard → "View Logs" tab
2. See all verification attempts

---

## 6. Admin Panel Access

### Create Super Admin (In Database)
```sql
UPDATE users SET role_id = 4 WHERE id = 1;
```

Or insert directly:
```sql
INSERT INTO users (username, email, password_hash, first_name, last_name, role_id, is_active) 
VALUES ('admin', 'admin@ncra.sl', '$2a$10$...bcryptHash...', 'Admin', 'User', 4, TRUE);
```

### Access Admin Panel
1. Login as Super Admin
2. Go to `/admin.html`
3. View:
   - Statistics (Users, NINs, Verifications)
   - User Management
   - NIN Records

---

## 7. Common Issues & Solutions

### Issue: "Cannot connect to database"
**Solution:**
- Check MySQL is running: `mysql -u root -p`
- Verify credentials in `.env`
- Ensure database `nin_verification_db` exists

### Issue: "CORS error" in browser console
**Solution:**
- Backend CORS is already enabled
- Check frontend URL matches API_URL in js files
- Clear browser cache

### Issue: "Token expired"
**Solution:**
- Login again to get new token
- Token is stored in localStorage

### Issue: "Port 5000 already in use"
**Solution:**
- Change PORT in `.env`
- Or kill the process: `lsof -ti:5000 | xargs kill -9` (macOS/Linux)

---

## 8. Default Credentials

After running schema.sql, you can create test users:

```bash
# Reset password hash (bcrypt for "password123"):
$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/XzG
```

Or use the registration form to create users.

---

## 9. Project Directory Structure

```
nin-verification-system/
├── frontend/
│   ├── *.html              (Pages)
│   ├── css/style.css       (Styling)
│   └── js/                 (JavaScript)
├── backend/
│   ├── server.js           (Main file)
│   ├── package.json
│   ├── .env                (Your config)
│   ├── db/                 (Database)
│   ├── middleware/         (Auth logic)
│   └── routes/             (API endpoints)
└── docs/                   (Documentation)
```

---

## 10. Next Steps

1. ✅ Database setup
2. ✅ Backend running
3. ✅ Frontend accessible
4. ✅ Test basic functionality
5. → Configure SSL/HTTPS
6. → Deploy to production
7. → Set up monitoring

---

**Ready to use!** Start with step 1 and work through them in order.
