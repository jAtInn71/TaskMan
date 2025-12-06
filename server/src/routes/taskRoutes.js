const express = require('express');
const router = express.Router();
const {
  getTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  addComment,
  uploadAttachment,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const {
  validate,
  createTaskSchema,
  updateTaskSchema,
  createCommentSchema,
} = require('../middleware/validate');
const { upload, handleUploadError } = require('../middleware/upload');

// Tasks within a project
router
  .route('/projects/:projectId/tasks')
  .get(protect, getTasks)
  .post(protect, validate(createTaskSchema), createTask);

// Individual task operations
router
  .route('/tasks/:id')
  .get(protect, getTask)
  .put(protect, validate(updateTaskSchema), updateTask)
  .delete(protect, deleteTask);

// Comments
router
  .route('/tasks/:id/comments')
  .post(protect, validate(createCommentSchema), addComment);

// Attachments
router
  .route('/tasks/:id/attachments')
  .post(protect, upload.single('file'), handleUploadError, uploadAttachment);

module.exports = router;
