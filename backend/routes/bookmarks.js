const express = require('express');
const router = express.Router();
const Bookmark = require('../models/Bookmark');
const Course = require('../models/Course');
const Progress = require('../models/Progress');
const auth = require('../middleware/auth');

// POST /api/bookmarks - Add bookmark (protected)
router.post('/', auth, async (req, res) => {
    try {
        const { courseId } = req.body;

        if (!courseId) {
            return res.status(400).json({ message: 'Please provide courseId' });
        }

        // Check if already bookmarked
        const existing = await Bookmark.findOne({
            userId: req.user.id,
            courseId
        });

        if (existing) {
            return res.status(400).json({ message: 'Course already bookmarked' });
        }

        const bookmark = new Bookmark({
            userId: req.user.id,
            courseId
        });

        await bookmark.save();
        res.status(201).json({ message: 'Course bookmarked successfully' });
    } catch (error) {
        console.error('Add bookmark error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/bookmarks/:courseId - Remove bookmark (protected)
router.delete('/:courseId', auth, async (req, res) => {
    try {
        const { courseId } = req.params;

        await Bookmark.findOneAndDelete({
            userId: req.user.id,
            courseId
        });

        res.json({ message: 'Bookmark removed successfully' });
    } catch (error) {
        console.error('Remove bookmark error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/bookmarks - Get all bookmarks with course details (protected)
router.get('/', auth, async (req, res) => {
    try {
        const bookmarks = await Bookmark.find({ userId: req.user.id })
            .populate('courseId')
            .sort({ createdAt: -1 });

        // Filter out any null courseIds (deleted courses)
        const validBookmarks = bookmarks.filter(b => b.courseId);

        res.json(validBookmarks.map(b => b.courseId));
    } catch (error) {
        console.error('Get bookmarks error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/bookmarks/check/:courseId - Check if course is bookmarked (protected)
router.get('/check/:courseId', auth, async (req, res) => {
    try {
        const { courseId } = req.params;

        const bookmark = await Bookmark.findOne({
            userId: req.user.id,
            courseId
        });

        res.json({ isBookmarked: !!bookmark });
    } catch (error) {
        console.error('Check bookmark error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
