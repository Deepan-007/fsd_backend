const express = require('express');
const router = express.Router();
const Activity = require('../models/Activity');
const Student = require('../models/Student');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/', async (req, res) => {
  try {
    const { status, category, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    const total = await Activity.countDocuments(query);
    const activities = await Activity.find(query)
      .populate('student', 'name email avatar')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    res.json({ activities, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id).populate('student', 'name email avatar points level');
    if (!activity) return res.status(404).json({ message: 'Activity not found' });
    res.json(activity);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    // Mock AI verification
    const aiResult = Math.random() > 0.3 ? 'real' : 'fake';
    const confidence = Math.floor(Math.random() * 40) + 60;
    const activity = await Activity.create({
      ...req.body,
      aiVerification: { result: aiResult, confidence },
    });
    res.status(201).json(activity);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id/status', async (req, res) => {
  try {
    const { status, pointsAwarded } = req.body;
    const activity = await Activity.findByIdAndUpdate(
      req.params.id,
      { status, pointsAwarded: pointsAwarded || 0 },
      { new: true }
    );
    if (!activity) return res.status(404).json({ message: 'Activity not found' });
    if (status === 'approved' && pointsAwarded) {
      await Student.findByIdAndUpdate(activity.student, {
        $inc: { points: pointsAwarded },
        $addToSet: { completedActivities: activity._id },
      });
    }
    res.json(activity);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id/ai-override', async (req, res) => {
  try {
    const { result } = req.body;
    const activity = await Activity.findByIdAndUpdate(
      req.params.id,
      { 'aiVerification.result': result, 'aiVerification.adminOverride': true },
      { new: true }
    );
    res.json(activity);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Activity.findByIdAndDelete(req.params.id);
    res.json({ message: 'Activity deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
