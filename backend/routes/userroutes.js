import express from "express";
import { authenticatecookie, authorizeRoles } from "../middlewares/authmiddleware.js";
import { getUserById, getUsers, searchUsers, updateRiskCategory, updateUser, updateUserStatus } from "../controllers/usercontroller.js";
const router=express.Router();
router.get('/',
    authenticatecookie,
    getUsers
  );
  
  /**
   * @route GET /api/users/:id
   * @desc Get a user by ID
   * @access Private (Owner or Admin)
   */
  router.get('/:id',
    authenticatecookie,
   getUserById
  );
  
  /**
   * @route PUT /api/users/:id
   * @desc Update a user
   * @access Private (Owner or Admin)
   */
  router.put('/:id',
    authenticatecookie,
   updateUser
  );
  
  /**
   * @route PATCH /api/users/:id/risk-category
   * @desc Update a user's risk category
   * @access Private (Admin/Compliance)
   */
  router.patch('/:id/risk-category',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
    updateRiskCategory
  );
  
  /**
   * @route GET /api/users/search
   * @desc Search users by name or email
   * @access Private (Admin/Compliance)
   */
  router.get('/search',
    authenticatecookie,
    authorizeRoles(['admin', 'compliance_officer']),
    searchUsers
  );
  
  /**
   * @route PATCH /api/users/:id/status
   * @desc Enable or disable a user
   * @access Private (Admin)
   */
  router.patch('/:id/status',
    authenticatecookie,
    authorizeRoles(['admin']),
    updateUserStatus
  );
  export const userrouter=router
  