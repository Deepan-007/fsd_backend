const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config({ path: './.env' });

const Admin = require('../models/Admin');
const Student = require('../models/Student');
const Activity = require('../models/Activity');
const Challenge = require('../models/Challenge');
const Notification = require('../models/Notification');
const Content = require('../models/Content');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  await Promise.all([
    Admin.deleteMany(),
    Student.deleteMany(),
    Activity.deleteMany(),
    Challenge.deleteMany(),
    Notification.deleteMany(),
    Content.deleteMany(),
  ]);

  const admin = await Admin.create({ name: 'Super Admin', email: 'admin@eco.com', password: 'admin123' });

  const hashedPwd = await bcrypt.hash('student123', 10);

  const students = await Student.insertMany([
    { name: 'Aarav Sharma', email: 'aarav@student.com', password: hashedPwd, grade: '10', school: 'Green Valley School', points: 850, level: 5, badges: ['Eco Warrior', 'Tree Planter'] },
    { name: 'Priya Nair', email: 'priya@student.com', password: hashedPwd, grade: '9', school: 'Blue Ridge Academy', points: 720, level: 4, badges: ['Recycler'] },
    { name: 'Rohan Mehta', email: 'rohan@student.com', password: hashedPwd, grade: '11', school: 'Sunrise High', points: 640, level: 4, badges: ['Clean Earth'] },
    { name: 'Sneha Patel', email: 'sneha@student.com', password: hashedPwd, grade: '8', school: 'Green Valley School', points: 580, level: 3, badges: ['Eco Warrior'] },
    { name: 'Kiran Das', email: 'kiran@student.com', password: hashedPwd, grade: '10', school: 'Blue Ridge Academy', points: 510, level: 3, badges: [] },
    { name: 'Ananya Iyer', email: 'ananya@student.com', password: hashedPwd, grade: '9', school: 'Sunrise High', points: 430, level: 2, badges: ['Tree Planter'] },
    { name: 'Vikram Singh', email: 'vikram@student.com', password: hashedPwd, grade: '11', school: 'Green Valley School', points: 390, level: 2, badges: [] },
    { name: 'Meera Joshi', email: 'meera@student.com', password: hashedPwd, grade: '8', school: 'Blue Ridge Academy', points: 310, level: 2, badges: [] },
    { name: 'Arjun Reddy', email: 'arjun@student.com', password: hashedPwd, grade: '10', school: 'Sunrise High', points: 250, level: 1, badges: [] },
    { name: 'Divya Kumar', email: 'divya@student.com', password: hashedPwd, grade: '9', school: 'Green Valley School', points: 180, level: 1, badges: [] },
  ]);

  const categories = ['recycling', 'planting', 'cleanup', 'conservation', 'other'];
  const statuses = ['approved', 'approved', 'approved', 'pending', 'rejected'];
  const activities = [];
  for (let i = 0; i < 30; i++) {
    const student = students[i % students.length];
    const status = statuses[i % statuses.length];
    activities.push({
      student: student._id,
      title: `Eco Activity ${i + 1}`,
      description: `Student performed ${categories[i % categories.length]} activity near their school.`,
      category: categories[i % categories.length],
      status,
      pointsAwarded: status === 'approved' ? (i % 3 + 1) * 50 : 0,
      aiVerification: { result: i % 4 === 0 ? 'fake' : 'real', confidence: 70 + (i % 25), adminOverride: false },
      submittedAt: new Date(Date.now() - i * 86400000),
    });
  }
  await Activity.insertMany(activities);

  await Challenge.insertMany([
    { title: 'Plant 5 Trees', description: 'Plant 5 trees in your neighborhood', category: 'planting', points: 200, badge: 'Tree Planter', reward: 'Certificate', level: 2, isActive: true },
    { title: 'Zero Waste Week', description: 'Produce zero waste for a week', category: 'recycling', points: 300, badge: 'Zero Waster', reward: 'Eco Kit', level: 3, isActive: true },
    { title: 'Beach Cleanup', description: 'Participate in a beach cleanup drive', category: 'cleanup', points: 150, badge: 'Clean Earth', reward: 'Badge', level: 1, isActive: true },
    { title: 'Water Conservation', description: 'Save 100 liters of water this month', category: 'conservation', points: 250, badge: 'Water Saver', reward: 'Medal', level: 2, isActive: false },
  ]);

  await Notification.insertMany([
    { title: 'Welcome!', message: 'Welcome to the Gamified Environmental Education Platform!', type: 'announcement', sentBy: admin._id },
    { title: 'New Challenge Available', message: 'A new Beach Cleanup challenge has been added. Join now!', type: 'alert', sentBy: admin._id },
    { title: 'Top Performers Rewarded', message: 'Congratulations to this month\'s top eco warriors!', type: 'reward', sentBy: admin._id },
  ]);

  await Content.insertMany([
    { title: 'Why Recycling Matters', type: 'article', description: 'Learn about the importance of recycling', body: 'Recycling reduces waste and conserves natural resources...', tags: ['recycling', 'environment'], isPublished: true },
    { title: 'How to Plant a Tree', type: 'video', description: 'Step-by-step guide to planting trees', url: 'https://www.youtube.com/watch?v=example', tags: ['planting', 'trees'], isPublished: true },
    { title: 'Eco Quiz - Basics', type: 'quiz', description: 'Test your environmental knowledge', tags: ['quiz', 'basics'], isPublished: true, quizQuestions: [
      { question: 'What does recycling help reduce?', options: ['Waste', 'Trees', 'Water', 'Air'], correctAnswer: 0 },
      { question: 'Which gas causes global warming?', options: ['Oxygen', 'CO2', 'Nitrogen', 'Hydrogen'], correctAnswer: 1 },
    ]},
  ]);

  console.log('✅ Seed data inserted successfully!');
  console.log('Admin Login:   admin@eco.com / admin123');
  console.log('Student Login: aarav@student.com / student123 (all students use student123)');
  process.exit();
};

seed().catch((err) => { console.error(err); process.exit(1); });
