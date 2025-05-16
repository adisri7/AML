import express from 'express';
import { authenticatecookie, authorizeRoles } from '../middlewares/authmiddleware.js';
import { getAlertById, getAlerts, getAlertStats, getUserAlerts, reportSAR, updateAlertStatus } from '../controllers/alertcontroller.js';

const router = express.Router();

// Base alerts route
router.get('/',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
    getAlerts
);

// Stats route - must be before /:id route
router.get('/stats',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
    getAlertStats
);

// User alerts route
router.get('/user/:userId',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
    getUserAlerts
);

// Single alert routes
router.get('/:id',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
    getAlertById
);

router.put('/:id',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
    updateAlertStatus
);

// SAR report route
router.post('/sar',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
    reportSAR
);

export const alertrouter=router;