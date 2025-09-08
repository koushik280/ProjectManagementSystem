// routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const adminCtrl = require('../controllers/adminController');
const { ensureAuth, ensureRole } = require('../middleware/auth');

router.use(ensureAuth, ensureRole('a'));

router.get('/dashboard', adminCtrl.dashboard);

router.get('/projects/create', adminCtrl.showCreateProject);
router.post('/projects/create', adminCtrl.createProject);

router.get('/assign', adminCtrl.showAssign);
router.post('/assign', adminCtrl.assignProject);

router.post('/user-projects', adminCtrl.userProjectsJSON);

module.exports = router;
