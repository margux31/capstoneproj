const db = require('../config/db');

const createVolunteer = async (data) => {
  const {
    studentId,
    role,
    motivation,
    motivationOther,
    volunteeredBefore,
    pastRole,
    skills,
    skillsOther,
    available,
    team_preference,
    teamOther,
    agreement,
    event_id,
  } = data;

  const [result] = await db.query(
    `INSERT INTO volunteers 
      (student_id, role, motivation, motivation_other, volunteered_before, past_role, skills, skills_other, available, team_preference, team_other, agreement, id) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      studentId,
      role,
      motivation,
      motivationOther,
      volunteeredBefore,
      pastRole,
      skills,
      skillsOther,
      available,
      team_preference,
      teamOther,
      agreement,
      event_id,
    ]
  );

  return result;
};

// Get all volunteer applications by student
function getVolunteersByStudent(studentId) {
  return db.query(
    `SELECT v.*, e.event_name, e.start_date_time, e.end_date_time
     FROM volunteers v
     JOIN events e ON v.id = e.id
     WHERE v.student_id = ? ORDER BY v.created_at DESC`,
    [studentId]
  );
}

// Delete volunteer application
function deleteVolunteer(id) {
  return db.query(`DELETE FROM volunteers WHERE id = ?`, [id]);
}

module.exports = {
  createVolunteer,
  getVolunteersByStudent,
  deleteVolunteer
};
