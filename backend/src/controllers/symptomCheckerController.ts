import { type RequestHandler } from 'express';
import * as aiService from '../services/geminiService';
import { 
    InitialAssessmentRequest, 
    ProvisionalDiagnosisRequest, 
    PatientProfile, 
    GenerateDoctorNotesRequest, 
    GeneratePrescriptionRequest, 
    GeneratedQuestion, 
    ProvisionalDiagnosisResult, 
    Prescription,
    ChatMessage,
    SuggestTestsRequest,
    RefineDiagnosisRequest,
    PrescriptionKeywordsRequest,
    DoctorNoteSuggestionsRequest,
    DifferentialDiagnosesRequest,
    SuggestActionsForDDxRequest,
    DoctorNoteSuggestion,
    DDxItem,
    DDxActionSuggestion
} from '../types';
import { type ParsedQs } from 'qs';


// --- Database Service Placeholder ---
// In a real app, you'd have a database service to fetch/save patient profiles, episodes, etc.
// For example:
// import * as dbService from '../services/databaseService';

const getPatientProfileForRequest = async (profileData?: PatientProfile): Promise<PatientProfile | undefined> => {
    if (!profileData) return undefined;
    // If profileData contains an ID, you might fetch the full profile from DB
    // if (profileData.id) {
    //   return await dbService.getPatientById(profileData.id);
    // }
    // For now, just use the provided profile data directly
    return profileData;
}

// fix: Correctly typed handler using express.RequestHandler to resolve property errors.
export const handleInitialAssessment: RequestHandler = async (
  req, 
  res
) => {
  try {
    const { symptoms, chatHistory = [], patientProfile: patientProfileInput } = req.body as InitialAssessmentRequest;

    if (!symptoms) {
      return res.status(400).json({ error: "Symptom text is required." });
    }

    const patientProfile = await getPatientProfileForRequest(patientProfileInput);

    const result = await aiService.getInitialAssessmentAndQuestion(symptoms, chatHistory as ChatMessage[], patientProfile); // Cast chatHistory if needed by service
    
    if (result) {
      // Here, you might also save the initial interaction or chat message to a database
      // await dbService.logInteractionStart(patientProfile?.id, symptoms);
      res.status(200).json(result);
    } else {
      res.status(500).json({ error: "Failed to get initial assessment from AI service." });
    }
  } catch (error) {
    console.error("Error in handleInitialAssessment:", error);
    res.status(500).json({ error: "An internal server error occurred." });
  }
};

// fix: Correctly typed handler using express.RequestHandler to resolve property errors.
export const handleProvisionalDiagnosis: RequestHandler = async (
  req, 
  res
) => {
  try {
    const { chatHistory, patientProfile: patientProfileInput } = req.body as ProvisionalDiagnosisRequest;

    if (!chatHistory || chatHistory.length === 0) {
      return res.status(400).json({ error: "Chat history is required." });
    }

    const patientProfile = await getPatientProfileForRequest(patientProfileInput);

    const result = await aiService.getProvisionalDiagnosis(chatHistory as ChatMessage[], patientProfile); // Cast chatHistory

    if (result) {
      // Here, you might save the provisional diagnosis as part of an ongoing episode in the DB
      // await dbService.updateEpisodeWithDiagnosis(chatHistory.sessionId, result, patientProfile?.id);
      res.status(200).json(result);
    } else {
      res.status(500).json({ error: "Failed to get provisional diagnosis from AI service." });
    }
  } catch (error) {
    console.error("Error in handleProvisionalDiagnosis:", error);
    res.status(500).json({ error: "An internal server error occurred." });
  }
};

// fix: Correctly typed handler using express.RequestHandler to resolve property errors.
export const handleGenerateDoctorNotes: RequestHandler = async (
  req, 
  res
) => {
  try {
    const { symptoms, provisionalDiagnosis, patientProfile: patientProfileInput, testResultsSummary } = req.body as GenerateDoctorNotesRequest; 

    if (!symptoms || !provisionalDiagnosis) {
      return res.status(400).json({ error: "Symptoms and provisional diagnosis are required." });
    }
    
    const patientProfile = await getPatientProfileForRequest(patientProfileInput);

    const notes = await aiService.generateDoctorNotes(symptoms, provisionalDiagnosis, patientProfile, testResultsSummary);
    if (notes !== null) { // Check for null specifically, as empty string might be a valid note
      res.status(200).type('text/plain').send(notes);
    } else {
      res.status(500).json({ error: "Failed to generate doctor notes." });
    }
  } catch (error) {
    console.error("Error in handleGenerateDoctorNotes:", error);
    res.status(500).json({ error: "An internal server error occurred." });
  }
};

// fix: Correctly typed handler using express.RequestHandler to resolve property errors.
export const handleGeneratePrescriptionWithEducation: RequestHandler = async (
  req, 
  res
) => {
    try {
        const { 
            provisionalDiagnosis, 
            doctorSummaryForPrescription, 
            doctorName, 
            clinicAddress, 
            clinicLicense,
            // patientId, // You'd get these for DB operations
            // appointmentId 
        } = req.body as GeneratePrescriptionRequest; 

        if (!provisionalDiagnosis || !doctorSummaryForPrescription) {
            return res.status(400).json({ error: "Provisional diagnosis and doctor's summary are required." });
        }

        const prescription = await aiService.generatePrescriptionWithEducation(
            provisionalDiagnosis,
            doctorSummaryForPrescription,
            doctorName,
            clinicAddress,
            clinicLicense
        );

        if (prescription) {
            // Here you would save the prescription to the database, linking it to patientId and appointmentId
            // const savedPrescription = await dbService.savePrescription({ ...prescription, patientId, appointmentId });
            // res.status(201).json(savedPrescription); // Respond with the saved (and potentially ID'd) prescription
            res.status(200).json(prescription); // For now, just return the generated one
        } else {
            res.status(500).json({ error: "Failed to generate prescription." });
        }
    } catch (error) {
        console.error("Error in handleGeneratePrescriptionWithEducation:", error);
        res.status(500).json({ error: "An internal server error occurred." });
    }
};

// fix: Correctly typed handler using express.RequestHandler to resolve property errors.
export const handleSuggestTests: RequestHandler = async (
    req,
    res
) => {
    try {
        const { provisionalCondition } = req.body as SuggestTestsRequest;
        if (!provisionalCondition) {
            return res.status(400).json({ error: "Provisional condition is required." });
        }
        const result = await aiService.suggestTestsBasedOnCondition(provisionalCondition);
        res.status(200).json(result || []);
    } catch (error) {
        console.error("Error in handleSuggestTests:", error);
        res.status(500).json({ error: "An internal server error occurred." });
    }
};

// fix: Correctly typed handler using express.RequestHandler to resolve property errors.
export const handleRefineDiagnosis: RequestHandler = async (
    req,
    res
) => {
    try {
        const { provisionalDiagnosis, testResultsSummary, patientProfile: patientProfileInput } = req.body as RefineDiagnosisRequest;
        if (!provisionalDiagnosis || !testResultsSummary) {
            return res.status(400).json({ error: "Provisional diagnosis and test results are required." });
        }
        const patientProfile = await getPatientProfileForRequest(patientProfileInput);
        const result = await aiService.refineDiagnosisWithTestResults(provisionalDiagnosis, testResultsSummary, patientProfile);
        if (result) {
            res.status(200).json(result);
        } else {
            res.status(500).json({ error: "Failed to refine diagnosis." });
        }
    } catch (error) {
        console.error("Error in handleRefineDiagnosis:", error);
        res.status(500).json({ error: "An internal server error occurred." });
    }
};

// fix: Correctly typed handler using express.RequestHandler to resolve property errors.
export const handleGeneratePrescriptionKeywords: RequestHandler = async (
    req,
    res
) => {
    try {
        const { provisionalDiagnosis, currentDoctorSummary } = req.body as PrescriptionKeywordsRequest;
        if (!provisionalDiagnosis || !currentDoctorSummary) {
            return res.status(400).json({ error: "Provisional diagnosis and doctor summary are required." });
        }
        const result = await aiService.generatePrescriptionKeywords(provisionalDiagnosis, currentDoctorSummary);
        res.status(200).json(result || []);
    } catch (error) {
        console.error("Error in handleGeneratePrescriptionKeywords:", error);
        res.status(500).json({ error: "An internal server error occurred." });
    }
};

// fix: Correctly typed handler using express.RequestHandler to resolve property errors.
export const handleGenerateDoctorNoteSuggestions: RequestHandler = async (
    req,
    res
) => {
    try {
        const { currentNote, provisionalDiagnosis, patientProfile: patientProfileInput } = req.body as DoctorNoteSuggestionsRequest;
        if (currentNote === undefined || !provisionalDiagnosis) {
            return res.status(400).json({ error: "Current note and provisional diagnosis are required." });
        }
        const patientProfile = await getPatientProfileForRequest(patientProfileInput);
        const result = await aiService.generateDoctorNoteSuggestions(currentNote, provisionalDiagnosis, patientProfile);
        res.status(200).json(result || []);
    } catch (error) {
        console.error("Error in handleGenerateDoctorNoteSuggestions:", error);
        res.status(500).json({ error: "An internal server error occurred." });
    }
};

// fix: Correctly typed handler using express.RequestHandler to resolve property errors.
export const handleGenerateDifferentialDiagnoses: RequestHandler = async (
    req,
    res
) => {
    try {
        const { patientSymptoms, provisionalDiagnosis, doctorInitialNotes, patientProfile: patientProfileInput } = req.body as DifferentialDiagnosesRequest;
        if (!patientSymptoms || !provisionalDiagnosis || !doctorInitialNotes) {
            return res.status(400).json({ error: "Patient symptoms, provisional diagnosis, and doctor notes are required." });
        }
        const patientProfile = await getPatientProfileForRequest(patientProfileInput);
        const result = await aiService.generateDifferentialDiagnoses(patientSymptoms, provisionalDiagnosis, doctorInitialNotes, patientProfile);
        res.status(200).json(result || []);
    } catch (error) {
        console.error("Error in handleGenerateDifferentialDiagnoses:", error);
        res.status(500).json({ error: "An internal server error occurred." });
    }
};

// fix: Correctly typed handler using express.RequestHandler to resolve property errors.
export const handleSuggestActionsForDDx: RequestHandler = async (
    req,
    res
) => {
    try {
        const { selectedDDx, patientProfile: patientProfileInput } = req.body as SuggestActionsForDDxRequest;
        if (!selectedDDx) {
            return res.status(400).json({ error: "A selected DDx is required." });
        }
        const patientProfile = await getPatientProfileForRequest(patientProfileInput);
        const result = await aiService.suggestActionsForDDx(selectedDDx, patientProfile);
        if (result) {
            res.status(200).json(result);
        } else {
            res.status(500).json({ error: "Failed to suggest actions for DDx." });
        }
    } catch (error) {
        console.error("Error in handleSuggestActionsForDDx:", error);
        res.status(500).json({ error: "An internal server error occurred." });
    }
};
