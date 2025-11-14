const express = require('express');
const db = require('../database/connection');
const { authenticateToken, requireFacultyOrAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all events with filters
router.get('/', async (req, res) => {
    try {
        const { status, category, search, limit = 20, offset = 0 } = req.query;
        
        let query = `
            SELECT 
                e.event_id,
                e.event_name,
                e.description,
                e.event_date,
                e.start_time,
                e.end_time,
                e.venue_id,
                e.category_id,
                e.organizer_id,
                e.max_participants,
                e.registration_deadline,
                e.registration_fee,
                e.status,
                e.created_at,
                e.updated_at,
                v.venue_name,
                v.location,
                c.category_name,
                u.first_name as organizer_first_name,
                u.last_name as organizer_last_name,
                COALESCE(reg_counts.registered_count, 0) as registered_count
            FROM Events e
            LEFT JOIN Venues v ON e.venue_id = v.venue_id
            LEFT JOIN Categories c ON e.category_id = c.category_id
            LEFT JOIN Users u ON e.organizer_id = u.user_id
            LEFT JOIN (
                SELECT event_id, COUNT(*) as registered_count
                FROM Registrations
                GROUP BY event_id
            ) reg_counts ON e.event_id = reg_counts.event_id
            WHERE 1=1
        `;
        
        const params = [];
        
        if (status) {
            query += ' AND e.status = ?';
            params.push(status);
        }
        
        if (category) {
            query += ' AND e.category_id = ?';
            params.push(category);
        }
        
        if (search) {
            query += ' AND (e.event_name LIKE ? OR e.description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        
        query += ' ORDER BY e.event_date DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));
        
        console.log('Executing query:', query);
        console.log('With params:', params);
        
        const [events] = await db.execute(query, params);
        
        res.json({ events });
    } catch (error) {
        console.error('Get events error:', error);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        res.status(500).json({ 
            error: 'Failed to fetch events',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Get event by ID
router.get('/:id', async (req, res) => {
    try {
        const eventId = req.params.id;
        
        const [events] = await db.execute(`
            SELECT 
                e.*,
                v.venue_name,
                v.location,
                v.capacity,
                v.facilities,
                c.category_name,
                u.first_name as organizer_first_name,
                u.last_name as organizer_last_name,
                u.email as organizer_email,
                COUNT(r.registration_id) as registered_count
            FROM Events e
            LEFT JOIN Venues v ON e.venue_id = v.venue_id
            LEFT JOIN Categories c ON e.category_id = c.category_id
            LEFT JOIN Users u ON e.organizer_id = u.user_id
            LEFT JOIN Registrations r ON e.event_id = r.event_id
            WHERE e.event_id = ?
            GROUP BY e.event_id
        `, [eventId]);
        
        if (events.length === 0) {
            return res.status(404).json({ error: 'Event not found' });
        }
        
        res.json({ event: events[0] });
    } catch (error) {
        console.error('Get event error:', error);
        res.status(500).json({ error: 'Failed to fetch event' });
    }
});

// Create new event
router.post('/', authenticateToken, requireFacultyOrAdmin, async (req, res) => {
    try {
        const {
            eventName,
            description,
            eventDate,
            startTime,
            endTime,
            venueId,
            categoryId,
            maxParticipants,
            registrationDeadline,
            registrationFee = 0,
            status = 'draft'
        } = req.body;
        
        // Validate required fields
        if (!eventName || !eventDate || !startTime || !endTime || !venueId || !categoryId) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        // Validate status value
        const validStatuses = ['draft', 'published', 'cancelled', 'completed'];
        const eventStatus = validStatuses.includes(status) ? status : 'draft';
        
        // Check if venue exists
        const [venues] = await db.execute('SELECT * FROM Venues WHERE venue_id = ?', [venueId]);
        if (venues.length === 0) {
            return res.status(400).json({ error: 'Venue not found' });
        }
        
        // Check if category exists
        const [categories] = await db.execute('SELECT * FROM Categories WHERE category_id = ?', [categoryId]);
        if (categories.length === 0) {
            return res.status(400).json({ error: 'Category not found' });
        }
        
        const [result] = await db.execute(`
            INSERT INTO Events (event_name, description, event_date, start_time, end_time, venue_id, category_id, organizer_id, max_participants, registration_deadline, registration_fee, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            eventName, description, eventDate, startTime, endTime, 
            venueId, categoryId, req.user.user_id, maxParticipants, 
            registrationDeadline, registrationFee, eventStatus
        ]);
        
        res.status(201).json({ 
            message: 'Event created successfully',
            eventId: result.insertId 
        });
    } catch (error) {
        console.error('Create event error:', error);
        console.error('Error stack:', error.stack);
        res.status(500).json({ 
            error: 'Failed to create event',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Update event
router.put('/:id', authenticateToken, requireFacultyOrAdmin, async (req, res) => {
    try {
        const eventId = req.params.id;
        const {
            eventName,
            description,
            eventDate,
            startTime,
            endTime,
            venueId,
            categoryId,
            maxParticipants,
            registrationDeadline,
            registrationFee,
            status
        } = req.body;
        
        // Check if event exists and user has permission
        const [events] = await db.execute('SELECT * FROM Events WHERE event_id = ?', [eventId]);
        if (events.length === 0) {
            return res.status(404).json({ error: 'Event not found' });
        }
        
        const event = events[0];
        if (event.organizer_id !== req.user.user_id && req.user.user_type !== 'admin') {
            return res.status(403).json({ error: 'Permission denied' });
        }
        
        await db.execute(`
            UPDATE Events SET 
                event_name = ?, description = ?, event_date = ?, start_time = ?, 
                end_time = ?, venue_id = ?, category_id = ?, max_participants = ?, 
                registration_deadline = ?, registration_fee = ?, status = ?
            WHERE event_id = ?
        `, [
            eventName, description, eventDate, startTime, endTime,
            venueId, categoryId, maxParticipants, registrationDeadline,
            registrationFee, status, eventId
        ]);
        
        res.json({ message: 'Event updated successfully' });
    } catch (error) {
        console.error('Update event error:', error);
        res.status(500).json({ error: 'Failed to update event' });
    }
});

// Delete event
router.delete('/:id', authenticateToken, requireFacultyOrAdmin, async (req, res) => {
    try {
        const eventId = req.params.id;
        
        // Check if event exists and user has permission
        const [events] = await db.execute('SELECT * FROM Events WHERE event_id = ?', [eventId]);
        if (events.length === 0) {
            return res.status(404).json({ error: 'Event not found' });
        }
        
        const event = events[0];
        if (event.organizer_id !== req.user.user_id && req.user.user_type !== 'admin') {
            return res.status(403).json({ error: 'Permission denied' });
        }
        
        // Check if there are registrations
        const [registrations] = await db.execute('SELECT COUNT(*) as count FROM Registrations WHERE event_id = ?', [eventId]);
        if (registrations[0].count > 0) {
            return res.status(400).json({ error: 'Cannot delete event with existing registrations' });
        }
        
        await db.execute('DELETE FROM Events WHERE event_id = ?', [eventId]);
        
        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        console.error('Delete event error:', error);
        res.status(500).json({ error: 'Failed to delete event' });
    }
});

// Get event registrations
router.get('/:id/registrations', authenticateToken, async (req, res) => {
    try {
        const eventId = req.params.id;
        
        // Check if event exists and user has permission
        const [events] = await db.execute('SELECT * FROM Events WHERE event_id = ?', [eventId]);
        if (events.length === 0) {
            return res.status(404).json({ error: 'Event not found' });
        }
        
        const event = events[0];
        if (event.organizer_id !== req.user.user_id && req.user.user_type !== 'admin') {
            return res.status(403).json({ error: 'Permission denied' });
        }
        
        const [registrations] = await db.execute(`
            SELECT 
                r.*,
                u.first_name,
                u.last_name,
                u.email,
                u.phone,
                u.student_id
            FROM Registrations r
            JOIN Users u ON r.user_id = u.user_id
            WHERE r.event_id = ?
            ORDER BY r.registration_date DESC
        `, [eventId]);
        
        res.json({ registrations });
    } catch (error) {
        console.error('Get registrations error:', error);
        res.status(500).json({ error: 'Failed to fetch registrations' });
    }
});

// Get categories
router.get('/categories/list', async (req, res) => {
    try {
        const [categories] = await db.execute('SELECT * FROM Categories ORDER BY category_name');
        res.json({ categories });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});

// Get venues
router.get('/venues/list', async (req, res) => {
    try {
        const [venues] = await db.execute('SELECT * FROM Venues WHERE is_available = 1 ORDER BY venue_name');
        res.json({ venues });
    } catch (error) {
        console.error('Get venues error:', error);
        res.status(500).json({ error: 'Failed to fetch venues' });
    }
});

module.exports = router;
