const express = require('express');
const router = express.Router();
const { registerFace, verifyFace, checkFace} = require('../controllers/faceController');

router.post('/register', registerFace);
router.post('/verify', verifyFace);
router.get('/check', checkFace);

module.exports = router;
