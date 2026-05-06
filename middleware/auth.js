const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Student = require('../models/Student');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ message: 'Not authorized, no token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role === 'student') {
      req.student = await Student.findById(decoded.id).select('-password');
      req.userRole = 'student';
    } else {
      req.admin = await Admin.findById(decoded.id).select('-password');
      req.userRole = 'admin';
    }
    next();
  } catch {
    res.status(401).json({ message: 'Token invalid or expired' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.userRole !== 'admin') return res.status(403).json({ message: 'Admin access only' });
  next();
};

const studentOnly = (req, res, next) => {
  if (req.userRole !== 'student') return res.status(403).json({ message: 'Student access only' });
  next();
};

module.exports = { protect, adminOnly, studentOnly };
