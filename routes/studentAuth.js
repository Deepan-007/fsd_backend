const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const { protect, studentOnly } = require('../middleware/auth');

const generateToken = (id) =>
  jwt.sign({ id, role: 'student' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const student = await Student.findOne({ email });
    if (!student || !(await student.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    if (student.status === 'inactive')
      return res.status(403).json({ message: 'Account is inactive. Contact admin.' });
    res.json({
      token: generateToken(student._id),
      student: { id: student._id, name: student.name, email: student.email, role: 'student', points: student.points, level: student.level, badges: student.badges },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/register', async (req, res) => {
  const { name, email, password, school, grade } = req.body;
  try {
    const exists = await Student.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });
    const student = await Student.create({ name, email, password, school, grade });
    res.status(201).json({
      token: generateToken(student._id),
      student: { id: student._id, name: student.name, email: student.email, role: 'student', points: student.points, level: student.level, badges: student.badges },
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get('/me', protect, studentOnly, (req, res) => res.json(req.student));

module.exports = router;
