const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const Progress = require('../models/Progress');
const Course = require('../models/Course');
const User = require('../models/User');
const auth = require('../middleware/auth');

// GET /api/certificate/:courseId - Generate and download certificate (protected)
router.get('/:courseId', auth, async (req, res) => {
    try {
        const { courseId } = req.params;

        // Find progress
        const progress = await Progress.findOne({
            userId: req.user.id,
            courseId
        });

        if (!progress || !progress.completed) {
            return res.status(400).json({ message: 'Course not completed yet' });
        }

        // Get course details
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Get user details
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Create PDF document
        const doc = new PDFDocument({
            layout: 'landscape',
            size: 'A4'
        });

        // Set response headers for file download
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=certificate-${courseId}.pdf`);

        // Pipe PDF to response
        doc.pipe(res);

        // Add certificate design
        // Border
        doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40)
            .stroke('#4a90d9');

        doc.rect(25, 25, doc.page.width - 50, doc.page.height - 50)
            .stroke('#357abd');

        // Header
        doc.fontSize(40)
            .fillColor('#4a90d9')
            .text('CERTIFICATE', 0, 80, { align: 'center' });

        doc.fontSize(20)
            .fillColor('#666666')
            .text('OF COMPLETION', 0, 130, { align: 'center' });

        // Decorative line
        doc.moveTo(150, 170)
            .lineTo(doc.page.width - 150, 170)
            .lineWidth(2)
            .stroke('#4a90d9');

        // "This is to certify that"
        doc.fontSize(16)
            .fillColor('#333333')
            .text('This is to certify that', 0, 200, { align: 'center' });

        // User name
        doc.fontSize(32)
            .fillColor('#4a90d9')
            .text(user.name, 0, 240, { align: 'center' });

        // "has successfully completed"
        doc.fontSize(16)
            .fillColor('#333333')
            .text('has successfully completed the course', 0, 300, { align: 'center' });

        // Course name
        doc.fontSize(24)
            .fillColor('#333333')
            .text(course.title, 0, 340, { align: 'center' });

        // Date
        const completionDate = new Date(progress.updatedAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        doc.fontSize(14)
            .fillColor('#666666')
            .text(`Completed on ${completionDate}`, 0, 400, { align: 'center' });

        // Footer
        doc.fontSize(12)
            .fillColor('#999999')
            .text('Learning Platform', 0, doc.page.height - 60, { align: 'center' });

        // Finalize PDF
        doc.end();

    } catch (error) {
        console.error('Certificate error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
