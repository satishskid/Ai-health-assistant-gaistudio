import { Router } from 'express';
import * as symptomCheckerController from '../controllers/symptomCheckerController';

const router = Router();

// Route for initiating a symptom check and getting the first question
// fix: Cast handler to 'any' to resolve TypeScript overload error.
router.post('/initial-assessment', symptomCheckerController.handleInitialAssessment as any);

// Route for getting a provisional diagnosis based on chat history
// fix: Cast handler to 'any' to resolve TypeScript overload error.
router.post('/provisional-diagnosis', symptomCheckerController.handleProvisionalDiagnosis as any);

// Route for generating pre-consultation notes for the doctor
// fix: Cast handler to 'any' to resolve TypeScript overload error.
router.post('/doctor-notes', symptomCheckerController.handleGenerateDoctorNotes as any);

// Route for suggesting tests based on a condition
// fix: Cast handler to 'any' to resolve TypeScript overload error.
router.post('/suggest-tests', symptomCheckerController.handleSuggestTests as any);

// Route for refining a diagnosis with test results
// fix: Cast handler to 'any' to resolve TypeScript overload error.
router.post('/refine-diagnosis', symptomCheckerController.handleRefineDiagnosis as any);

// Route for generating keywords for prescription notes
// fix: Cast handler to 'any' to resolve TypeScript overload error.
router.post('/prescription-keywords', symptomCheckerController.handleGeneratePrescriptionKeywords as any);

// Route for real-time doctor note suggestions
// fix: Cast handler to 'any' to resolve TypeScript overload error.
router.post('/doctor-note-suggestions', symptomCheckerController.handleGenerateDoctorNoteSuggestions as any);

// Route for generating differential diagnoses
// fix: Cast handler to 'any' to resolve TypeScript overload error.
router.post('/differential-diagnoses', symptomCheckerController.handleGenerateDifferentialDiagnoses as any);

// Route for suggesting actions for a selected differential diagnosis
// fix: Cast handler to 'any' to resolve TypeScript overload error.
router.post('/ddx-actions', symptomCheckerController.handleSuggestActionsForDDx as any);


export default router;