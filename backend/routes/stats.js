const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const Bookmark = require('../models/Bookmark');
const Course = require('../models/Course');
const auth = require('../middleware/auth');

// GET /api/stats - Get user learning stats (protected)
router.get('/', auth, async (req, res) => {
    try {
        // Get all progress for user
        const progress = await Progress.find({ userId: req.user.id });

        // Get all bookmarks
        const bookmarks = await Bookmark.find({ userId: req.user.id });

        // Get all courses count
        const totalCourses = await Course.countDocuments();

        // Calculate stats
        const completedCourses = progress.filter(p => p.completed).length;
        const inProgressCourses = progress.filter(p => !p.completed && p.watchedTime > 0).length;

        // Calculate total watch time (in minutes)
        const totalWatchTime = progress.reduce((acc, p) => acc + (p.watchedTime || 0), 0);
        const totalWatchTimeMinutes = Math.round(totalWatchTime / 60);

        // Get courses with progress (for "My Learning")
        const coursesInProgress = await Promise.all(
            progress
                .filter(p => !p.completed && p.watchedTime > 0)
                .map(async (p) => {
                    const course = await Course.findById(p.courseId);
                    if (course) {
                        return {
                            ...course.toObject(),
                            progress: p
                        };
                    }
                    return null;
                })
        );

        const completedCourseDetails = await Promise.all(
            progress
                .filter(p => p.completed)
                .map(async (p) => {
                    const course = await Course.findById(p.courseId);
                    if (course) {
                        return {
                            ...course.toObject(),
                            progress: p
                        };
                    }
                    return null;
                })
        );

        res.json({
            stats: {
                totalCourses,
                completedCourses,
                inProgressCourses,
                bookmarksCount: bookmarks.length,
                totalWatchTime: totalWatchTimeMinutes
            },
            coursesInProgress: coursesInProgress.filter(c => c !== null),
            completedCourses: completedCourseDetails.filter(c => c !== null)
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
