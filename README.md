# College Kart - Campus Validation Prototype

A college-exclusive e-commerce platform allowing students to buy and sell items using Cash on Receive (COR) or Online Payments (Razorpay).

## Prerequisites
- Node.js (v18+)
- Firebase CLI (`npm install -g firebase-tools`)
- Firebase Project
- Razorpay Test Account

## Quick Start (Demo Mode)

The project is configured to work in "Demo Mode" (Offline/Test) out of the box. No real Firebase project or API keys required for development.

1.  **Install All Dependencies**:
    ```bash
    npm install
    npm run setup
    ```

2.  **Run Application**:
    ```bash
    npm start
    ```
    This will start:
    - Frontend: [http://localhost:5173](http://localhost:5173)
    - Firebase Emulators (Functions, Firestore, Auth): [http://localhost:4000](http://localhost:4000)

## Features
- **Cash on Receive (COR)**: Buyer places order, email notification sent immediately.
- **Online Payment**: Buyer uses Razorpay (Test Mode). Order confirmed only after successful payment verification.
- **Email Notifications**: Automated emails via Nodemailer (Logged to Emulator console).

## Manual Setup (If needed)

### 1. Backend Setup
1. Navigate to functionality: `cd functions`
2. Install dependencies: `npm install`

### 2. Frontend Setup
1. Navigate to frontend: `cd frontend`
2. Install dependencies: `npm install`
3. Run locally: `npm run dev`

