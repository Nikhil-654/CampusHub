const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/connection');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
    try {
        const { 
            username, 
            email, 
            password, 
            firstName, 
            lastName, 
            phone, 
            userType, 
            studentId, 
            department, 
            yearOfStudy 
        } = req.body;

        // Validate required fields
        if (!username || !email || !password || !firstName || !lastName || !userType) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Check if user already exists
        const [existingUser] = await db.execute(
            'SELECT * FROM Users WHERE email = ? OR username = ?',
            [email, username]
        );

        if (existingUser && existingUser.length > 0) {
            return res.status(400).json({ error: 'User already exists with this email or username' });
        }

        // Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Insert user
        const [result] = await db.execute(
            'INSERT INTO Users (username, email, password_hash, first_name, last_name, phone, user_type, student_id, department, year_of_study) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [username, email, passwordHash, firstName, lastName, phone, userType, studentId || null, department || null, yearOfStudy || null]
        );

        res.status(201).json({ 
            message: 'User registered successfully',
            userId: result.insertId 
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Find user
        const [users] = await db.execute(
            'SELECT * FROM Users WHERE email = ?',
            [email]
        );

        if (!users || users.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = users[0];

        // Check password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.user_id, email: user.email, userType: user.user_type },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                userId: user.user_id,
                username: user.username,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                userType: user.user_type,
                studentId: user.student_id,
                department: user.department,
                yearOfStudy: user.year_of_study
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Get current user profile
router.get('/profile', async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ error: 'Access token required' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        const [users] = await db.execute(
            'SELECT user_id, username, email, first_name, last_name, phone, user_type, student_id, department, year_of_study, created_at FROM Users WHERE user_id = ?',
            [decoded.userId]
        );

        if (!users || users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = users[0];
        res.json({
            user: {
                userId: user.user_id,
                username: user.username,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                phone: user.phone,
                userType: user.user_type,
                studentId: user.student_id,
                department: user.department,
                yearOfStudy: user.year_of_study,
                createdAt: user.created_at
            }
        });
    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
});

// Update profile
router.put('/profile', async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ error: 'Access token required' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { firstName, lastName, phone, department, yearOfStudy } = req.body;

        await db.execute(
            'UPDATE Users SET first_name = ?, last_name = ?, phone = ?, department = ?, year_of_study = ? WHERE user_id = ?',
            [firstName, lastName, phone, department, yearOfStudy, decoded.userId]
        );

        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

module.exports = router;
