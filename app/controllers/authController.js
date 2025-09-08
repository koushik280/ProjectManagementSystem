// controllers/authController.js
const User = require('../models/User');
const { signAccess, signRefresh, verifyRefresh } = require('../helper/jwt');

async function setTokensAndCookie(res, user) {
  const access = signAccess({ userId: user._id.toString(), email: user.email, utype: user.utype });
  const refresh = signRefresh({ userId: user._id.toString(), email: user.email, utype: user.utype });
  user.refreshToken = refresh;
  await user.save();
  res.cookie('access_token', access, { httpOnly: true, maxAge: 15 * 60 * 1000 });
  res.cookie('refresh_token', refresh, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
}

module.exports = {
  showAdminRegister: (req, res) => res.render('auth/register', { type: 'admin', errors: [] }),
  showUserRegister: (req, res) => res.render('auth/register', { type: 'user', errors: [] }),
  registerAdmin: async (req, res) => {
    const { email, password, confirmPassword } = req.body;
    const errors = [];
    if (!email || !password || !confirmPassword) errors.push('All fields required');
    if (password !== confirmPassword) errors.push('Passwords do not match');
    if (errors.length) return res.render('auth/register', { type: 'admin', errors });

    try {
      const existing = await User.findOne({ email });
      if (existing) return res.render('auth/register', { type: 'admin', errors: ['Email already registered'] });

      const user = new User({ email, password, utype: 'a' });
      await user.save();
      await setTokensAndCookie(res, user);
      return res.redirect('/admin/dashboard');
    } catch (err) {
      console.error(err);
      return res.render('auth/register', { type: 'admin', errors: ['Server error'] });
    }
  },

  registerUser: async (req, res) => {
    const { email, password, confirmPassword } = req.body;
    const errors = [];
    if (!email || !password || !confirmPassword) errors.push('All fields required');
    if (password !== confirmPassword) errors.push('Passwords do not match');
    if (errors.length) return res.render('auth/register', { type: 'user', errors });

    try {
      const existing = await User.findOne({ email });
      if (existing) return res.render('auth/register', { type: 'user', errors: ['Email already registered'] });

      const user = new User({ email, password, utype: 'u' });
      await user.save();
      await setTokensAndCookie(res, user);
      return res.redirect('/user/dashboard');
    } catch (err) {
      console.error(err);
      return res.render('auth/register', { type: 'user', errors: ['Server error'] });
    }
  },

  showLogin: (req, res) => res.render('auth/login', { errors: [] }),

  login: async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.render('auth/login', { errors: ['All fields required'] });
    try {
      const user = await User.findOne({ email });
      if (!user) return res.render('auth/login', { errors: ['Invalid credentials'] });
      const ok = await user.comparePassword(password);
      if (!ok) return res.render('auth/login', { errors: ['Invalid credentials'] });

      await setTokensAndCookie(res, user);
      if (user.utype === 'a') return res.redirect('/admin/dashboard');
      return res.redirect('/user/dashboard');
    } catch (err) {
      console.error(err);
      return res.render('auth/login', { errors: ['Server error'] });
    }
  },

  refreshToken: async (req, res) => {
    const refresh = req.cookies?.refresh_token;
    if (!refresh) return res.status(401).json({ ok: false, msg: 'No refresh token' });
    try {
      const payload = verifyRefresh(refresh);
      const user = await User.findById(payload.userId);
      if (!user || !user.refreshToken) return res.status(401).json({ ok: false, msg: 'Invalid refresh' });
      if (user.refreshToken !== refresh) return res.status(401).json({ ok: false, msg: 'Invalid refresh' });

      const access = signAccess({ userId: user._id.toString(), email: user.email, utype: user.utype });
      const newRefresh = signRefresh({ userId: user._id.toString(), email: user.email, utype: user.utype });
      user.refreshToken = newRefresh;
      await user.save();

      res.cookie('access_token', access, { httpOnly: true, maxAge: 15 * 60 * 1000 });
      res.cookie('refresh_token', newRefresh, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
      return res.json({ ok: true });
    } catch (err) {
      return res.status(401).json({ ok: false, msg: 'Invalid refresh' });
    }
  },

  logout: async (req, res) => {
    const refresh = req.cookies?.refresh_token;
    if (refresh) {
      try {
        const payload = verifyRefresh(refresh);
        const user = await User.findById(payload.userId);
        if (user) {
          user.refreshToken = null;
          await user.save();
        }
      } catch (e) {
        // ignore parse errors
      }
    }
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return res.redirect('/login');
  }
};
