import express from 'express';
import { multer1 } from '../middlewares/multerconfig.js';
import { authenticatecookie, authorizeRoles } from '../middlewares/authmiddleware.js';
import { getBlockchainVerificationStatus, getDocument, getkycstatus, getPendingVerifications, submitKyc, verifyKyc, getAllVerifications } from '../controllers/kyccontroller.js';
const router=express.Router();
router.get('/status/:userId',authenticatecookie,getkycstatus);
router.post('/submit',authenticatecookie,multer1.fields([
    { name: 'idDocument', maxCount: 1 },
    { name: 'addressProof', maxCount: 1 },
    { name: 'selfie', maxCount: 1 }
]),submitKyc);
router.get('/pending-verifications',authenticatecookie,authorizeRoles(['admin', 'compliance_officer']),getPendingVerifications);
router.post('/verify/:id',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
   verifyKyc
  );
  router.get('/document/:id/:type',
    authenticatecookie,
    getDocument
  );
  router.get('/blockchain-status/:userId',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
   getBlockchainVerificationStatus
  );
  router.get('/all-verifications',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
    getAllVerifications
  );
  export const kycrouter=router;
  