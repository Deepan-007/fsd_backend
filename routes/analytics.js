const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Activity = require('../models/Activity');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/', async (req, res) => {
  try {
    const [totalStudents, totalActivities, approvedActivities, rejectedActivities, pendingActivities] =
      await Promise.all([
        Student.countDocuments(),
        Activity.countDocuments(),
        Activity.countDocuments({ status: 'approved' }),
        Activity.countDocuments({ status: 'rejected' }),
        Activity.countDocuments({ status: 'pending' }),
      ]);

    // Activities per category
    const categoryStats = await Activity.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    // Monthly activity trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyTrend = await Activity.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Top students
    const topStudents = await Student.find().sort({ points: -1 }).limit(5).select('name points level');

    // Total points distributed
    const pointsData = await Activity.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, totalPoints: { $sum: '$pointsAwarded' } } },
    ]);

    res.json({
      totalStudents,
      totalActivities,
      approvedActivities,
      rejectedActivities,
      pendingActivities,
      categoryStats,
      monthlyTrend,
      topStudents,
      totalPointsDistributed: pointsData[0]?.totalPoints || 0,
      environmentalImpact: {
        treesPlanted: approvedActivities * 2,
        co2Reduced: approvedActivities * 1.5,
        wasteCollected: approvedActivities * 3,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
