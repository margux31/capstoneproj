const express = require('express');
const router = express.Router();
const { 
  submitVolunteerApplication, 
  getVolunteers, 
  cancelVolunteerApplication 
} = require('../controllers/volunteerController');

router.post('/volunteers/apply', submitVolunteerApplication);

router.get('/volunteers', getVolunteers);

router.delete('/volunteers/:id', cancelVolunteerApplication);

module.exports = router;
