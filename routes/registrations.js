const express = require('express');
const db = require('../database/connection');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Register for an event
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { eventId } = req.body;
        const userId = req.user.user_id;
        
        if (!eventId) {
            return res.status(400).json({ error: 'Event ID is required' });
        }
        
        // Check if event exists and is published
        const [events] = await db.execute('SELECT * FROM Events WHERE event_id = ? AND status = "published"', [eventId]);
        if (events.length === 0) {
            return res.status(404).json({ error: 'Event not found or not available for registration' });
        }
        
        const event = events[0];
        
        // Check registration deadline
        if (new Date() > new Date(event.registration_deadline)) {
            return res.status(400).json({ error: 'Registration deadline has passed' });
        }
        
        // Check if user is already registered
        const [existingRegistrations] = await db.execute(
            'SELECT * FROM Registrations WHERE user_id = ? AND event_id = ?',
            [userId, eventId]
        );
        
        if (existingRegistrations.length > 0) {
            return res.status(400).json({ error: 'You are already registered for this event' });
        }
        
        // Check capacity
        const [registrations] = await db.execute(
            'SELECT COUNT(*) as count FROM Registrations WHERE event_id = ?',
            [eventId]
        );
        
        if (registrations[0].count >= event.max_participants) {
            return res.status(400).json({ error: 'Event is full' });
        }
        
        // Register user
        const [result] = await db.execute(`
            INSERT INTO Registrations (user_id, event_id, payment_status)
            VALUES (?, ?, ?)
        `, [userId, eventId, event.registration_fee > 0 ? 'pending' : 'paid']);
        
        res.status(201).json({ 
            message: 'Registration successful',
            registrationId: result.insertId,
            paymentRequired: event.registration_fee > 0,
            amount: event.registration_fee
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Cancel registration
router.delete('/:registrationId', authenticateToken, async (req, res) => {
    try {
        const registrationId = req.params.registrationId;
        const userId = req.user.user_id;
        
        // Check if registration exists and belongs to user
        const [registrations] = await db.execute(
            'SELECT r.*, e.event_name, e.event_date FROM Registrations r JOIN Events e ON r.event_id = e.event_id WHERE r.registration_id = ? AND r.user_id = ?',
            [registrationId, userId]
        );
        
        if (registrations.length === 0) {
            return res.status(404).json({ error: 'Registration not found' });
        }
        
        const registration = registrations[0];
        
        // Check if event date has passed
        if (new Date() >= new Date(registration.event_date)) {
            return res.status(400).json({ error: 'Cannot cancel registration for past events' });
        }
        
        await db.execute('DELETE FROM Registrations WHERE registration_id = ?', [registrationId]);
        
        res.json({ message: 'Registration cancelled successfully' });
    } catch (error) {
        console.error('Cancel registration error:', error);
        res.status(500).json({ error: 'Failed to cancel registration' });
    }
});

// Get user's registrations
router.get('/my-registrations', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.user_id;
        
        const [registrations] = await db.execute(`
            SELECT 
                r.*,
                e.event_name,
                e.description,
                e.event_date,
                e.start_time,
                e.end_time,
                e.registration_fee,
                e.status as event_status,
                v.venue_name,
                v.location,
                c.category_name
            FROM Registrations r
            JOIN Events e ON r.event_id = e.event_id
            LEFT JOIN Venues v ON e.venue_id = v.venue_id
            LEFT JOIN Categories c ON e.category_id = c.category_id
            WHERE r.user_id = ?
            ORDER BY e.event_date DESC
        `, [userId]);
        
        res.json({ registrations });
    } catch (error) {
        console.error('Get user registrations error:', error);
        res.status(500).json({ error: 'Failed to fetch registrations' });
    }
});

// Update payment status (admin/faculty only)
router.put('/:registrationId/payment', authenticateToken, async (req, res) => {
    try {
        const registrationId = req.params.registrationId;
        const { paymentStatus } = req.body;
        
        if (!['pending', 'paid', 'refunded'].includes(paymentStatus)) {
            return res.status(400).json({ error: 'Invalid payment status' });
        }
        
        // Check if user has permission (admin or faculty)
        if (!['admin', 'faculty'].includes(req.user.user_type)) {
            return res.status(403).json({ error: 'Permission denied' });
        }
        
        await db.execute(
            'UPDATE Registrations SET payment_status = ? WHERE registration_id = ?',
            [paymentStatus, registrationId]
        );
        
        res.json({ message: 'Payment status updated successfully' });
    } catch (error) {
        console.error('Update payment status error:', error);
        res.status(500).json({ error: 'Failed to update payment status' });
    }
});

// Update attendance status (admin/faculty only)
router.put('/:registrationId/attendance', authenticateToken, async (req, res) => {
    try {
        const registrationId = req.params.registrationId;
        const { attendanceStatus } = req.body;
        
        if (!['present', 'absent', 'not_marked'].includes(attendanceStatus)) {
            return res.status(400).json({ error: 'Invalid attendance status' });
        }
        
        // Check if user has permission (admin or faculty)
        if (!['admin', 'faculty'].includes(req.user.user_type)) {
            return res.status(403).json({ error: 'Permission denied' });
        }
        
        await db.execute(
            'UPDATE Registrations SET attendance_status = ? WHERE registration_id = ?',
            [attendanceStatus, registrationId]
        );
        
        res.json({ message: 'Attendance status updated successfully' });
    } catch (error) {
        console.error('Update attendance status error:', error);
        res.status(500).json({ error: 'Failed to update attendance status' });
    }
});

// Submit event feedback
router.post('/:eventId/feedback', authenticateToken, async (req, res) => {
    try {
        const eventId = req.params.eventId;
        const userId = req.user.user_id;
        const { rating, comments } = req.body;
        
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5' });
        }
        
        // Check if user was registered for the event
        const [registrations] = await db.execute(
            'SELECT * FROM Registrations WHERE user_id = ? AND event_id = ?',
            [userId, eventId]
        );
        
        if (registrations.length === 0) {
            return res.status(400).json({ error: 'You must be registered for the event to submit feedback' });
        }
        
        // Check if feedback already exists
        const [existingFeedback] = await db.execute(
            'SELECT * FROM EventFeedback WHERE user_id = ? AND event_id = ?',
            [userId, eventId]
        );
        
        if (existingFeedback.length > 0) {
            return res.status(400).json({ error: 'Feedback already submitted for this event' });
        }
        
        // Submit feedback
        const [result] = await db.execute(`
            INSERT INTO EventFeedback (user_id, event_id, rating, comments)
            VALUES (?, ?, ?, ?)
        `, [userId, eventId, rating, comments || '']);
        
        res.status(201).json({ 
            message: 'Feedback submitted successfully',
            feedbackId: result.insertId
        });
    } catch (error) {
        console.error('Submit feedback error:', error);
        res.status(500).json({ error: 'Failed to submit feedback' });
    }
});

// Get event feedback
router.get('/:eventId/feedback', async (req, res) => {
    try {
        const eventId = req.params.eventId;
        
        const [feedback] = await db.execute(`
            SELECT 
                ef.*,
                u.first_name,
                u.last_name
            FROM EventFeedback ef
            JOIN Users u ON ef.user_id = u.user_id
            WHERE ef.event_id = ?
            ORDER BY ef.feedback_date DESC
        `, [eventId]);
        
        // Calculate average rating
        const avgRating = feedback.length > 0 
            ? feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length 
            : 0;
        
        res.json({ 
            feedback,
            averageRating: Math.round(avgRating * 10) / 10,
            totalFeedback: feedback.length
        });
    } catch (error) {
        console.error('Get feedback error:', error);
        res.status(500).json({ error: 'Failed to fetch feedback' });
    }
});

module.exports = router;
