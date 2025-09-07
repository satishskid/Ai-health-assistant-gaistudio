# Product Requirements Document: Primary Care AI Assistant Suite

**Version:** 1.1  
**Date:** 2024-07-24  
**Author:** World-Class Senior Frontend Engineer & AI/UX Expert  
**Status:** In Development

---

## 1. Introduction & Vision

### 1.1 Overview
The Primary Care AI Assistant Suite is a comprehensive digital health platform designed to guide patients from initial symptom assessment to booking and receiving care. It serves as a sophisticated "front door" to healthcare, leveraging a hybrid AI architecture to provide intelligent, empathetic, and efficient assistance. Beyond the patient journey, it establishes a "Healthcare-Ecosystem-as-a-Service" (HeOS) model, creating a B2B marketplace for clinics, labs, and pharmacies to connect and transact.

### 1.2 Problem Statement
Patients often struggle with understanding their symptoms, leading to anxiety and inefficient healthcare navigation (e.g., unnecessary ER visits or delayed care). Clinicians are burdened with extensive administrative tasks and documentation, reducing their time for direct patient interaction. Ancillary providers (labs, pharmacies) operate in silos, lacking streamlined digital workflows.

### 1.3 Vision
To create an intelligent, interconnected healthcare ecosystem that empowers patients with personalized guidance, equips clinicians with powerful AI co-pilots to enhance decision-making and efficiency, and provides a seamless digital marketplace for all healthcare stakeholders.

## 2. Goals & Objectives

| Goal                                         | Key Performance Indicators (KPIs)                                                                       |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Improve Patient Access & Guidance**        | - Reduction in time from symptom onset to booking an appointment.<br>- High user satisfaction scores for the AI symptom checker. |
| **Increase Clinician Efficiency**            | - Reduction in time spent on clinical documentation per patient.<br>- High adoption rate of AI assistant features (DDx, note suggestions). |
| **Establish a B2B Healthcare Ecosystem**     | - Number of providers onboarded to the marketplace.<br>- Volume and value of B2B transactions logged in the ledger. |
| **Ensure a Secure & Trustworthy Experience** | - Zero security incidents related to user API keys.<br>- Positive user feedback on data privacy and control (BYOK model). |

## 3. Target Personas

### 3.1 Priya Patel (The Patient)
-   **Role:** 35-year-old marketing professional.
-   **Behavior:** Tech-savvy, busy, and proactive about her health. Prefers digital solutions over waiting on the phone.
-   **Needs:** A quick, reliable way to understand her symptoms without falling into a "web-search rabbit hole." Wants a streamlined process to find and book care when needed. Values privacy and control over her data.

### 3.2 Dr. Arun Verma (The Clinician)
-   **Role:** 52-year-old General Practitioner with 20+ years of experience.
-   **Behavior:** Cares deeply for his patients but is frustrated by administrative overhead. Open to technology that is intuitive and genuinely saves time.
-   **Needs:** Tools that provide a concise pre-consultation summary. An intelligent assistant that helps draft notes and suggests possibilities without being prescriptive. A way to improve patient education and adherence.

### 3.3 Sunita Rao (The Platform Administrator)
-   **Role:** 45-year-old business manager for the HeOS platform.
-   **Behavior:** Focused on strategic growth, operational efficiency, and profitability of the ecosystem.
-   **Needs:** A centralized dashboard to manage the network. Tools to configure the business model (fees, subscriptions). A clear view of the platform's transactional health.

## 4. Feature Requirements (User Stories)

### Patient-Facing Flow
-   **P-1: Profile Management:** As Priya, I want to create a simple health profile (age, history, habits) so the AI can provide more personalized and accurate guidance.
-   **P-2: Conversational Symptom Check:** As Priya, I want to describe my symptoms in my own words and have an AI ask intelligent, relevant follow-up questions to better understand my situation.
-   **P-3: Provisional Assessment:** As Priya, I want to receive an easy-to-understand summary of my potential condition, so I can make an informed decision without feeling alarmed.
-   **P-4: Clinic Discovery & Booking:** As Priya, I want the system to suggest suitable clinics based on the AI assessment and allow me to book an appointment seamlessly.
-   **P-5: Pre-Consultation Data Upload:** As Priya, I want to upload past test results (as text) before my appointment so my doctor has the full context.
-   **P-6: Interaction History:** As Priya, I want to view a history of my past consultations for my personal records.

### Clinician-Facing Flow (Consultation Hub)
-   **C-1: AI Pre-Consultation Briefing:** As Dr. Verma, I want to see an AI-generated summary of the patient's symptoms, chat history, and provisional diagnosis before I start the consultation.
-   **C-2: AI-Assisted Note Taking:** As Dr. Verma, I want an AI assistant to provide real-time suggestions (autocomplete, keywords) as I type my clinical notes to speed up documentation.
-   **C-3: Differential Diagnosis (DDx) Support:** As Dr. Verma, I want the AI to suggest plausible differential diagnoses based on the available information, with brief rationales to support my clinical reasoning.
-   **C-4: Actionable Plan Suggestions:** As Dr. Verma, after selecting a working diagnosis, I want the AI to suggest common first-line medications and tests to consider for my treatment plan.
-   **C-5: Automated Prescription & Education:** As Dr. Verma, I want to generate a complete prescription from my notes that automatically includes patient-friendly educational content about their medications and tests.

### Ancillary Provider & Marketplace Flow (HeOS)
-   **M-1: Provider Onboarding:** As a clinic/lab/pharmacy owner, I want a simple, step-by-step process to apply and join the HeOS network.
-   **M-2: Pharmacy High-Speed Insights:** As a pharmacist, I want to receive a digital prescription and use a high-speed AI to check for interactions and generate a simplified summary for the patient.
-   **M-3: Lab Test Explainer:** As a lab technician, I want to use a high-speed AI to generate simple, jargon-free explanations of tests for patient inquiries.
-   **A-1: B2B Fee Management:** As Sunita (Admin), I want a control panel to configure the platform fees for B2B referrals (e.g., a fixed fee for a consultation, a percentage-based fee for a lab test). The system must correctly calculate fees based on these settings.
-   **A-2: Subscription Tier Management:** As Sunita (Admin), I want to view and manage the subscription models offered to providers.
-   **A-3: Transaction Ledger:** As Sunita (Admin), I want to view a log of all B2B transactions and the fees generated to monitor the health of the ecosystem. Each log entry must show the transaction type, provider, calculated fee, and the basis for the calculation.

## 5. Architecture & Technology

-   **Frontend:** A single-page application (SPA) built with **React 19** and **TypeScript**, styled with **Tailwind CSS**. It is architected to be a static site with no frontend build step, using ES modules loaded via an import map.
-   **Backend:** A serverless **Cloudflare Function** (`/functions/api/[[path]].ts`) acts as a secure API proxy. This function is deployed as part of a Cloudflare Pages project.
-   **Hybrid AI Strategy:**
    -   **Google Gemini (BYOK):** Used for all core, nuanced clinical reasoning. The user's API key is passed from the frontend (stored in `localStorage`) through the proxy.
    -   **Groq LPU™ (App Key):** Used for high-speed, low-latency tasks (pharmacy/lab insights). The application's API key is stored as a secure secret in the Cloudflare Worker environment.
-   **Data Persistence:** All user-specific data (profile, history, API key) is stored exclusively in the client's browser `localStorage` to maximize privacy and user control. Transactional data for the B2B ledger is also simulated in `localStorage` for demonstration.

## 6. Non-Functional Requirements

| Category              | Requirement                                                                                                                                                             |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Security & Privacy**| - User API keys must **only** be stored client-side in `localStorage`. <br>- The backend proxy must not log any Personally Identifiable Information (PII) or user API keys. <br>- The application's Groq API key must be stored as an encrypted secret in the Cloudflare environment and never exposed to the client. |
| **Performance**       | - Groq-powered features should have a perceived response time of <500ms. <br>- All Gemini API calls must display clear loading indicators to manage user expectation. <br>- The initial application load time should be under 3 seconds on a standard connection. |
| **Usability**         | - The UI must be clean, intuitive, and responsive, working seamlessly on both desktop and mobile devices. <br>- The language used must be clear, empathetic, and jargon-free, especially in patient-facing communication. |
| **Accessibility**     | - The application must be navigable via keyboard. <br>- All interactive elements must have appropriate ARIA attributes. <br>- Color contrast ratios must meet WCAG 2.1 AA standards. |
| **Scalability**       | - The serverless Cloudflare architecture must handle traffic spikes without manual intervention or performance degradation. |

## 7. Future Considerations (Roadmap)

-   **EMR/EHR Integration:** Utilize standards like FHIR to connect directly with existing clinical systems.
-   **True Voice-to-Text Input:** Fully implement microphone input for symptom description.
-   **Real-time Insurance Verification:** Integrate with insurance providers for eligibility checks.
-   **Patient-Initiated Refill Requests:** Allow patients to request prescription refills through the platform, generating a B2B transaction.
-   **Advanced Analytics Dashboards:** Provide providers and admins with detailed insights into platform usage and trends.

## 8. Out of Scope for Version 1.0

-   **Providing Definitive Medical Diagnoses:** The tool is an assistant and must always direct users to consult a qualified healthcare professional. Clear disclaimers are mandatory.
-   **Handling Medical Emergencies:** The application will explicitly state it is not for emergency use and will direct users to emergency services.
-   **Real-time Video/Telehealth Consultations.**
-   **Insurance Claim Processing and Billing.**
-   **Storing PII or PHI on any backend server.**
