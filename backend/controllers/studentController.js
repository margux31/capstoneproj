const studentModel = require('../models/studentModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const db = require('../config/db');

const registerStudent = async (req, res) => {
  try {
    const student = req.body;
    const plainPassword = student.password;
    const hashedPassword = await bcrypt.hash(student.password, 10);
    student.password = hashedPassword;

    const studentId = await studentModel.createStudent(student);

    // Send Email
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'cpcevents135@gmail.com',
        pass: 'hqcq rmrc alba cqvb',
      },
    });

    const mailOptions = {
      from: 'cpcevents135@gmail.com',
      to: student.email,
      subject: 'Student Registration - Password Info',
      text: `Hello ${student.first_name},\n\nYour Account Registration is successful.\n\nYour username is your Student ID: ${student.student_id}\nDefault password: ${plainPassword}\n\nPlease keep it safe.\n\n`,
    };

    await transporter.sendMail(mailOptions);

    res.status(201).json({ message: 'Student registered successfully', id: studentId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getAllStudents = async (req, res) => {
  try {
    const students = await studentModel.getAllStudents();
    res.json({ students });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
};

const deactivateStudent = async (req, res) => {
  try {
    const studentId = req.params.id;
    await studentModel.deactivateStudent(studentId);
    res.json({ message: 'Student deactivated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const activateStudent = async (req, res) => {
  const studentId = req.params.id;
  try {
    await studentModel.updateStatus(studentId, 0);  // 0 = active
    res.json({ message: 'Student activated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to activate student' });
  }
};
const logoutStudent = (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ message: 'Logout failed.' });
    res.clearCookie('connect.sid');
    res.json({ message: 'Logout successful' });
  });
};
const updateStudent = async (req, res) => {
  try {
    const studentData = req.body;

    if (studentData.id) delete studentData.id;

    const updated = await studentModel.updateStudent(req.params.id, studentData);

    if (updated.affectedRows === 0) {
      return res.status(404).json({ message: 'Student not found or no changes made' });
    }

    const [updatedStudentRows] = await db.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    const updatedStudent = updatedStudentRows[0];

    req.session.student = updatedStudent;

    console.log(updatedStudent);
    res.json({ message: 'Student updated successfully', student: updatedStudent });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update student' });
  }
};
const changePassword = async (req, res) => {
  console.log('Received password change request');
  try {
    const studentId = req.session?.student?.student_id;
    console.log('Student ID:', studentId);

    if (!studentId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new passwords are required' });
    }

    const storedPassword = await studentModel.getPasswordByStudentId(studentId);
    console.log('Stored password from DB:', storedPassword);

    if (!storedPassword) {
      return res.status(404).json({ message: 'Student not found' });
    }

    let isMatch = false;
    if (storedPassword.startsWith('$2')) {
      isMatch = await bcrypt.compare(currentPassword, storedPassword);
    } else {
      isMatch = storedPassword === currentPassword;
    }

    console.log('Password match result:', isMatch);

    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    await studentModel.updatePassword(studentId, hashedNewPassword);
    console.log('Password updated in DB');

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
const updateAuth = async (req, res) => {
  try {
    // From session (same as changePassword controller)
    const studentId = req.session?.student?.student_id;
    if (!studentId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { auth } = req.body;

    if (typeof auth !== 'number' || (auth !== 0 && auth !== 1)) {
      return res.status(400).json({ message: 'Invalid auth value' });
    }

    const result = await studentModel.updateAuthStudent(studentId, auth);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.status(200).json({
      message: auth === 1
        ? 'Two-Factor Authentication enabled'
        : 'Two-Factor Authentication disabled'
    });
  } catch (error) {
    console.error('Error updating auth:', error);
    res.status(500).json({ message: 'Server error while updating auth' });
  }
};
const logoutAllDevices = async (req, res) => {
  try {
    const studentId = req.session?.student?.student_id;
    if (!studentId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    // destroy all sessions for this student
    // if you use express-mysql-session:
    const sessionStore = req.sessionStore;

    sessionStore.all((err, sessions) => {
      if (err) {
        console.error('Session store error:', err);
        return res.status(500).json({ message: 'Error accessing session store' });
      }

      // find sessions belonging to this student
      const promises = [];
      for (const sid in sessions) {
        const sess = sessions[sid];
        if (sess.student && sess.student.student_id === studentId) {
          promises.push(
            new Promise((resolve, reject) => {
              sessionStore.destroy(sid, (err) => {
                if (err) reject(err);
                else resolve();
              });
            })
          );
        }
      }

      Promise.all(promises)
        .then(() => {
          res.json({ message: 'All sessions destroyed for this account' });
        })
        .catch((err) => {
          console.error('Error destroying sessions:', err);
          res.status(500).json({ message: 'Error destroying sessions' });
        });
    });
  } catch (error) {
    console.error('Logout all devices error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { registerStudent, getAllStudents, deactivateStudent, activateStudent, logoutStudent, updateStudent, changePassword, updateAuth, logoutAllDevices};
