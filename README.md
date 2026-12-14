# CareSync: Integrated Personal Healthcare Intelligence Platform

CareSync is a full-stack personal healthcare operating system engineered with **React 19**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB**. It unifies personal wellness tracking, categorized medical document storage, specialist doctor scheduling, and daily nutritional wellness in one secure, responsive interface.

---

## 1. System Architecture

```
[Client / Modern Browser]
           │
           ▼
[React 19 + Tailwind CSS Frontend] (Port 5173)
  ├── State & Context: AuthContext, ThemeContext (Dark/Light Mode), ToastContext
  ├── Navigation: React Router v6 with Protected Routes & Role-Based Guard (Patient vs Doctor)
  ├── Design System: Neutral Slate/Zinc palette, Micro-animations, Modals, Progress Visuals
  └── API Client: Fetch service with Bearer token authentication & FormData handling
           │
           ▼ (HTTP REST APIs & Multipart Form-Data)
[Node.js + Express.js API Server] (Port 5000)
  ├── Security: JWT Verification, bcryptjs Password Hashing, RBAC Authorization
  ├── File Handling: Multer storage with MIME validation (PDF, JPG, PNG, TXT)
  ├── Streaming: Streamable CSV exports via Node.js stream.Readable
  └── Logging: Morgan request logging and Centralized Error Handling Middleware
           │
           ▼
[MongoDB Database Layer / Fallback DataStore]
  ├── Models: Users, Doctors, Appointments, MedicalRecords, WellnessLogs, Nutrition, Goals
  ├── Compound Indexes: Collision-free appointment scheduling & timeline queries
  ├── Virtual Properties: Dynamic BMI (weight/height²) & Age calculations
  └── Zero-Friction Engine: Seamlessly connects to MongoDB Atlas or local MongoDB; includes an embedded in-memory fallback
```

---

## 2. Quick Start & Execution

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Running the Application
Open a terminal in the root directory:
```bash
# 1. Install all dependencies (one time)
npm run install:all

# 2. Launch both Backend (port 5000) and Frontend (port 5173) concurrently:
npm run dev
```

- **Web Application:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`

---

## 3. Demo Accounts & One-Click Portals

The application comes pre-loaded with sample data and convenient 1-click login buttons on the Sign In page:

| Role | Email | Password | Pre-loaded Features |
|---|---|---|---|
| **Patient** | `patient@caresync.com` | `password123` | Harshita Jain: 7 days wellness vitals, 2 medical reports, 2 appointments, 4 active goals. |
| **Doctor** | `doctor@caresync.com` | `password123` | Dr. Sarah Jenkins (Cardiology): Assigned patient queue, clinical diagnosis & prescription issuer. |
| **Admin** | `admin@caresync.com` | `password123` | System Administrator: Full platform access and security oversight. |

---

## 4. Complete Guide: How to Setup and Use MongoDB

CareSync already includes an **Active In-Memory DataStore** that operates out-of-the-box with zero setup. If you wish to connect a permanent **MongoDB database**, follow either of these two methods:

### Method A: MongoDB Atlas (Cloud Database - 100% Free & Recommended)
1. Go to [https://www.mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register) and create a free account.
2. Click **Create Deployment** and select the **M0 Free (Shared)** cluster.
3. Choose your nearest cloud region (e.g. AWS Mumbai or Singapore) and click **Create**.
4. In the Security Quickstart:
   - Create a database username (e.g. `caresync_admin`) and a secure password (e.g. `CareSync2026!`). Note down your password!
   - Under **Where would you like to connect from?**, choose **My Local Environment**.
   - Under **IP Access List**, enter `0.0.0.0/0` (Allow Access from Anywhere) and click **Add Entry**.
5. Go to **Clusters > Connect > Drivers (Node.js)**.
6. Copy the connection string. It will look like:
   ```
   mongodb+srv://caresync_admin:<password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority
   ```
7. Open `backend/.env` in your project folder and replace `MONGODB_URI`:
   ```env
   MONGODB_URI=mongodb+srv://caresync_admin:CareSync2026!@cluster0.abcde.mongodb.net/caresync?retryWrites=true&w=majority
   ```
8. Save `backend/.env` and start the server with `npm run dev`. The server will log:
   `[Database] Real MongoDB Connected: cluster0-shard-00...`

---

### Method B: Local MongoDB (Installed on Windows)
1. Download **MongoDB Community Server** from [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community) (Windows MSI Package).
2. Run the installer:
   - Select **Complete Setup**.
   - Keep **"Run MongoDB as a Service"** checked.
   - Keep **"Install MongoDB Compass"** checked (Compass is a visual graphical program to view your collections).
3. Once installation finishes, MongoDB will automatically run in the background as a Windows service on `mongodb://127.0.0.1:27017`.
4. Open `backend/.env` and verify the URI is set to:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/caresync
   ```
5. Run `npm run dev`. CareSync will immediately connect to your local MongoDB server.
6. Open **MongoDB Compass**, click **Connect**, and you will see the `caresync` database with all collections: `users`, `doctors`, `appointments`, `medicalrecords`, `wellnesslogs`, `nutritionlogs`, `healthgoals`.
