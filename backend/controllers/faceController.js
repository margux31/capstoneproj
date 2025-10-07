const { saveFaceImage, getFaceImageByStudentId } = require('../models/faceModel');

// Register face descriptor
const registerFace = async (req, res) => {
  try {
    const studentId = req.session?.student?.student_id;
    if (!studentId) return res.status(401).json({ error: 'Not authenticated' });

    const { descriptor } = req.body;
    if (!descriptor) return res.status(400).json({ error: 'No descriptor provided' });

    await saveFaceImage(studentId, JSON.stringify(descriptor));
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save face' });
  }
};

const verifyFace = async (req, res) => {
  try {
    const studentId = req.session?.student?.student_id;
    if (!studentId) return res.status(401).json({ error: 'Not authenticated' });

    const { descriptor } = req.body;
    if (!descriptor) return res.status(400).json({ error: 'No descriptor provided' });

    const stored = await getFaceImageByStudentId(studentId);
    if (!stored) return res.status(404).json({ error: 'Face not registered' });

    const storedDescriptor = JSON.parse(stored);

    if (descriptor.length !== storedDescriptor.length) {
      return res.status(400).json({ error: 'Invalid descriptor length' });
    }

    // Euclidean distance
    const distance = Math.sqrt(
      storedDescriptor.reduce((sum, val, i) => sum + Math.pow(val - descriptor[i], 2), 0)
    );

    const verified = distance < 0.45; // tight threshold
    res.json({ verified, distance });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Verification failed' });
  }
};

const checkFace = async (req, res) => {
  try {
    const studentId = req.session?.student?.student_id;
    if (!studentId) return res.status(401).json({ error: 'Not authenticated' });

    const stored = await getFaceImageByStudentId(studentId);
    res.json({ registered: !!stored });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to check face' });
  }
};


module.exports = { registerFace, verifyFace, checkFace };
