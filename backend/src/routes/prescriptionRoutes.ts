
import { Router } from 'express';
import * as symptomCheckerController from '../controllers/symptomCheckerController'; // Assuming prescription generation is in the same controller for now

const router = Router();

// Route for generating a full prescription with educational content
// fix: Cast handler to 'any' to resolve TypeScript overload error.
router.post('/generate-full', symptomCheckerController.handleGeneratePrescriptionWithEducation as any);

// Potentially other prescription related routes:
// router.get('/:prescriptionId', prescriptionController.getPrescriptionById);
// router.put('/:prescriptionId/update', prescriptionController.updatePrescription);

export default router;