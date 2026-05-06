const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Activity = require('../models/Activity');
const Challenge = require('../models/Challenge');
const Notification = require('../models/Notification');
const Content = require('../models/Content');
const { protect, studentOnly } = require('../middleware/auth');

router.use(protect, studentOnly);

// My profile
router.get('/profile', async (req, res) => {
  try {
    const student = await Student.findById(req.student._id).populate('completedActivities');
    res.json(student);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/profile', async (req, res) => {
  try {
    const allowed = { name: req.body.name, school: req.body.school, grade: req.body.grade };
    const student = await Student.findByIdAndUpdate(req.student._id, allowed, { new: true }).select('-password');
    res.json(student);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// My activities
router.get('/activities', async (req, res) => {
  try {
    const activities = await Activity.find({ student: req.student._id }).sort({ createdAt: -1 });
    res.json(activities);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/activities', async (req, res) => {
  try {
    const aiResult = Math.random() > 0.3 ? 'real' : 'fake';
    const confidence = Math.floor(Math.random() * 40) + 60;
    const activity = await Activity.create({
      ...req.body,
      student: req.student._id,
      aiVerification: { result: aiResult, confidence },
    });
    res.status(201).json(activity);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Challenges
router.get('/challenges', async (req, res) => {
  try {
    const challenges = await Challenge.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(challenges);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const students = await Student.find({ status: 'active' })
      .select('name points level badges school')
      .sort({ points: -1 })
      .limit(20);
    res.json(students.map((s, i) => ({ rank: i + 1, ...s.toObject() })));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Content
router.get('/content', async (req, res) => {
  try {
    const { type } = req.query;
    const query = { isPublished: true };
    if (type) query.type = type;
    const content = await Content.find(query).sort({ createdAt: -1 });
    res.json(content);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Notifications
router.get('/notifications', async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 }).limit(20);
    res.json(notifications);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
