# API Test Scenarios

## 1. User Registration & Login

### Register New User (Bank Officer)
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john.doe",
    "email": "john.doe@bank.com",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe",
    "organization": "First Bank SL",
    "roleId": 2
  }'
```

### Login User
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@bank.com",
    "password": "SecurePass123!"
  }'
```

**Expected Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "john.doe",
    "email": "john.doe@bank.com",
    "role": "BANK_OFFICER"
  }
}
```

## 2. NIN Verification

### Search NIN
```bash
TOKEN="your_jwt_token_here"
curl -X GET http://localhost:5000/api/nin/search/123456789 \
  -H "Authorization: Bearer $TOKEN"
```

### Verify NIN with Details
```bash
TOKEN="your_jwt_token_here"
curl -X POST http://localhost:5000/api/nin/verify \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "nin": "123456789",
    "firstName": "John",
    "lastName": "Doe",
    "dateOfBirth": "1990-01-15"
  }'
```

### Get Verification Logs
```bash
TOKEN="your_jwt_token_here"
curl -X GET http://localhost:5000/api/nin/logs \
  -H "Authorization: Bearer $TOKEN"
```

## 3. Admin Operations

### Get All Users (Super Admin Only)
```bash
TOKEN="admin_token_here"
curl -X GET http://localhost:5000/api/admin/users \
  -H "Authorization: Bearer $TOKEN"
```

### Get System Statistics
```bash
TOKEN="admin_token_here"
curl -X GET http://localhost:5000/api/admin/statistics \
  -H "Authorization: Bearer $TOKEN"
```

### Get NIN Records
```bash
TOKEN="admin_token_here"
curl -X GET http://localhost:5000/api/admin/nin-records \
  -H "Authorization: Bearer $TOKEN"
```

### Create New User (Super Admin)
```bash
TOKEN="admin_token_here"
curl -X POST http://localhost:5000/api/admin/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "username": "telecom.officer",
    "email": "officer@telecom.com",
    "password": "SecurePass123!",
    "firstName": "Jane",
    "lastName": "Smith",
    "organization": "Telecom Company",
    "roleId": 3
  }'
```

## Sample Test Data

Insert these into your database after running schema.sql:

```sql
-- Insert sample NIN records
INSERT INTO nin_records (nin, first_name, last_name, date_of_birth, gender, phone_number, email) VALUES
('123456789', 'John', 'Doe', '1990-01-15', 'M', '+232-76-123456', 'john.doe@email.com'),
('987654321', 'Mary', 'Smith', '1992-05-22', 'F', '+232-76-654321', 'mary.smith@email.com'),
('555666777', 'Ahmed', 'Hassan', '1988-03-10', 'M', '+232-76-555666', 'ahmed.hassan@email.com');
```
