const db = require('../config/db');

const saveFaceImage = async (studentId, descriptor) => {
  const sql = `
    INSERT INTO face_images (student_id, image)
    VALUES (?, ?)
    ON DUPLICATE KEY UPDATE image = VALUES(image)
  `;
  const [result] = await db.query(sql, [studentId, descriptor]);
  return result.insertId;
};

const getFaceImageByStudentId = async (studentId) => {
  const sql = `SELECT image FROM face_images WHERE student_id = ? LIMIT 1`;
  const [rows] = await db.query(sql, [studentId]);
  if (!rows.length) return null;
  return rows[0].image;
};

module.exports = { saveFaceImage, getFaceImageByStudentId };
