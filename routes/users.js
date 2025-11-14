const express = require('express');
const db = require('../database/connection');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all users (admin only)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { userType, search, limit = 50, offset = 0 } = req.query;
        
        let query = 'SELECT user_id, username, email, first_name, last_name, phone, user_type, student_id, department, year_of_study, created_at FROM Users WHERE 1=1';
        const params = [];
        
        if (userType) {
            query += ' AND user_type = ?';
            params.push(userType);
        }
        
        if (search) {
            query += ' AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR username LIKE ?)';
            const searchTerm = `%${search}%`;
            params.push(searchTerm, searchTerm, searchTerm, searchTerm);
        }
        
        query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));
        
        const [users] = await db.execute(query, params);
        
        res.json({ users });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Get user statistics (admin only)
router.get('/statistics', authenticateToken, requireAdmin, async (req, res) => {
    try {
        // Get total users by type
        const [userStats] = await db.execute(`
            SELECT 
                user_type,
                COUNT(*) as count
            FROM Users 
            GROUP BY user_type
        `);
        
        // Get registration statistics
        const [registrationStats] = await db.execute(`
            SELECT 
                COUNT(*) as total_registrations,
                COUNT(CASE WHEN payment_status = 'paid' THEN 1 END) as paid_registrations,
                COUNT(CASE WHEN attendance_status = 'present' THEN 1 END) as present_attendees
            FROM Registrations
        `);
        
        // Get recent registrations
        const [recentRegistrations] = await db.execute(`
            SELECT 
                r.registration_date,
                u.first_name,
                u.last_name,
                e.event_name
            FROM Registrations r
            JOIN Users u ON r.user_id = u.user_id
            JOIN Events e ON r.event_id = e.event_id
            ORDER BY r.registration_date DESC
            LIMIT 10
        `);
        
        res.json({
            userStats,
            registrationStats: registrationStats[0],
            recentRegistrations
        });
    } catch (error) {
        console.error('Get statistics error:', error);
        res.status(500).json({ error: 'Failed to fetch statistics' });
    }
});

// Get user by ID (admin only)
router.get('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const userId = req.params.id;
        
        const [users] = await db.execute(`
            SELECT 
                user_id, username, email, first_name, last_name, phone, 
                user_type, student_id, department, year_of_study, created_at
            FROM Users 
            WHERE user_id = ?
        `, [userId]);
        
        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // Get user's registrations
        const [registrations] = await db.execute(`
            SELECT 
                r.*,
                e.event_name,
                e.event_date,
                e.status as event_status,
                c.category_name
            FROM Registrations r
            JOIN Events e ON r.event_id = e.event_id
            LEFT JOIN Categories c ON e.category_id = c.category_id
            WHERE r.user_id = ?
            ORDER BY e.event_date DESC
        `, [userId]);
        
        // Get user's feedback
        const [feedback] = await db.execute(`
            SELECT 
                ef.*,
                e.event_name,
                e.event_date
            FROM EventFeedback ef
            JOIN Events e ON ef.event_id = e.event_id
            WHERE ef.user_id = ?
            ORDER BY ef.feedback_date DESC
        `, [userId]);
        
        res.json({
            user: users[0],
            registrations,
            feedback
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Failed to fetch user' });
    }
});

// Update user (admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const userId = req.params.id;
        const { firstName, lastName, phone, userType, department, yearOfStudy } = req.body;
        
        await db.execute(`
            UPDATE Users SET 
                first_name = ?, last_name = ?, phone = ?, user_type = ?, 
                department = ?, year_of_study = ?
            WHERE user_id = ?
        `, [firstName, lastName, phone, userType, department, yearOfStudy, userId]);
        
        res.json({ message: 'User updated successfully' });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ error: 'Failed to update user' });
    }
});

// Delete user (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const userId = req.params.id;
        
        // Check if user exists
        const [users] = await db.execute('SELECT * FROM Users WHERE user_id = ?', [userId]);
        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // Check if user has registrations
        const [registrations] = await db.execute('SELECT COUNT(*) as count FROM Registrations WHERE user_id = ?', [userId]);
        if (registrations[0].count > 0) {
            return res.status(400).json({ error: 'Cannot delete user with existing registrations' });
        }
        
        await db.execute('DELETE FROM Users WHERE user_id = ?', [userId]);
        
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ error: 'Failed to delete user' });
    }
});

// Get user's event history
router.get('/:id/events', authenticateToken, async (req, res) => {
    try {
        const userId = req.params.id;
        
        // Check if user has permission (admin or the user themselves)
        if (req.user.user_type !== 'admin' && req.user.user_id !== parseInt(userId)) {
            return res.status(403).json({ error: 'Permission denied' });
        }
        
        const [events] = await db.execute(`
            SELECT 
                e.*,
                r.registration_date,
                r.payment_status,
                r.attendance_status,
                v.venue_name,
                c.category_name
            FROM Events e
            JOIN Registrations r ON e.event_id = r.event_id
            LEFT JOIN Venues v ON e.venue_id = v.venue_id
            LEFT JOIN Categories c ON e.category_id = c.category_id
            WHERE r.user_id = ?
            ORDER BY e.event_date DESC
        `, [userId]);
        
        res.json({ events });
    } catch (error) {
        console.error('Get user events error:', error);
        res.status(500).json({ error: 'Failed to fetch user events' });
    }
});

// Get departments list
router.get('/departments/list', async (req, res) => {
    try {
        const [departments] = await db.execute(`
            SELECT DISTINCT department 
            FROM Users 
            WHERE department IS NOT NULL AND department != ''
            ORDER BY department
        `);
        
        res.json({ departments: departments.map(d => d.department) });
    } catch (error) {
        console.error('Get departments error:', error);
        res.status(500).json({ error: 'Failed to fetch departments' });
    }
});

module.exports = router;
