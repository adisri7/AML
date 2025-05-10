import express from 'express';
import { authenticatecookie, authorizeRoles } from '../middlewares/authmiddleware.js';
import { getAlertById, getAlerts, getAlertStats, getUserAlerts, reportSAR, updateAlertStatus } from '../controllers/alertcontroller.js';
const router=express.Router();
router.get('/',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
   getAlerts
  );
  router.get('/:id',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
   getAlertById
  );
  router.patch('/:id/status',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
   updateAlertStatus
  );
  router.post('/report-sar',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
    reportSAR
  );
  /**
 * @route GET /api/alerts/stats
 * @desc Get alert statistics
 * @access Private (Admin/Compliance)
 */
router.get('/stats',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
    getAlertStats
  );
  
  /**
   * @route GET /api/alerts/user/:userId
   * @desc Get alerts related to a specific user
   * @access Private (Admin/Compliance)
   */
  router.get('/user/:userId',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
    getUserAlerts
  );
  export const alertrouter=router;