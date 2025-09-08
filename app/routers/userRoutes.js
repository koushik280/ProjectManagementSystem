// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const userCtrl = require('../controllers/userController');
const { ensureAuth, ensureRole } = require('../middleware/auth');

router.use(ensureAuth, ensureRole('u'));

router.get('/dashboard', userCtrl.dashboard);

router.post('/project/:id/status', userCtrl.updateProjectStatus);

module.exports = router;
