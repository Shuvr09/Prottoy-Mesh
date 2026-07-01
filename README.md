# A centralized medical center management system for Bangladesh (Prottoy-Mesh)

## Academic Projects

* **About:** Group project for the Software Development Course; a web app for the CUET Medical Center.
* **Task:** Led the development of a full-stack web application to digitize medical workflows.
* **Action:** Developed a RESTful API using Node.js and Express; created a dynamic frontend with Next.js and Tailwind CSS for an optimized user experience.
* **Result:** Improved appointment efficiency and provided a centralized dashboard for medical personnel.
* **GitHub Link:** [CUET Medical Center](#) *(Replace `#` with your actual repo link)*

---

## 1. Project Overview
This project is a comprehensive Medical Center Management System built using a modern full-stack web architecture. It provides distinct portals for **Doctors**, **Patients**, and **Admins** to manage healthcare services efficiently. The system digitizes hospital operations including appointment booking, bed management, medicine inventory, and billing with integrated payment gateways.

## 2. Key Features

### User Roles & Portals
- **Patient Portal**:
  - Sign up/Login.
  - View Dashboard & Profile.
  - Search Doctors & Book Appointments.
  - Request Hospital Beds.
  - Order Medicines.
  - AI Health Assistant (Chatbot).
- **Doctor Portal**:
  - Sign up/Login (requires photo verification).
  - Manage Appointments (View Pending/Confirmed).
  - Prescribe Medicine to Patients.
  - View Patient details.
- **Admin Portal**:
  - Manage Hospital Bed Allocations (Allocate, Discharge, Deny).
  - Manage Medicine Inventory (Add, Update, View).
  - Content Management.

### Core Functionalities
- **Authentication**: Secure JWT-based authentication for all users.
- **Appointment System**: Complete flow from booking to prescription.
- **Bed Management**: Real-time tracking of bed availability and requests.
- **Payment Integration**: SSLCommerz integration for secure payments.
- **AI Integration**: Gemini powered chatbot for health queries.
- **Responsive Design**: Modern UI built with Tailwind CSS and DaisyUI.

## 3. Technology Stack

### Frontend
- **Framework**: [Next.js 15](https://nextjs.org/) (App Directory)
- **Language**: JavaScript (React 19)
- **Styling**: Tailwind CSS 4, DaisyUI 5, Shadcn UI
- **Animations**: Framer Motion, GSAP, AOS

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (via Mongoose)
- **Authentication**: JSON Web Tokens (JWT), BCrypt
- **Payment Gateway**: SSLCommerz
- **AI**: Google Generative AI

## 4. Environment Variables

The project requires the following environment variables to be set in the `Backend/.env` file:

```env
PORT=8080                  # Backend Server Port
DB_URI=                    # MongoDB Connection String
JWT_SECRET=                # Secret key for JWT signing
JWT_EXPIRES_IN=            # Token expiration time (e.g., 7d)
GEMINI_API_KEY=            # API Key for Google Gemini/OpenAI
STORE_ID=                  # SSLCommerz Store ID
STORE_PASSWORD=            # SSLCommerz Store Password
IS_LIVE=false              # Set to true for production payment gateway
```

## 5. Directory Structure

```
medical/
├── app/                    # Next.js App Router pages & layouts
├── components/             # Reusable React components
├── public/                 # Static assets
├── Backend/                # Express Backend Server
│   ├── src/
│   │   ├── config/         # DB & Env configuration
│   │   ├── controllers/    # Route logic
│   │   ├── middlewares/    # Auth & Error handling
│   │   ├── models/         # Mongoose Schemas
│   │   ├── routes/         # API Endpoint Definitions
│   │   └── utils/          # Helper functions
│   └── server.js           # Entry point
└── package.json            # Frontend dependencies
```

## 6. Installation & Execution

### Prerequisites
- Node.js & npm installed.
- MongoDB running locally or a cloud Atlas URI.

### Setup Backend
```bash
cd Backend
npm install
# Create .env file with variables listed in Section 4
npm start
# Server runs on http://localhost:8080 (default)
```

### Setup Frontend
```bash
# In the root 'medical' directory
npm install
npm run dev
# App runs on http://localhost:3000
```
