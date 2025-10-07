const express = require('express');
const path = require('path');
const cors = require('cors');
const session = require('express-session');
const dotenv = require('dotenv');
const db = require('./config/db');
const bcrypt = require('bcryptjs');
dotenv.config();



// Import route modules
const adminRoutes = require('./routes/adminRoutes');
const eventRoutes = require('./routes/eventRoutes');
const studentRoutes = require('./routes/studentRoutes');
const courseRoutes = require('./routes/courseRoutes');
const yearLevelRoutes = require('./routes/yearLevelRoutes');
const sectionRoutes = require('./routes/sectionRoutes');
const volunteerRoutes = require('./routes/volunteerRoutes');
const AbsenceRequest  = require('./routes/absenceRoutes');
const faceRoutes = require('./routes/faceRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const app = express();
const PORT = process.env.PORT || 5000;

// ✅ CORS configuration to allow PUT/DELETE from localhost:8100
const corsOptions = {
  origin: 'http://localhost:8100',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Session setup (note: no need to include CORS stuff here)
app.use(session({
  secret: 'simplekey123',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // should be true only in production with HTTPS
}));

// Mount API routes
app.use('/api/events', eventRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/year-level', yearLevelRoutes);
app.use('/api/sections', sectionRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api', volunteerRoutes);
app.use('/api/absence-request', AbsenceRequest);
app.use('/api/face', faceRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/admin', adminRoutes);


// ✅ Session check route
app.get('/api/protected', (req, res) => {
  if (req.session.student) {
    res.json({ message: 'Authenticated', student: req.session.student });
  } else {
    res.status(401).json({ message: 'Not Authenticated' });
  }
});

// ✅ Login route with session
app.post('/api/students/auth-login', async (req, res) => {
  const { student_id, password } = req.body;

  try {
    const [rows] = await db.execute(`
      SELECT 
      s.*, 
      c.course_code, 
      sec.section_name, 
      yl.year_level
      FROM 
          students s
      LEFT JOIN 
          courses c ON s.course_id = c.course_id
      LEFT JOIN 
          sections sec ON s.section_id = sec.section_id
      LEFT JOIN 
          year_levels yl ON s.year_id = yl.year_id
      WHERE 
        s.student_id = ?`, 
      [student_id]
    );
    const student = rows[0];

    if (!student) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Save student info in session
    req.session.student = {
      id: student.id,
      student_id: student.student_id,
      first_name: student.first_name,
      middle_name: student.middle_name,
      last_name: student.last_name,
      email: student.email,
      course_id: student.course_id,
      year_id: student.year_id,
      section_id: student.section_id,
      course_code: student.course_code,
      year_level: student.year_level,
      section: student.section_name,
      phone: student.phone,
      sex: student.sex,
      birthday: student.birthday,
      profile_image: student.profile_image,
      auth: student.auth
    };

    res.json({
      message: 'Login successful',
      student: req.session.student
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Start server
app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));
