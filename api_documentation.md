# Medical Project API Documentation

Base URL: `http://localhost:8080/api`

## Authentication
Base Path: `/auth`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/signup/doctor` | Register a new doctor. 
| POST | `/signin/doctor` | Login for doctors. |
| POST | `/signup/patient` | Register a new patient. |
| POST | `/signin/patient` | Login for patients. |

## Patient
Base Path: `/patient`
*Requires Authentication (AuthPatient Middleware)*

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/dashboard` | Get patient dashboard data. |
| GET | `/profile` | Get patient profile details. |
| PUT | `/profile` | Update patient profile details. |
| GET | `/doctors` | Get list of available doctors. |
| POST | `/appointment` | Book a new appointment. |
| GET | `/appointment` | Get all appointments for the patient. |
| GET | `/appointment/:appointmentId` | Get details of a specific appointment. |
| PUT | `/appointment/:appointmentId` | Update a specific appointment. |
| GET | `/beds` | Get all bed requests/allocations for the patient. |
| POST | `/beds` | Request a hospital bed. |
| GET | `/mediciens` | Get available medicines. (Note: typo in endpoint matches source code) |
| POST | `/order` | Order medicines. |

## Doctor
Base Path: `/doctor`
*Requires Authentication (AuthDoctor Middleware)*

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/profile` | Get doctor profile details. |
| PUT | `/profile` | Update doctor profile details. |
| GET | `/appointments` | Get all appointments for the doctor. |
| GET | `/appointments/pending` | Get pending appointments. |
| GET | `/appointments/:appointmentId` | Get details of a specific appointment. |
| PUT | `/appointments/:appointmentId/prescribe` | Add a prescription to an appointment. |
| GET | `/patients` | Get list of all patients. |
| GET | `/patients/:patientId` | Get details of a specific patient. |

## Admin
Base Path: `/admin`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/beds` | View all beds. |
| GET | `/beds/request` | Get pending bed requests. |
| POST | `/beds/allocate` | Allocate a bed to a patient. |
| PUT | `/beds/discharge` | Discharge a patient from a bed. |
| PUT | `/beds/deny` | Deny a bed request. |
| GET | `/medicine` | Get all medicines. |
| POST | `/medicine` | Add a new medicine. |
| PUT | `/medicine/:medicineId` | Update details of a medicine. |
| GET | `/orders` | Get all medicine orders. |
| GET | `/orders/:orderId` | Get details of a specific order. |
| PUT | `/orders/:orderId` | Update status of an order. |

## AI Integration 
Base Path: `/openai`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/medicine` | Generate AI response for medicine/health queries. |

## Payment
Base Path: `/payment`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| ALL | `/success/:tranId` | Handle payment success (SSLCommerz callback). |
| ALL | `/fail/:tranId` | Handle payment failure. |
| ALL | `/cancel/:tranId` | Handle payment cancellation. |

## Public
Base Path: `/public`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/stats` | Get general public statistics (e.g., counts). |
