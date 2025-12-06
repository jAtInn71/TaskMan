const express = require('express');
const router = express.Router();
const {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect, requireRole } = require('../middleware/auth');
const {
  validate,
  createProjectSchema,
  updateProjectSchema,
} = require('../middleware/validate');

router
  .route('/')
  .get(protect, getProjects)
  .post(
    protect,
    requireRole(['manager', 'admin']),
    validate(createProjectSchema),
    createProject
  );

router
  .route('/:id')
  .get(protect, getProject)
  .put(protect, validate(updateProjectSchema), updateProject)
  .delete(protect, requireRole(['admin']), deleteProject);

module.exports = router;
