# HOSTELMATE 🏨
### Centralized Hostel Management Platform for Students

---

## 🗂 Project Structure

```
HOSTELMATE/
├── hostelmate-backend/          ← Spring Boot (Port 8080)
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/hostelmate/
│       │   ├── HostelmateApplication.java
│       │   ├── config/          (SecurityConfig, CorsConfig)
│       │   ├── entity/          (User, Hostel, Room, MessPlan, RentalItem, Booking, Subscription, Rental, Payment)
│       │   ├── repository/      (9 JPA Repositories)
│       │   ├── service/         (AuthService, HostelService, MessService, RentalService, PaymentService, AdminService)
│       │   ├── controller/      (AuthController, HostelController, MessController, RentalController, PaymentController, AdminController)
│       │   ├── dto/             (LoginRequest, RegisterRequest, BookingRequest, RentalRequest, PaymentRequest, SubscriptionRequest, ApiResponse)
│       │   └── exception/       (GlobalExceptionHandler)
│       └── resources/
│           ├── application.properties
│           ├── schema.sql
│           └── data.sql
└── hostelmate-frontend/         ← Static HTML (open in browser)
    ├── index.html               (Login Page)
    ├── register.html
    ├── dashboard.html
    ├── hostels.html
    ├── mess.html
    ├── rentals.html
    ├── payment.html
    ├── admin-dashboard.html
    └── assets/
        ├── css/style.css
        └── js/  (api.js, auth.js, dashboard.js, hostel.js, mess.js, rental.js, payment.js, admin.js)
```

---

## ⚙️ Prerequisites

| Tool | Version |
|------|---------|
| Java | 17+ |
| Maven | 3.8+ |
| MySQL | 8.0+ |
| Browser | Chrome/Firefox |

---

## 🚀 Setup Instructions

### Step 1 – MySQL Setup

```sql
CREATE DATABASE IF NOT EXISTS hostelmatedb;
CREATE USER 'hosteluser'@'localhost' IDENTIFIED BY 'Strong@123';
GRANT ALL PRIVILEGES ON hostelmatedb.* TO 'hosteluser'@'localhost';
FLUSH PRIVILEGES;
```

### Step 2 – Run Backend

```bash
cd hostelmate-backend
mvn spring-boot:run
```

> Backend starts at **http://localhost:8080**
> Schema and seed data auto-apply on first run.

### Step 3 – Open Frontend

Open `hostelmate-frontend/index.html` directly in your browser, **or** use Live Server in VS Code.

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hostelmate.com | Strong@123 |
| Student | arjun@student.com | Strong@123 |

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register student |
| POST | `/api/auth/login` | Login |
| GET  | `/api/hostels` | List all hostels |
| GET  | `/api/hostels/search?city=&minPrice=&maxPrice=` | Search hostels |
| POST | `/api/hostels/book?paymentId=` | Book a room |
| GET  | `/api/mess/plans` | List mess plans |
| POST | `/api/mess/subscribe?paymentId=` | Subscribe to mess |
| GET  | `/api/rentals/items` | List rental items |
| POST | `/api/rentals/confirm?paymentId=` | Confirm rental |
| POST | `/api/payments/process` | Process payment (85% success simulation) |
| GET  | `/api/admin/analytics` | Admin analytics |

---

## 🧪 Full User Flow

```
Register → Login → Dashboard
  → Browse Hostels → Select Room → Payment Page → Pay → Booking Confirmed ✅
  → Browse Mess Plans → Subscribe → Payment Page → Pay → Subscription Active ✅
  → Browse Rentals → Select Item → Set Dates (Auto Cost Calc) → Pay → Rental Active ✅
```

---

## 👤 Admin Flow

```
Login (Admin) → Admin Dashboard
  → View Analytics (Users, Bookings, Revenue)
  → Add/Delete Hostels, Mess Plans, Rental Items
```
