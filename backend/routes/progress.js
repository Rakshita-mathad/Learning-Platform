const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const auth = require('../middleware/auth');

// POST /api/progress/save - Save video progress (protected)
router.post('/save', auth, async (req, res) => {
    try {
        const { courseId, watchedTime, completed } = req.body;

        // Validate input
        if (!courseId || watchedTime === undefined) {
            return res.status(400).json({ message: 'Please provide courseId and watchedTime' });
        }

        // Find existing progress or create new
        let progress = await Progress.findOne({
            userId: req.user.id,
            courseId
        });

        if (progress) {
            // Update existing progress
            progress.watchedTime = watchedTime;
            if (completed !== undefined) {
                progress.completed = completed;
            }
        } else {
            // Create new progress
            progress = new Progress({
                userId: req.user.id,
                courseId,
                watchedTime,
                completed: completed || false
            });
        }

        await progress.save();

        res.json(progress);
    } catch (error) {
        console.error('Save progress error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/progress/:courseId - Get progress for a course (protected)
router.get('/:courseId', auth, async (req, res) => {
    try {
        const { courseId } = req.params;

        const progress = await Progress.findOne({
            userId: req.user.id,
            courseId
        });

        if (!progress) {
            return res.json({
                watchedTime: 0,
                completed: false
            });
        }

        res.json(progress);
    } catch (error) {
        console.error('Get progress error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
