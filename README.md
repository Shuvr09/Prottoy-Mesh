# Prottoy Mesh — Project Documentation (Slide-Ready)

> **প্রত্যয় মেশ** — A comprehensive digital healthcare management platform built for Bangladesh.

---

## 1. Project Overview

**Prottoy Mesh** is a full-stack web-based healthcare platform that digitizes hospital operations. It connects **Patients**, **Doctors**, **Pharmacists**, and **Admins** through dedicated dashboards, enabling seamless appointment booking, prescription management, hospital bed allocation, medicine ordering, and real-time disease outbreak monitoring — all secured with modern authentication and an offline-capable QR Health Identity system.

---

## 2. Key Problems Solved

| Problem | Prottoy Mesh Solution |
|---|---|
| No portable medical records | QR Health Identity Card (works offline) |
| Paper-based prescriptions lost easily | Digital prescriptions stored in the cloud |
| No appointment conflict management | Smart 30-min conflict detection |
| Lack of disease outbreak visibility | Real-time Alert Zone Map (district-level) |
| Disconnected healthcare providers | Unified platform for Doctors, Pharmacists, Admins |
| Data loss when offline | Offline-first prescription sync for Doctors |

---

## 3. User Roles & Portals

### 🏥 Patient Portal
- Sign up with **NID (National ID)**, personal details, blood group, and medical history
- Receive a unique **QR Health Identity Card** upon registration
- View personal dashboard with upcoming/past appointments and bed history
- Search & book doctor appointments
- Request hospital beds
- Order medicines from the pharmacy inventory
- Access **AI Health Assistant** (powered by Google Gemini)
- Update medical profile (allergies, critical medications, emergency phone, past history)

### 👨‍⚕️ Doctor Portal
- Sign up with credentials (requires admin approval)
- View & manage appointments (scheduled, completed, cancelled)
- Prescribe medicines with detailed dosage, frequency, and duration
- **Offline prescription support** — saves locally and syncs when back online
- Scan patient QR codes for instant triage
- Search patients by NID
- View full patient medical history

### 💊 Pharmacist Portal
- Dedicated dashboard after admin approval
- Scan patient QR codes
- View patient clinical info (major diseases, blood group)
- Manage medicine-related tasks

### 🛡️ Admin Portal
- Approve/reject new Doctor and Pharmacist registrations
- Manage hospital bed allocations (approve, deny, discharge)
- Manage medicine inventory (add, update, view stock)
- **Health Alert Zone** — Trigger, resolve, and monitor disease outbreak alerts
- Send notifications to doctors in affected districts

---

## 4. Technology Stack

| Layer | Technology |
|---|---|
| **Frontend Framework** | Next.js 15 (App Router) |
| **UI Library** | React 19 |
| **Styling** | Tailwind CSS 4, DaisyUI 5, Shadcn UI |
| **Animations** | Framer Motion, GSAP, AOS |
| **Icons** | Lucide React |
| **HTTP Client** | Axios, Fetch API |
| **Backend Runtime** | Node.js |
| **Backend Framework** | Express.js |
| **Database** | MongoDB (via Mongoose ODM) |
| **Authentication** | JWT (JSON Web Tokens) + bcrypt |
| **Payment Gateway** | SSLCommerz |
| **AI Chatbot** | Google Generative AI (Gemini) |
| **QR Code** | `react-qr-code` (generation), `html5-qrcode` (scanning) |
| **Deployment** | Vercel (Frontend) + Render (Backend) |

---

## 5. 🔲 QR Code System — How It Works

### Step 1: QR Data Generation (Backend — at Patient Signup)
When a patient registers, the backend automatically builds a **JSON string** containing critical medical information and stores it in the patient's database record:

```javascript
// Built during patient signup (auth.patient.controller.js)
const qrData = JSON.stringify({
  nid: "1234567890",             // National ID
  name: "Patient Name",          // Full name
  bloodGroup: "B+",              // Blood group
  allergies: [],                 // Known allergies
  criticalMeds: [],              // Critical medications
  pastHistory: "",               // Past medical history
  emergencyPhone: "",            // Emergency contact
  verificationDate: new Date(),  // Last data update timestamp
});
```

This `qrData` string is saved in MongoDB as part of the Patient document.

### Step 2: QR Code Rendering (Frontend — Patient Dashboard)
The patient's dashboard displays the QR code using the `react-qr-code` library:

```jsx
<QRCode value={patient.qrData} size={200} fgColor="#006A4E" level="H" />
```

- **Error correction level "H"** — highest level, meaning the QR code can still be read even if up to 30% is damaged/obscured.
- **Color `#006A4E`** — Branded in Bangladesh's forest green.

### Step 3: Printable QR Health Card
Patients can **print a physical QR Health Card** styled with the Prottoy Mesh branding. A popup window opens with a styled card containing the QR code, patient name, and branding, which can then be printed.

### Step 4: QR Scanning (Doctor & Pharmacist Dashboards)
Doctors and pharmacists can scan patient QR codes using their device camera via the `html5-qrcode` library:

```
Camera → Decode QR → JSON.parse() → Display patient medical info
```

- Uses the **rear-facing camera** (`facingMode: "environment"`)
- Parses the embedded JSON to show: Name, NID, Blood Group, Allergies, Critical Meds, Emergency Contact
- **Works completely offline** — no server call needed. All data is embedded inside the QR code itself.

### Step 5: QR Data Auto-Update
When a patient updates their profile (allergies, medications, emergency contacts, etc.), the QR data is **automatically regenerated**:

```javascript
// On profile update (patient.controller.js)
const qrData = JSON.stringify({
  nid: updatedPatient.nid,
  name: `${updatedPatient.firstName} ${updatedPatient.lastName}`,
  bloodGroup: updatedPatient.bloodGroup,
  allergies: updatedPatient.allergies || [],
  criticalMeds: updatedPatient.criticalMeds || [],
  pastHistory: updatedPatient.pastHistory || "",
  emergencyPhone: updatedPatient.emergencyPhone || "",
  verificationDate: updatedPatient.verificationDate,  // Timestamp of last update
});
updatedPatient.qrData = qrData;
await updatedPatient.save();
```

The `verificationDate` field lets any scanner know **how recently** the patient's data was verified/updated.

---

## 6. 📴 Offline Feature — Prescription Sync

### The Problem
Doctors in rural Bangladesh may lose internet connectivity during patient visits. Prescriptions written during offline periods should not be lost.

### The Solution — Offline-First Architecture

#### How It Works:

1. **Online/Offline Detection**
   - The app listens to browser `online` and `offline` events
   - A visible banner shows the current connectivity status (🟢 Online / 📴 Offline)

2. **Offline Prescription Save**
   - When a doctor writes a prescription while offline, it is **saved to `localStorage`** instead of the server
   - Each offline prescription is queued with a timestamp, appointment ID, patient name, and full prescription data

3. **Optimistic UI Update**
   - The appointment status is immediately updated to "completed" in the local UI (marked with `_offlinePending: true`)
   - The doctor sees confirmation: *"📴 Prescription saved locally and will sync when you reconnect"*

4. **Auto-Sync on Reconnect**
   - When the browser detects an `online` event, the app automatically iterates through the offline queue
   - Each queued prescription is sent to the server via the API
   - Successfully synced prescriptions are removed from localStorage
   - Failed ones remain in the queue and retry on the next reconnect

5. **Manual Sync Button**
   - Doctors can also manually trigger sync with a "Sync Now" button
   - Shows count: *"✅ Synced 3 offline prescription(s) successfully!"*

6. **Network Error Fallback**
   - Even when `navigator.onLine` reports true, if the API call fails with a network error, the prescription falls back to offline save automatically

```
Doctor writes prescription → navigator.onLine?
  ├── YES → Send to server API → Success ✅
  │                             └── Network error → Save to localStorage 📴
  └── NO → Save to localStorage 📴
               └── On reconnect → Auto-sync all queued prescriptions → ✅
```

---

## 7. 🔒 Data Security — How Patient Data is Protected

### Layer 1: Password Hashing (bcrypt)
All user passwords (Patient, Doctor, Pharmacist, Admin) are hashed using **bcrypt with 10 salt rounds** before being stored in the database. Raw passwords are **never stored**.

```javascript
const hashedPassword = await bcrypt.hash(password, 10);
// On login:
const isMatch = await bcrypt.compare(password, user.password);
```

### Layer 2: JWT Authentication
Every API request is authenticated using **JSON Web Tokens (JWT)**:
- Token is generated upon login with user ID + role
- Token is sent as an **HTTP cookie** and also available in `localStorage` as a fallback
- Token has a configurable expiration time (e.g., 7 days)
- Every protected endpoint verifies the token before processing

```javascript
// Token generation
const token = jwt.sign({ id, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
```

### Layer 3: Role-Based Access Control (RBAC)
Four separate **authentication middlewares** enforce strict role separation:

| Middleware | Protects |
|---|---|
| `authPatient` | Patient dashboard, appointments, profile, orders |
| `authDoctor` | Doctor dashboard, patient data, prescriptions |
| `authPharmacist` | Pharmacist dashboard, medicine management |
| `authAdmin` | Admin panel, bed management, user approvals, alerts |

Each middleware:
1. Extracts the JWT from cookies or Authorization header
2. Verifies and decodes the token
3. Looks up the user from the correct collection (Patient/Doctor/Pharmacist/Admin)
4. Attaches the user to `req.user` for downstream use
5. Returns `401 Unauthorized` if any step fails

### Layer 4: Protected Fields on Profile Update
When a patient updates their profile, **critical identity fields are explicitly blocked** from modification:

```javascript
// These fields are destructured out and discarded — they CANNOT be changed
const { nid, firstName, lastName, bloodGroup, ...allowedUpdates } = req.body;
```

**Protected (immutable) fields:** NID, First Name, Last Name, Blood Group
**Updatable fields:** Phone, email, allergies, critical meds, past history, emergency phone, diseases, address

### Layer 5: CORS Policy
The backend enforces **Cross-Origin Resource Sharing** restrictions:
- Only whitelisted origins can access the API (localhost:3000, production Vercel URL)
- Credentials (cookies) are allowed only from trusted origins
- Unknown origins are handled with configurable policies

### Layer 6: Duplicate Prevention
- **Unique NID constraint** — prevents duplicate patient registrations
- **Unique email constraint** — prevents duplicate accounts
- **30-minute appointment conflict detection** — prevents double-booking

### Layer 7: Account Suspension
- Admins can suspend patient accounts (`status: "suspended"`)
- Suspended users receive a `403 Forbidden` error on login: *"Your account has been suspended. Contact admin."*

### Layer 8: Doctor & Pharmacist Approval Workflow
- Doctors and Pharmacists **cannot access the platform until approved by an admin**
- Signup creates a "pending" account; admin must review and approve before access is granted
- This prevents unauthorized medical personnel from accessing patient data

---

## 8. 🗺️ Health Alert Zone System

A district-level **disease outbreak monitoring system** with interactive map visualization.

### Features:
- **Interactive Bangladesh map** showing all 64 districts color-coded by alert level
- **Alert levels:** Normal (🟢), Watch (🟡), Warning (🟠), Critical (🔴)
- **Threshold-based classification:** Watch ≥30%, Warning ≥50%, Critical ≥70%
- **District drill-down:** Click any district to see disease breakdown, trends, and timeline
- **Outbreak predictions:** AI-style predictions showing probable outbreaks with growth rates
- **Admin controls:** Manually trigger alerts, resolve alerts, send notifications to doctors
- **Doctor notifications:** Automatic alerts to all approved doctors in an affected district

---

## 9. AI Health Assistant

- Powered by **Google Generative AI (Gemini)**
- Patients can ask health-related questions via a chatbot interface
- Provides informational guidance (not medical advice)
- Accessible from the patient dashboard

---

## 10. Payment Integration

- **SSLCommerz** payment gateway integration for secure online payments
- Used for medicine orders and potentially appointment fees
- Supports both sandbox (testing) and live (production) modes

---

## 11. Deployment Architecture

```
┌──────────────────────┐          ┌──────────────────────┐
│   FRONTEND           │          │   BACKEND            │
│   Next.js 15         │  ◄───►   │   Express.js         │
│   Hosted on Vercel   │  API     │   Hosted on Render   │
│   Port: 443 (HTTPS)  │  Calls   │   Port: 8080         │
└──────────────────────┘          └─────────┬────────────┘
                                            │
                                            ▼
                                  ┌──────────────────────┐
                                  │   DATABASE           │
                                  │   MongoDB Atlas      │
                                  │   Cloud-hosted       │
                                  └──────────────────────┘
```

---

## 12. Summary — Key Slide Points

1. ✅ **Full-stack healthcare platform** — Next.js 15 + Express.js + MongoDB
2. ✅ **4 user roles** — Patient, Doctor, Pharmacist, Admin with dedicated dashboards
3. ✅ **QR Health Identity** — Offline-capable, auto-updating, printable QR card with medical data embedded
4. ✅ **Offline-first prescriptions** — Doctors can work without internet; data auto-syncs on reconnect
5. ✅ **8 layers of data security** — bcrypt, JWT, RBAC, protected fields, CORS, duplicate prevention, account suspension, approval workflow
6. ✅ **Health Alert Zone** — Real-time disease outbreak monitoring across Bangladesh's 64 districts
7. ✅ **AI Health Assistant** — Gemini-powered chatbot for patient health queries
8. ✅ **Smart Appointments** — 30-minute conflict detection for quality consultations
9. ✅ **SSLCommerz Payments** — Secure online payment integration
10. ✅ **Production deployed** — Vercel (frontend) + Render (backend) + MongoDB Atlas (database)
