// Backend types can initially mirror frontend types for data passed through the API.
// Over time, they might diverge based on backend-specific needs or data transformations.

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  text: string;
  timestamp: Date;
  isMetaSuggestion?: boolean;
}

export interface PatientProfile {
  id?: string; // Add patient ID for database
  name?: string;
  age?: string;
  medicalHistory?: string;
  habits?: string;
  // Add other EMR/HIS relevant fields if necessary
  // e.g., contactInfo, insuranceDetails etc.
}

export interface Clinic {
  id: string;
  name: string;
  address: string;
  specialty: string;
  distance?: string; // May not be relevant for pure API
  waitTime?: string;  // May not be relevant for pure API
  rating?: number;    // May not be relevant for pure API
  acceptsProvisionalCondition?: (condition: string | null) => boolean; // This logic might move
  doctorName?: string;
  clinicLicense?: string;
}

export interface Appointment {
  id?: string; // Add appointment ID for database
  clinicId: string; // Reference to Clinic
  patientId: string; // Reference to Patient
  dateTime: Date;
  patientSymptomsSummary: string; // Store a summary
  provisionalDiagnosisSummary: string | null;
  // chatHistoryId?: string; // Potentially link to a stored chat history document
}

export interface Medication {
  name: string;
  dosage: string;
  instructions: string;
  education?: string; // Education might be generated on demand or stored
  adherenceTips?: string;
}

export interface TestRecommendation {
  name: string;
  reason: string;
  education?: string; // Education might be generated on demand or stored
}

export interface Prescription {
  id?: string; // Add prescription ID for database
  appointmentId: string; // Reference to Appointment
  medications: Medication[];
  tests: TestRecommendation[];
  generalAdvice: string;
  doctorNotes?: string;
  doctorName?: string;
  clinicAddress?: string;
  clinicLicense?: string;
  issuedDate: Date;
}

export interface ProvisionalDiagnosisResult {
  condition: string | null;
  confidence?: string;
  summaryForPatient: string; // This is for patient display; API might return more raw data for EMR
  nextSteps?: string;
  // For EMRs, you might add:
  // potentialIcd10Codes?: string[];
  // rationaleForSystem?: string;
}

export interface MetaSymptomQuestion {
  prompt: string;
  options: string[];
}

export interface GeneratedQuestion {
  question: string;
  isFinal?: boolean;
  metaSymptomQuestions?: MetaSymptomQuestion[];
}

export interface Episode {
  id: string; // Kept from frontend, good for DB primary key
  patientId: string; // Link to PatientProfile
  date: string; // ISO string
  initialSymptomsSummary: string;
  provisionalDiagnosisSummary: string;
  clinicId?: string; // Link to Clinic
  appointmentId?: string; // Link to Appointment
  prescriptionId?: string; // Link to Prescription
  // Consider storing the full chat log separately if needed for audit/review
  // chatLogId?: string;
}

// For Doctor's AI Assistance (can remain similar)
export interface DoctorNoteSuggestion {
  suggestion: string;
  type: 'autocomplete' | 'meta-finding';
}

export interface DDxItem {
  condition: string;
  rationale: string;
  // For EMR: icd10Code?: string;
}

export interface DDxActionSuggestedMedication {
  name: string;
  typicalDosage: string;
  typicalInstructions: string;
  // For EMR: drugBankId?: string; routeOfAdministration?: string;
}

export interface DDxActionSuggestedTest {
  name: string;
  reason: string;
  // For EMR: loincCode?: string; cptCode?: string;
}
export interface DDxActionSuggestion {
  suggestedMedications: DDxActionSuggestedMedication[];
  suggestedTests: DDxActionSuggestedTest[];
}

// API Specific Request/Response types (examples)
export interface InitialAssessmentRequest {
  symptoms: string;
  chatHistory?: ChatMessage[]; // Optional: if continuing a session
  patientProfile?: PatientProfile; // Context
}

export interface ProvisionalDiagnosisRequest {
  chatHistory: ChatMessage[];
  patientProfile?: PatientProfile;
}

export interface GenerateDoctorNotesRequest {
    symptoms: string;
    provisionalDiagnosis: string;
    patientProfile?: PatientProfile;
    testResultsSummary?: string | null;
}

export interface GeneratePrescriptionRequest {
    provisionalDiagnosis: string;
    doctorSummaryForPrescription: string;
    doctorName?: string;
    clinicAddress?: string;
    clinicLicense?: string;
    patientId?: string; // For linking in DB
    appointmentId?: string; // For linking in DB
}

export interface SuggestTestsRequest {
    provisionalCondition: string;
}

export interface RefineDiagnosisRequest {
    provisionalDiagnosis: string;
    testResultsSummary: string;
    patientProfile?: PatientProfile;
}

export interface PrescriptionKeywordsRequest {
    provisionalDiagnosis: string;
    currentDoctorSummary: string;
}

export interface DoctorNoteSuggestionsRequest {
    currentNote: string;
    provisionalDiagnosis: string;
    patientProfile?: PatientProfile;
}

export interface DifferentialDiagnosesRequest {
    patientSymptoms: string;
    provisionalDiagnosis: string;
    doctorInitialNotes: string;
    patientProfile?: PatientProfile;
}

export interface SuggestActionsForDDxRequest {
    selectedDDx: string;
    patientProfile?: PatientProfile;
}