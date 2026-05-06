const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/', async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const students = await Student.find({ status: 'active' })
      .select('name email avatar points level badges school grade')
      .sort({ points: -1 })
      .limit(Number(limit));
    const leaderboard = students.map((s, i) => ({ rank: i + 1, ...s.toObject() }));
    res.json(leaderboard);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
