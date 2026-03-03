const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const auth = require('../middleware/auth');

// POST /api/courses - Add a new course (protected)
router.post('/', auth, async (req, res) => {
    try {
        const { title, description, thumbnail, videoUrl, category, instructor, duration, level, lessonsCount } = req.body;

        // Validate input
        if (!title || !description || !thumbnail || !videoUrl || !category) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        // Create new course
        const course = new Course({
            title,
            description,
            thumbnail,
            videoUrl,
            category,
            instructor: instructor || 'Expert Instructor',
            duration: duration || '1h 30m',
            level: level || 'Beginner',
            lessonsCount: lessonsCount || 10,
            createdBy: req.user.id
        });

        await course.save();

        res.status(201).json(course);
    } catch (error) {
        console.error('Create course error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/courses - Get all courses (protected)
// GET /api/courses?q=courseName - Search courses by title (protected)
// GET /api/courses?category=Programming - Filter by category (protected)
router.get('/', auth, async (req, res) => {
    try {
        const { q, category, level } = req.query;
        let query = {};

        // If search query exists, filter by title
        if (q) {
            query.title = { $regex: q, $options: 'i' };
        }

        // If category exists and is not 'All', filter by category
        if (category && category !== 'All') {
            query.category = category;
        }

        // If level exists and is not 'All', filter by level
        if (level && level !== 'All') {
            query.level = level;
        }

        const courses = await Course.find(query).sort({ createdAt: -1 });
        res.json(courses);
    } catch (error) {
        console.error('Get courses error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/courses/featured - Get featured courses (protected)
router.get('/featured', auth, async (req, res) => {
    try {
        const courses = await Course.find({ isFeatured: true }).limit(6).sort({ rating: -1 });
        res.json(courses);
    } catch (error) {
        console.error('Get featured courses error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/courses/categories - Get all categories (protected)
router.get('/categories', auth, async (req, res) => {
    try {
        const categories = await Course.distinct('category');
        res.json(categories);
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/courses/:id - Get single course (protected)
router.get('/:id', auth, async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        res.json(course);
    } catch (error) {
        console.error('Get course error:', error);
        if (error.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Course not found' });
        }
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
