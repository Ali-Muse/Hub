import express from 'express';
import { body } from 'express-validator';
import { 
  getAllCourses, 
  getCourseById, 
  createCourse, 
  updateCourse, 
  deleteCourse,
  addVideoToCourse,
  updateVideoInCourse,
  deleteVideoFromCourse,
  reorderVideos,
  addMultipleVideos
} from '../controllers/course.controller.js';
import { authenticateToken, isAdmin } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Course Routes
router.get('/', getAllCourses);
router.get('/:id', getCourseById);
router.post('/', authenticateToken, isAdmin, [
  body('name').notEmpty().withMessage('Course name is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('price').isNumeric().withMessage('Price must be a number'),
  body('instructor').notEmpty().withMessage('Instructor is required'),
  body('duration').notEmpty().withMessage('Duration is required'),
  body('level').isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid level'),
  body('category').notEmpty().withMessage('Category is required')
], createCourse);

router.put('/:id', authenticateToken, isAdmin, updateCourse);
router.delete('/:id', authenticateToken, isAdmin, deleteCourse);

// Video Management Routes
router.post('/:id/videos', authenticateToken, isAdmin, [
  body('title').notEmpty().withMessage('Video title is required'),
  body('url').notEmpty().withMessage('Video URL is required'),
  body('duration').optional(),
  body('order').optional().isNumeric().withMessage('Order must be a number')
], addVideoToCourse);

router.post('/:id/videos/multiple', authenticateToken, isAdmin, [
  body('videos').isArray().withMessage('Videos must be an array'),
  body('videos.*.title').notEmpty().withMessage('Video title is required'),
  body('videos.*.url').notEmpty().withMessage('Video URL is required'),
  body('videos.*.duration').optional()
], addMultipleVideos);

router.put('/:courseId/videos/:videoId', authenticateToken, isAdmin, [
  body('title').optional(),
  body('url').optional(),
  body('duration').optional(),
  body('order').optional().isNumeric().withMessage('Order must be a number')
], updateVideoInCourse);

router.delete('/:courseId/videos/:videoId', authenticateToken, isAdmin, deleteVideoFromCourse);

router.put('/:id/videos/reorder', authenticateToken, isAdmin, [
  body('videoIds').isArray().withMessage('Video IDs must be an array')
], reorderVideos);

export default router;