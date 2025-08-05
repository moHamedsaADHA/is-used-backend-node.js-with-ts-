# API Test Data for Is-Used Marketplace

## Register Endpoint Test Data

### Basic Registration (Buyer)
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "password": "password123",
  "role": "buyer",
  "phone": "+1234567890",
  "address": "123 Main St, New York, NY 10001"
}
```

### Seller Registration
```json
{
  "name": "Jane Smith",
  "email": "jane.smith@example.com",
  "password": "securepass456",
  "role": "seller",
  "phone": "+1987654321",
  "address": "456 Oak Ave, Los Angeles, CA 90210"
}
```

### Both Buyer and Seller Registration
```json
{
  "name": "Alex Johnson",
  "email": "alex.johnson@example.com",
  "password": "mypassword789",
  "role": "both",
  "phone": "+1555123456",
  "address": "789 Pine Rd, Chicago, IL 60601"
}
```

### Minimal Registration (Required Fields Only)
```json
{
  "name": "Mike Wilson",
  "email": "mike.wilson@example.com",
  "password": "password123"
}
```

### Registration with Arabic Name
```json
{
  "name": "أحمد محمد",
  "email": "ahmed.mohamed@example.com",
  "password": "password123",
  "role": "seller",
  "phone": "+201234567890",
  "address": "شارع النيل، القاهرة، مصر"
}
```

## Error Test Cases

### Invalid Email Format
```json
{
  "name": "Test User",
  "email": "invalid-email",
  "password": "password123"
}
```

### Password Too Short
```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "123"
}
```

### Missing Required Fields
```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

### Invalid Role
```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "role": "invalid_role"
}
```

## How to Test

### Using cURL:

#### Basic Registration
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john.doe@example.com",
    "password": "password123",
    "role": "buyer",
    "phone": "+1234567890",
    "address": "123 Main St, New York, NY 10001"
  }'
```

#### Test Health Check First
```bash
curl http://localhost:3000/health
```

### Using Postman:
1. Set method to `POST`
2. URL: `http://localhost:3000/api/auth/register`
3. Headers: `Content-Type: application/json`
4. Body: Raw JSON with any of the above test data

### Using VS Code REST Client:
Create a file with `.http` extension and use:

```http
### Register User
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john.doe@example.com", 
  "password": "password123",
  "role": "buyer",
  "phone": "+1234567890",
  "address": "123 Main St, New York, NY 10001"
}
```

## Expected Response Format

### Success Response (201)
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "64f123456789abcdef123456",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "buyer",
      "phone": "+1234567890",
      "address": "123 Main St, New York, NY 10001",
      "avatar": "",
      "isEmailVerified": false,
      "createdAt": "2025-08-05T16:35:00.000Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
}
```

### Error Response (400)
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    "Name is required"
  ]
}
```

## Additional Endpoints to Test

### Login
```http
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "john.doe@example.com",
  "password": "password123"
}
```

### Get User Profile (requires token)
```http
GET http://localhost:3000/api/auth/me
Authorization: Bearer YOUR_ACCESS_TOKEN_HERE
```

### Health Check
```http
GET http://localhost:3000/health
```

### API Documentation
```http
GET http://localhost:3000/
```
