# Development, Testing, and Deployment Guide

**Version:** 1.0  
**Audience:** Developers & Agentic IDEs

---

## 1. Introduction

This guide provides a complete, command-line-driven set of instructions for the entire development lifecycle of the Primary Care AI Assistant Suite. It covers local setup, a full smoke-testing protocol, and deployment to a production environment on Cloudflare Pages.

## 2. System Architecture Recap

The application is a monorepo containing a frontend and a serverless backend:
-   **Frontend:** A static React SPA located in the root directory.
-   **Backend:** A Cloudflare Function located in `/functions/api/[[path]].ts`. It acts as a secure proxy to AI providers.
-   **Local Development:** The `wrangler` CLI runs both the frontend and backend simultaneously.

## 3. Prerequisites

Ensure the following tools are installed and configured:
1.  **Node.js:** v18 or later.
2.  **Wrangler CLI:** The command-line interface for Cloudflare.
    ```bash
    npm install -g wrangler
    ```
3.  **API Keys:**
    -   **Google Gemini API Key:** Obtain from [Google AI Studio](https://aistudio.google.com/app/apikey).
    -   **Groq API Key:** Obtain from [GroqCloud](https://console.groq.com/keys).

## 4. Local Development Setup

Follow these steps to get the application running on your local machine.

### Step 1: Clone the Repository
```bash
# Replace with the actual URL
git clone <repository-url>
cd <repository-directory>
```

### Step 2: Set the Groq API Key Secret
The backend function requires the Groq API key to be set as a local secret. This is **not** committed to version control.
```bash
npx wrangler secret put GROQ_API_KEY
```
When prompted, paste your Groq API key and press Enter.

### Step 3: Run the Development Server
This single command will serve the frontend and run the backend function.
```bash
npx wrangler pages dev .
```
The application will be available at `http://localhost:8788`. The terminal will show logs for both frontend requests and backend function invocations.

### Step 4: Configure the Gemini API Key in the Browser
1.  Open `http://localhost:8788` in your web browser.
2.  On the welcome screen, click the **gear icon** in the top-right corner.
3.  Enter your **Google Gemini API Key** in the modal and click "Save Key". This key is now stored in your browser's local storage for all subsequent AI interactions.

## 5. Testing Protocol (Manual Smoke Test)

Execute this protocol to verify that all core functionalities are working correctly before deployment.

### Test Case 1: Full Patient & Doctor Flow
1.  **Create Profile:**
    -   Navigate to the app.
    -   Click "Create Profile".
    -   Fill in all fields and save. You should be redirected to the symptom checker.
2.  **Symptom Check:**
    -   Enter an initial symptom (e.g., "I have a sharp stomach pain and feel nauseous").
    -   Click "Start Conversation".
    -   Answer 2-3 follow-up questions from the AI.
    -   Verify that the AI provides a provisional diagnosis and directs you to the clinic selection stage.
3.  **Clinic Selection & Booking:**
    -   On the clinic selection screen, verify that clinics are displayed.
    -   Select a clinic.
    -   On the booking screen, confirm a date and time and click "Request Appointment".
    -   In the confirmation modal, click "Okay, Got it!". You should be directed to the Consultation Hub.
4.  **Doctor Consultation Hub:**
    -   Verify that "AI Pre-Consultation Notes" are populated.
    -   In the "Doctor's Notes & Plan" text area, add more details (e.g., "Patient reports pain is worse after eating. On exam, epigastric tenderness noted.").
    -   **Test AI Assistant:**
        -   Wait for "Differential Diagnoses" to appear.
        -   Select a DDx (e.g., "Gastritis").
        -   Verify that a "Suggested Plan" appears.
        -   Click "Use AI Suggested Plan". Verify the notes are updated.
    -   Click "Generate Patient Prescription".
    -   Verify that a structured prescription appears with "Formal" and "Patient Education" tabs.
5.  **Finalize:**
    -   Click "Finalize & Return to Welcome".
    -   Click "View History" and verify that the consultation has been logged.

### Test Case 2: Ancillary Provider & B2B Flow
1.  **Access Marketplace:**
    -   From the welcome screen, click the "Are you a healthcare provider?" link.
    -   Select "Clinic" and proceed.
2.  **Onboard a Provider:**
    -   Fill out the onboarding form and proceed.
    -   Select a subscription tier (e.g., "Arogya Pro") and submit.
    -   Verify you see the confirmation screen. Return to the welcome screen.
3.  **Admin Dashboard & Fee Management:**
    -   From the welcome screen, click the "Marketplace Admin Portal" link.
    -   Click "Ecosystem Fee Management".
    -   Change the "Consultation Referral Fee" to a fixed amount of `₹75`.
    -   Save changes.
4.  **Verify Transaction Ledger:**
    -   Run through the **Patient Flow** (Test Case 1) again. A consultation referral transaction will be logged.
    -   Return to the Admin Dashboard and click "Transaction Ledger".
    -   Verify a new "Consultation Referral" transaction is logged with a fee of `₹75.00`.

## 6. Deployment Guide

Deploying the application to Cloudflare's global network.

### Step 1: Connect Git Repository to Cloudflare Pages
1.  Log in to your Cloudflare dashboard.
2.  Go to **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**.
3.  Select your Git provider and the repository for this project.

### Step 2: Configure Build Settings
Cloudflare will likely auto-detect the correct settings. Ensure they are as follows:
-   **Framework preset:** `None` (as there is no frontend build step).
-   **Build command:** Leave empty.
-   **Build output directory:** `.` (the root directory).
-   **Root directory:** `/`

Click **Save and Deploy**. Your first deployment will begin.

### Step 3: Set Production Environment Secret
The deployed application needs the `GROQ_API_KEY` to be set in its production environment.
1.  In your new Cloudflare Pages project, go to **Settings** > **Functions**.
2.  Scroll down to **Environment variable bindings**.
3.  Click **Add binding**.
    -   **Variable name:** `GROQ_API_KEY`
    -   **Value:** Paste your Groq API key.
    -   Click the **Encrypt** button to secure the key.
4.  Click **Save**.

### Step 4: Redeploy
Trigger a new deployment from the "Deployments" tab to ensure the function picks up the new secret. The application is now live.

## 7. Secret Management Strategy

It is critical to understand the two types of API keys used:

-   **Google Gemini API Key (User Provided):**
    -   **Scope:** User-specific.
    -   **Storage:** `localStorage` in the user's browser **only**.
    -   **Mechanism:** Sent via an `Authorization: Bearer <key>` header from the frontend to the Cloudflare Function, which then proxies it to Google. It is **never** stored on the server. This is a "Bring-Your-Own-Key" (BYOK) model.

-   **Groq API Key (Application Provided):**
    -   **Scope:** Application-wide.
    -   **Storage:** Stored as an encrypted secret in the Cloudflare environment (`wrangler secret` for local, environment variable binding for production).
    -   **Mechanism:** The frontend makes an unauthenticated request to the Cloudflare Function. The function reads the key from its secure environment (`env.GROQ_API_KEY`) and uses it to call the Groq API. The key is **never** exposed to the frontend.
