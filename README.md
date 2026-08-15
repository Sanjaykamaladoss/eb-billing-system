# Modern Electricity Board (EB) Billing & Payment System

A complete enterprise-grade Full Stack application designed with a clean **Controller → Service → Repository → MySQL** architecture.

![EB Billing System](https://img.shields.io/badge/Spring%20Boot-3.3.2-brightgreen)
![Java](https://img.shields.io/badge/Java-21%20LTS-orange)
![React](https://img.shields.io/badge/React-18-blue)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-purple)
![Razorpay](https://img.shields.io/badge/Razorpay-Payment%20Gateway-blueviolet)
![MySQL](https://img.shields.io/badge/MySQL-8.0-informational)

---

## 🚀 Key Features

### 1. Security & Authentication
- Stateless **JWT Authentication** with Spring Security 6.
- Role-Based Access Control (**RBAC**): `ROLE_ADMIN` & `ROLE_CUSTOMER`.
- BCrypt password encryption and global exception handling.

### 2. Tiered Tariff Slab & Automated Billing Engine
- Configurable multi-tier tariff calculation (Domestic, Commercial, Industrial).
- **Progressive Slab Calculation**: Itemized tiered breakdown (e.g. 0-100 free/subsidized, 101-200, 201-500, >500 units).
- Fixed charges, sanctioned load adjustments, 5% electricity duty/tax, and state subsidies.
- Automatic bill generation upon meter reading entry and batch billing utility.

### 3. Razorpay Payment Gateway & Instant Receipts
- Backend Razorpay Order generation (`/api/payments/razorpay/create-order`) and HMAC-SHA256 signature verification (`/api/payments/razorpay/verify`).
- Interactive Razorpay Checkout popup in React frontend.
- Fallback sandbox simulator for immediate offline development.
- Automatic **watermarked, printable official EB payment receipts** with PDF download (`jspdf` + `html2canvas`).

### 4. Admin Management Portal
- KPI Dashboard (Total Collected Revenue, Outstanding Dues, Active Meters, Cumulative kWh).
- Monthly Consumption vs Revenue trend charts (Chart.js).
- Customer Registry (Add/Edit/Delete consumers and view linked meters).
- Meters & Connections management (Single-phase / 3-phase, Sanctioned kW, status toggles).
- Record Meter Readings with live consumption and slab bill preview.
- Batch monthly billing engine and counter cash collection.
- Grievance Desk (Manage and resolve consumer tickets).

### 5. Consumer Self-Service Portal
- Active pending bill banner with one-click Razorpay payment.
- Detailed slab-wise charge breakdown modal.
- 6-month energy consumption trend graph.
- Payment receipts archive with one-click print/download.
- Connected meters and historical dial logs.
- Online Grievance Ticketing system.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Backend Framework** | Spring Boot 3.3.2, Spring MVC, Spring Data JPA, Hibernate, Spring Validation |
| **Language & Runtime** | Java 21 LTS |
| **Security** | Spring Security 6, JJWT (io.jsonwebtoken 0.12.5) |
| **Payment Integration** | Razorpay Java SDK 1.4.3 + Razorpay Standard Checkout JS |
| **API Documentation** | OpenAPI 3.0 / Swagger UI (`org.springdoc`) |
| **Database** | MySQL 8.0 (with fallback H2 in-memory profile) |
| **Frontend Framework** | React 18, Vite |
| **Styling** | Bootstrap 5.3, Custom CSS Variables, Lucide React Icons |
| **Visualization & Export** | Chart.js, react-chartjs-2, html2canvas, jsPDF, canvas-confetti |

---

## 👥 Demo Login Credentials

The system automatically seeds demo accounts on first launch:

| Role | Email | Password | Description |
|---|---|---|---|
| **Admin** | `admin@eb.gov.in` | `Admin@123` | Full utility management access |
| **Customer** | `customer1@gmail.com` | `Customer@123` | Domestic consumer (Rajesh Kumar - Chennai) |
| **Customer** | `customer2@gmail.com` | `Customer@123` | Domestic consumer (Priya Sharma - Bangalore) |
| **Customer** | `billing@vertextech.com` | `Customer@123` | Commercial consumer (Vertex Tech - Hyderabad) |

---

## ⚙️ Running the Project Locally

### Prerequisites
- **Java 21 LTS**
- **Node.js 18+** & npm
- **MySQL 8.0** (optional — H2 profile available)

---

### Step 1: Start the Backend (Spring Boot)

#### Option A: With MySQL 8 (Default)
1. Ensure MySQL service is running on port 3306.
2. In `backend/src/main/resources/application.yml`, adjust username/password if different:
   ```yaml
   spring:
     datasource:
       url: jdbc:mysql://localhost:3306/eb_billing_db?createDatabaseIfNotExist=true
       username: root
       password: password
   ```
3. Run the backend using Maven:
   ```bash
   cd backend
   mvn spring-boot:run
   ```

#### Option B: With H2 In-Memory (Zero Configuration)
If you want to run instantly without configuring MySQL:
```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=h2
```

The Spring Boot backend will start on **`http://localhost:8080`**.
- Swagger UI API Docs: **`http://localhost:8080/swagger-ui.html`**
- H2 Console (if using H2): **`http://localhost:8080/h2-console`**

---

### Step 2: Start the Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

The React frontend will start on **`http://localhost:5173`**.

---

## 💳 Razorpay Configuration

To connect live or test Razorpay credentials, configure `application.yml` or set environment variables:

```yaml
razorpay:
  key:
    id: rzp_test_yourKeyHere
    secret: yourSecretKeyHere
  mock:
    enabled: false # Set to true to use built-in simulator
```

---

## 📂 Project Architecture

```text
eb-billing-system/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/eb/billing/
│       │   ├── EbBillingApplication.java
│       │   ├── config/          # Security, Swagger, DataLoader
│       │   ├── controller/      # Auth, Customer, Meter, Reading, Bill, Payment, Admin, Complaint, Tariff
│       │   ├── dto/             # API request/response contracts
│       │   ├── entity/          # JPA Entities (User, Customer, Meter, Bill, Payment, Tariff, Complaint)
│       │   ├── enums/           # RoleName, ConnectionType, BillStatus, PaymentMethod, etc.
│       │   ├── exception/       # GlobalExceptionHandler, Custom Exceptions
│       │   ├── repository/      # Spring Data JPA Repositories
│       │   ├── security/        # JWT Filter, Token Provider, UserDetails
│       │   ├── service/         # BillCalculation, Razorpay, Tariff, Meter, Customer, Admin
│       │   │   └── impl/
│       │   └── util/            # BillNumber, ReceiptNumber, SignatureValidator
│       └── resources/
│           ├── application.yml
│           ├── schema.sql
│           └── data.sql
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── App.jsx & main.jsx
        ├── components/ (Navbar, Sidebar, StatCard, BillBreakdownModal, PaymentModal, ReceiptModal, ProtectedRoute)
        ├── context/ (AuthContext, ToastContext)
        ├── pages/
        │   ├── Login.jsx & Register.jsx
        │   ├── admin/ (AdminDashboard, ManageCustomers, ManageMeters, RecordReading, ManageBills, PaymentHistory, TariffSettings, AdminComplaints)
        │   └── customer/ (CustomerDashboard, MyBills, MyReceipts, MyMeters, CustomerComplaints, Profile)
        ├── services/ (api.js, authService.js, billService.js, paymentService.js, customerService.js, adminService.js, complaintService.js, tariffService.js)
        └── styles/ (theme.css, custom.css)
```
