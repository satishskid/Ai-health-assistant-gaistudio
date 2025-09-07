
# Primary Care AI Assistant - Backend API

This backend provides API endpoints for the AI-driven functionalities of the Primary Care Assistant application.

## Prerequisites

- Node.js (v18 or later recommended)
- npm or yarn
- A Google Gemini API Key

## Setup

1.  **Clone the repository (or ensure this `backend` directory is present).**

2.  **Navigate to the `backend` directory:**
    ```bash
    cd backend
    ```

3.  **Install dependencies:**
    ```bash
    npm install
    # or
    # yarn install
    ```

4.  **Set up environment variables:**
    *   Create a `.env` file in the `backend` directory by copying `.env.example`:
        ```bash
        cp .env.example .env
        ```
    *   Edit the `.env` file and add your Google Gemini `API_KEY`.
    *   (Optional) Configure `PORT` and `DATABASE_URL` if needed.

## Running the Server

### Development Mode (with hot-reloading using Nodemon)

```bash
npm run dev
```
The server will typically start on `http://localhost:3001` (or the port specified in your `.env`).

### Production Mode

1.  **Build the TypeScript code:**
    ```bash
    npm run build
    ```
    This will compile the TypeScript files from `src` into JavaScript files in the `dist` directory.

2.  **Start the server:**
    ```bash
    npm start
    ```

## API Structure (Conceptual)

-   **`src/server.ts`**: Main server setup.
-   **`src/routes/`**: API route definitions.
-   **`src/controllers/`**: Request handling logic.
-   **`src/services/`**: Business logic, including interaction with external APIs (like Gemini) and databases.
-   **`src/types.ts`**: Shared TypeScript types and interfaces.
-   **`src/config/`**: Configuration management (e.g., loading environment variables).

## Available API Endpoints (Examples)

-   `POST /api/symptom-checker/initial-assessment`: Initiates a symptom check.
    -   Request Body: `{ symptoms: string, chatHistory: ChatMessage[], patientProfile?: PatientProfile }`
    -   Response: `GeneratedQuestion`
-   `POST /api/symptom-checker/provisional-diagnosis`: Gets a provisional diagnosis.
    -   Request Body: `{ chatHistory: ChatMessage[], patientProfile?: PatientProfile }`
    -   Response: `ProvisionalDiagnosisResult`

(More endpoints will be added for other functionalities like prescription aid, doctor note suggestions, etc.)

## Database (Conceptual)

This example does not include a full database implementation. In a real application, you would:
1.  Choose a database (e.g., PostgreSQL, MongoDB).
2.  Set up connection details in `.env` (`DATABASE_URL`).
3.  Create a `databaseService.ts` to handle database operations (CRUD for patients, episodes, etc.).
4.  Call these database service methods from your controllers.

## Future Enhancements

-   Authentication & Authorization (e.g., API keys for EMRs, JWT for users).
-   Comprehensive input validation.
-   Robust error handling and logging.
-   Database integration for all persistent data.
-   Rate limiting.
-   Testing (unit, integration).
-   FHIR compliance for deeper healthcare interoperability.