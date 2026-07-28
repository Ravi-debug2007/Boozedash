# BoozeDash — Cheap Alcohol Home Delivery with Biometric Identity Protection

> **Portfolio & Educational Demo Build.** Not a licensed liquor vendor. All jurisdiction, licensing, document OCR, and biometric checks are simulated in software for technical demonstration purposes.

BoozeDash is a web application designed for budget-friendly alcohol delivery with mandatory legal age document verification, live webcam biometric selfie face matching, cryptographically signed identity passes (JWT), and a driver doorstep handover protocol with automatic data minimization.

---

## Technical Architecture & Security Features

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                  USER SHOPPING FLOW                                    │
│ 1. Age Gate (Declare 21+) ──► 2. Browse Cheap Deals ──► 3. Proceed to Checkout          │
└───────────────────────────┬────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                         SERVER-SIDE BIOMETRIC & AGE VERIFICATION                       │
│ 1. Consent Modal ──► POST /api/verification/consent (HttpOnly Signed Session Cookie)   │
│ 2. ID Document Upload ──► POST /api/verification/id (Age ≥ 21 check, image discarded)  │
│ 3. Liveness Challenge ──► GET /api/verification/liveness-challenge (Randomized gestures) │
│ 4. Webcam Selfie Match ──► POST /api/verification/selfie-match (Server 128-float vector)│
│ 5. Pass Issuance ──► POST /api/verification/finalize (15-min signed JWT token)         │
└───────────────────────────┬────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                             ORDER CHECKOUT & DOORSTEP HANDOVER                         │
│ 1. Order Placed ──► POST /api/orders (Requires signed JWT pass; returns 4-digit PIN)  │
│ 2. Driver Handover ──► POST /api/handover/:orderId/validate (PIN scrypt hash + Face)  │
│ 3. Data Minimization Purge ──► dataMinimizer.js zeroes out facial vectors & DOB in DB   │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Directory Structure

```
boozedash/
├── DISCLAIMER.md                     # Legal & portfolio disclosure
├── README.md                         # Architecture & setup instructions
├── client/                           # React + Vite frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                   # React root layout & state manager
│       ├── index.css                 # Glassmorphism design system
│       ├── App.css
│       ├── data/products.js          # Catalog dataset (beers, spirits, wines, combos)
│       ├── api/client.js             # Fetch API wrapper with credentials: 'include'
│       └── components/
│           ├── Navbar.jsx
│           ├── AgeGateModal.jsx      # Mandatory 21+ legal drinking age declaration
│           ├── ProductCatalog.jsx    # Cheap alcohol products & deal badges
│           ├── CartDrawer.jsx        # Shopping cart drawer & checkout gate
│           ├── ConsentModal.jsx      # Biometric & PII data consent disclosure
│           ├── VerificationModal.jsx # Multi-step ID OCR, liveness, and webcam selfie match
│           ├── LivenessChallenge.jsx # Randomized motion gesture challenge
│           ├── OrderStatusTracker.jsx# Order confirmation & 4-digit Handover PIN display
│           ├── DriverHandoverModal.jsx# Driver doorstep photo capture & PIN validation
│           ├── PrivacyPolicy.jsx     # Detailed privacy policy modal
│           └── DisclaimerBanner.jsx  # Persistent banner notice
└── server/                           # Node.js + Express backend
    ├── package.json
    ├── index.js                       # Express server entry point
    ├── middleware/
    │   └── authSession.js             # HttpOnly signed cookie session management
    ├── db/
    │   ├── db.js                      # SQLite database module
    │   └── boozedash.db               # SQLite database file
    ├── routes/
    │   ├── verification.js            # Consent, ID upload, liveness, selfie match, finalize
    │   ├── orders.js                  # Order creation with scrypt PIN hash
    │   └── handover.js                # Driver doorstep handover validation
    └── services/
        ├── faceMatch.js               # Biometric facial landmark similarity engine
        ├── idParse.js                 # Document age extraction & verification
        ├── passSigner.js              # JWT pass issuance & validation
        └── dataMinimizer.js           # Automated PII & biometric vector purge service
```

---

## Quick Start Guide

### 1. Start the Backend Server (Express on port 5000)
```bash
cd server
npm install
node index.js
```

### 2. Start the Frontend Client (Vite on port 3000)
```bash
cd client
npm install
npx vite --port 3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Key Security Controls

1. **HttpOnly Cookie Sessions**: `bd_session_id` cookie signed server-side prevents session forgery.
2. **Server-Side Trust**: Client cannot forge match scores or identity passes. Passes are JWT signed with server secrets and valid for 15 minutes.
3. **PIN Hashing**: Delivery PINs are hashed using `crypto.scryptSync` with random salts before database insertion.
4. **Data Minimization**: Upon delivery completion or cancellation, `dataMinimizer.js` purges facial descriptors and DOB from SQLite.
5. **SQLite Audit Trail**: All security events (`CONSENT`, `ID_UPLOAD`, `LIVENESS`, `SELFIE_MATCH`, `PASS_ISSUED`, `ORDER_PLACED`, `HANDOVER_ATTEMPT`, `DATA_PURGED`) are written to `audit_logs`.
