// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/authController');

router.get('/admin/register', authCtrl.showAdminRegister);
router.post('/admin/register', authCtrl.registerAdmin);

router.get('/user/register', authCtrl.showUserRegister);
router.post('/user/register', authCtrl.registerUser);

router.get('/login', authCtrl.showLogin);
router.post('/login', authCtrl.login);

router.post('/token', authCtrl.refreshToken);
router.get('/logout', authCtrl.logout);

module.exports = router;
