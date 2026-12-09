# NMC Civic Portal — Mobile App (React Native & Expo)

Official civic engagement and municipal field operations mobile application for **Nagpur Municipal Corporation (नागपूर महानगरपालिका)**. Built with **React Native (0.88)** and **Expo (SDK 58)**.

---

## 🌟 Key Features

### 1. 👤 Citizen Resident Experience
- **Civic Dashboard**: Live counts of active complaints, resolved issues, average SLA resolution time, and 24/7 NMC helpline shortcut (`1800-233-3764`).
- **3-Step Complaint Wizard**:
  - **Step 1**: Category picker with municipal SLA tags, severity indicator (Normal / High / Critical), GPS auto-detect, and Nagpur preset landmarks (Dharampeth, Sitabuldi, Sadar, Wardha Road, Medical Square).
  - **Step 2**: Review & dispatch summary.
  - **Step 3**: Confirmation with unique reference tracking code (`NMC-XXXXXXXX`).
- **Complaints Tracking**: Tabbed view for *Active*, *Completed*, and *All* complaints with instant search and status chips.
- **Milestone Stepper & Timeline**: Interactive 6-stage lifecycle (`Submitted` → `Under Review` → `Assigned` → `In Progress` → `Resolved` → `Closed`) with chronological audit notes.
- **Resolution Confirmation**: Citizen satisfaction verification with one-tap confirmation or reopening with reason notes.

### 2. 👷 Field Operations Worker Experience
- **Dedicated Task Queue**: View assigned work orders filtered by *Pending*, *In Progress*, and *Resolved*.
- **Quick On-Site Execution**: One-tap buttons to start work (`In Progress`) and mark complete (`Resolved`) with milestone notes.
- **Location & Landmark Guidance**: Clear GPS coordinates and nearby landmark references.

### 3. 🏛️ Department Staff & 🛡️ Municipal Administrator Experience
- **Department Metrics Dashboard**: Live counts for *Total Filed*, *Needs Triage*, *Active in Field*, and *Resolved*.
- **Operations Triage Queue**: Review newly submitted complaints, verify validity, or reject duplicates.
- **Field Crew Assignment**: Dispatch modal to assign tickets directly to specific field repair units.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20 or newer
- Expo Go app on your iOS or Android device (or an Android/iOS emulator)

### Installation
```bash
cd apps/mobile
npm install
```

### Running the App
```bash
# Start the Expo development server (displays QR code for Expo Go)
npm start

# Run on Android emulator / device
npm run android

# Run on iOS simulator
npm run ios

# Run in web browser
npm run web
```

---

## 🔑 Demo Access Accounts

The app includes **one-tap demo login buttons** on the Sign In screen and an **in-app role switcher** on the Profile screen:

| Role | Email | Password | Scope |
| :--- | :--- | :--- | :--- |
| **Citizen** | `citizen@example.com` | `Citizen123!` | File issues, track own tickets, confirm resolution |
| **Field Worker** | `worker@nmc.gov.in` | `Worker123!` | View assigned work orders, update repair progress |
| **Dept Staff** | `staff@nmc.gov.in` | `Staff123!` | Triage tickets, dispatch field workers, review issues |
| **Administrator** | `admin@nmc.gov.in` | `Admin123!` | Complete municipal overview and department controls |

---

## 📁 Project Structure

```
apps/mobile/
├── App.js                     # Root component with role-aware Tab & Stack navigation
├── app.json                   # Expo configuration & app metadata
├── package.json               # Dependencies (Expo 58, React Native 0.88)
├── src/
│   ├── api/
│   │   ├── client.js          # Axios client with offline fallback & JWT storage
│   │   └── endpoints.js       # API endpoints (Auth, Complaints, Users, Summary)
│   ├── context/
│   │   └── AuthContext.js     # User session, role helpers, and demo switcher
│   ├── lib/
│   │   ├── helpers.js         # Status configs, priority styles, and formatting
│   │   └── mockData.js        # Comprehensive mock data for offline simulation
│   ├── screens/
│   │   ├── HomeScreen.js           # Citizen dashboard & quick launcher
│   │   ├── RequestsScreen.js       # Complaints search and tabbed list
│   │   ├── ReportScreen.js         # 3-step complaint submission wizard
│   │   ├── RequestDetailScreen.js  # Deep inspection, stepper & role actions
│   │   ├── WorkerTasksScreen.js    # Field worker assigned ticket queue
│   │   ├── StaffOverviewScreen.js  # Staff/Admin triage metrics & dispatch
│   │   ├── LoginScreen.js          # Authentication with 1-tap demo access
│   │   ├── RegisterScreen.js       # Citizen registration with validation
│   │   └── ProfileScreen.js        # Account overview & instant role switcher
│   └── theme.js               # NMC municipal color palette, tokens & shadows
```
