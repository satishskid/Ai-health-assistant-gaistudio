# Primary Care AI Assistant Suite (Hybrid AI Edition)

![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3-cyan?style=for-the-badge&logo=tailwindcss)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-blueviolet?style=for-the-badge&logo=google)
![Groq](https://img.shields.io/badge/Groq-yellow?style=for-the-badge)

The Primary Care AI Assistant Suite is a comprehensive platform designed to assist patients through their healthcare journey, from symptom checking to consultation. It's built on a sophisticated **hybrid AI architecture**, intelligently using different models for different tasks to optimize for quality, speed, and cost, all while demonstrating a "Healthcare-Ecosystem-as-a-Service" (HeOS) model.

---

## 🏛️ Architectural Overview

This application uses a modern, serverless architecture built on Cloudflare Pages with integrated Functions. This provides a secure, scalable, and performant solution where the backend function acts as a multi-provider AI proxy.

```
+----------------+      +---------------------------+      +------------------------+
|                |      |                           |----->|   Google Gemini API    |
|   Frontend     |      |   Cloudflare Function     |      | (User's BYOK API Key)  |
| (React SPA)    |----->| (Secure AI Proxy)         |      +------------------------+
|                |      |                           |
|                |      | /functions/api/[[path]].ts|      +------------------------+
+----------------+      |                           |----->|     Groq LPU™ API      |
                        |                           |      |  (App's Secret Key)    |
                        +---------------------------+      +------------------------+
```

### Hybrid AI Model
The application intelligently delegates tasks to the best-suited AI provider:

1.  **Google Gemini (Bring-Your-Own-Key Model):**
    -   **Use Cases:** Powers all core clinical reasoning, including the nuanced patient symptom chat, generating differential diagnoses, and providing sophisticated suggestions in the doctor's console.
    -   **Key Management:** The user provides their own Gemini API key, which is stored **only in their browser's local storage**. This "BYOK" model gives the user full transparency and control over their API usage and costs.

2.  **Groq LPU™ Inference Engine (Application Key Model):**
    -   **Use Cases:** Powers high-speed, low-latency features in the ancillary provider views. This includes near-instant medication interaction checks in the Pharmacy view and generating patient-friendly explanations for lab tests.
    -   **Key Management:** The application's Groq API key is managed securely as a secret within the Cloudflare environment. This provides a seamless, zero-setup experience for these high-speed features.

### Secure Backend Proxy (Cloudflare Functions)
All AI interactions are funneled through the Cloudflare Function backend. This offers significant advantages:
-   **Security:** Prevents frontend exposure of prompts, application logic, and the application's Groq API key.
-   **Centralization:** Logic for communicating with multiple AI providers is managed in one place.
-   **Scalability:** Leverages Cloudflare's global edge network for low-latency API responses.

---

## 📂 Project Structure

```
.
├── components/         # React components for each application stage
├── functions/
│   └── api/
│       └── [[path]].ts # Serverless backend (Cloudflare Function) acting as AI proxy
├── services/           # Frontend services for API calls, local storage, etc.
├── types.ts            # Shared TypeScript types for the entire application
├── index.html          # Main HTML entry point
├── index.tsx           # React application root
└── README.md           # This file
```

---

## ✨ Core Features

### 1. Patient-Facing Flow
-   **AI Symptom Checker (Gemini):** An intelligent, conversational chat that asks targeted follow-up questions to understand a patient's symptoms thoroughly.
-   **Provisional Assessment (Gemini):** The AI provides a potential condition, a confidence level, and an empathetic, easy-to-understand summary for the patient.
-   **Clinic Finder & Booking:** A simulated workflow to find suitable (mock) clinics based on the AI assessment and book an appointment.
-   **Secure Local Storage:** Patient profiles and interaction histories are stored securely in the browser's local storage for privacy and persistence.

### 2. Provider & Clinical Flow
-   **AI-Powered Consultation Hub (Gemini):** A simulated doctor's view with a dynamic AI assistant panel. It offers real-time suggestions for notes, relevant keywords, potential differential diagnoses (DDx), and evidence-based action plans for a selected DDx.
-   **AI Prescription Generation (Gemini):** Generates a complete, structured prescription that includes not only medications and tests but also detailed, patient-friendly educational content.
-   **High-Speed Pharmacy Assistant (Groq):** A pharmacy view that can instantly check for potential drug interactions and generate a simplified medication summary for the patient.
-   **Instant Lab Test Explainer (Groq):** A lab view that provides simple, jargon-free explanations for requested lab tests in real-time.

### 3. Marketplace & B2B (HeOS) Flow
-   **Provider Onboarding:** A complete, simulated onboarding workflow for Clinics, Laboratories, and Pharmacies to join the healthcare network.
-   **Admin Dashboard:** A dedicated portal for platform administrators to manage the ecosystem.
-   **Ecosystem Fee Management:** A control panel for admins to set and adjust B2B transactional fees for referrals.
-   **Provider Subscription Tiers:** A view for creating and managing the subscription plans offered to providers on the platform.
-   **Transaction Ledger:** A log of all B2B transactions and platform fees, demonstrating the business model.

---

## 🛠️ Technology Stack

-   **Frontend:** React 19, TypeScript, Tailwind CSS (via CDN for rapid prototyping).
-   **Backend (API Server):** Cloudflare Pages Functions, TypeScript.
-   **AI Providers:** `@google/genai` for Gemini, `fetch` API for Groq.
-   **Local Development:** Cloudflare `wrangler` CLI.

---

## 🚀 Getting Started

Follow these steps to run the application locally.

### Prerequisites
-   [Node.js](https://nodejs.org/) (v18 or later)
-   [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/): `npm install -g wrangler`
-   **Google Gemini API Key:** Get one from [Google AI Studio](https://aistudio.google.com/app/apikey).
-   **Groq API Key:** Get one from [GroqCloud](https://console.groq.com/keys).

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd <repository-directory>
```

### Step 2: Configure the Backend Secret (Groq API Key)
The backend function needs your Groq API key to work. You'll set this as a secure secret, which is not stored in your code.

In the project's root directory, run:
```bash
npx wrangler secret put GROQ_API_KEY
```
You will be prompted to paste your Groq API key.

### Step 3: Run the Application Locally
The `wrangler` CLI includes a development server that serves your frontend static files and runs your backend function simultaneously.

In the project's root directory, run:
```bash
npx wrangler pages dev .
```
This command serves the static assets (`index.html`, etc.) in the current directory (`.`) and runs the code in the `functions/` directory as your backend API.

Your application should now be running, typically at **`http://localhost:8788`**.

### Step 4: Configure the Frontend (Gemini API Key)
1.  Open your browser and navigate to the URL from the previous step.
2.  Click the gear icon in the top-right corner of the welcome screen.
3.  The application will prompt you for your **Google Gemini API Key**. Enter it to enable the clinical AI features. This key will be saved in your browser's local storage.

---

## ☁️ Deployment

1.  Connect your repository (e.g., on GitHub) to a **Cloudflare Pages** project.
2.  In your Cloudflare Pages project settings, go to **Settings > Functions**.
3.  Under **Environment variable bindings**, add your `GROQ_API_KEY` secret.
    -   **Variable name:** `GROQ_API_KEY`
    -   **Value:** `your_groq_api_key_here` (Click the "Encrypt" button to keep it secure).
4.  Deploy your project. Cloudflare will automatically build and deploy your site and the backend worker function.

---

## 📄 License
This project is licensed under the MIT License.
