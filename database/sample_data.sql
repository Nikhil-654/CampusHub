-- Sample data for College Event Management System
USE college_events;

-- Insert sample categories
INSERT INTO Categories (category_name, description) VALUES
('Sports', 'Athletic events and competitions'),
('Cultural', 'Cultural festivals, music, dance, and arts'),
('Academic', 'Seminars, workshops, conferences, and academic competitions'),
('Technical', 'Hackathons, coding competitions, and tech workshops'),
('Social', 'Social gatherings, parties, and community events');

-- Insert sample venues
INSERT INTO Venues (venue_name, location, capacity, facilities) VALUES
('Main Auditorium', 'Central Campus Building A', 500, 'Projector, Sound System, Air Conditioning'),
('Sports Complex', 'Sports Block', 1000, 'Basketball Court, Badminton Courts, Gym'),
('Library Hall', 'Central Library Ground Floor', 200, 'Projector, Whiteboard, WiFi'),
('Open Air Theater', 'Garden Area', 300, 'Sound System, Stage Lighting'),
('Computer Lab 1', 'IT Building Room 101', 50, 'Computers, Projector, Air Conditioning'),
('Seminar Hall', 'Academic Block Room 205', 100, 'Projector, Sound System, Whiteboard'),
('Cafeteria', 'Main Cafeteria', 150, 'Sound System, Refreshments'),
('Parking Lot', 'Main Campus Parking Area', 200, 'Open Space, Security');

-- Insert sample users
-- Password for all users is 'password123' (hashed with bcrypt)
INSERT INTO Users (username, email, password_hash, first_name, last_name, phone, user_type, student_id, department, year_of_study) VALUES
('admin', 'admin@college.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'User', '9876543210', 'admin', NULL, 'Administration', NULL),
('john_doe', 'john.doe@college.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John', 'Doe', '9876543211', 'student', 'CS2023001', 'Computer Science', 3),
('jane_smith', 'jane.smith@college.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jane', 'Smith', '9876543212', 'student', 'EE2023002', 'Electrical Engineering', 2),
('prof_wilson', 'prof.wilson@college.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Robert', 'Wilson', '9876543213', 'faculty', NULL, 'Computer Science', NULL),
('sarah_jones', 'sarah.jones@college.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Sarah', 'Jones', '9876543214', 'student', 'ME2023003', 'Mechanical Engineering', 4),
('mike_brown', 'mike.brown@college.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mike', 'Brown', '9876543215', 'student', 'IT2023004', 'Information Technology', 2),
('dr_davis', 'dr.davis@college.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Dr. Emily', 'Davis', '9876543216', 'faculty', NULL, 'Electrical Engineering', NULL);

-- Insert sample events
INSERT INTO Events (event_name, description, event_date, start_time, end_time, venue_id, category_id, organizer_id, max_participants, registration_deadline, registration_fee, status) VALUES
('Annual Tech Fest 2024', 'Join us for the biggest technology festival of the year featuring coding competitions, tech talks, and innovation showcases.', '2024-03-15', '09:00:00', '18:00:00', 1, 4, 4, 300, '2024-03-10 23:59:59', 50.00, 'published'),
('Basketball Championship', 'Inter-department basketball tournament. Show your skills and win exciting prizes!', '2024-03-20', '14:00:00', '19:00:00', 2, 1, 7, 100, '2024-03-18 23:59:59', 25.00, 'published'),
('Cultural Night', 'Experience the rich cultural diversity of our college through music, dance, and drama performances.', '2024-03-25', '18:00:00', '22:00:00', 4, 2, 7, 250, '2024-03-23 23:59:59', 30.00, 'published'),
('AI & Machine Learning Workshop', 'Learn about the latest trends in AI and ML with hands-on sessions and expert talks.', '2024-03-30', '10:00:00', '16:00:00', 3, 3, 4, 80, '2024-03-28 23:59:59', 100.00, 'published'),
('Freshers Welcome Party', 'Welcome the new batch of students with fun games, music, and refreshments.', '2024-04-05', '17:00:00', '21:00:00', 7, 5, 7, 200, '2024-04-03 23:59:59', 0.00, 'published'),
('Hackathon 2024', '48-hour coding marathon with exciting problem statements and attractive prizes.', '2024-04-10', '09:00:00', '2024-04-12 09:00:00', 5, 4, 4, 150, '2024-04-08 23:59:59', 75.00, 'published'),
('Sports Day', 'Annual sports day with various athletic events and competitions.', '2024-04-15', '08:00:00', '17:00:00', 2, 1, 7, 500, '2024-04-13 23:59:59', 20.00, 'published'),
('Career Guidance Seminar', 'Get insights about career opportunities and industry trends from industry experts.', '2024-04-20', '14:00:00', '17:00:00', 6, 3, 7, 120, '2024-04-18 23:59:59', 40.00, 'published');

-- Insert sample registrations
INSERT INTO Registrations (user_id, event_id, payment_status, attendance_status) VALUES
(2, 1, 'paid', 'not_marked'),
(2, 4, 'paid', 'not_marked'),
(3, 1, 'paid', 'not_marked'),
(3, 2, 'paid', 'not_marked'),
(3, 6, 'pending', 'not_marked'),
(5, 2, 'paid', 'not_marked'),
(5, 7, 'paid', 'not_marked'),
(6, 1, 'paid', 'not_marked'),
(6, 3, 'paid', 'not_marked'),
(6, 6, 'pending', 'not_marked');

-- Insert sample feedback
INSERT INTO EventFeedback (user_id, event_id, rating, comments) VALUES
(2, 1, 5, 'Excellent event! Great organization and very informative sessions.'),
(3, 1, 4, 'Good event overall, could use better networking opportunities.'),
(5, 2, 5, 'Amazing tournament! Well organized and fair competition.'),
(6, 3, 4, 'Beautiful cultural performances, really enjoyed the evening.');
