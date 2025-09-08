// middleware/auth.js
const { verifyAccess, verifyRefresh, signAccess, signRefresh } = require('../helper/jwt');
const User = require('../models/User');

async function tryRefreshAndSetCookies(req, res) {
  const refresh = req.cookies?.refresh_token;
  if (!refresh) return false;
  try {
    const payload = verifyRefresh(refresh);
    // verify that refresh token matches DB record for the user
    const user = await User.findById(payload.userId);
    if (!user || !user.refreshToken) return false;
    if (user.refreshToken !== refresh) return false;

    // Issue new tokens
    const newAccess = signAccess({ userId: user._id.toString(), email: user.email, utype: user.utype });
    const newRefresh = signRefresh({ userId: user._id.toString(), email: user.email, utype: user.utype });

    // Save new refresh token on user doc
    user.refreshToken = newRefresh;
    await user.save();

    // Set cookies
    res.cookie('access_token', newAccess, { httpOnly: true, maxAge: 15 * 60 * 1000 }); // 15min
    res.cookie('refresh_token', newRefresh, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 }); // 7d
    return true;
  } catch (err) {
    return false;
  }
}

module.exports = {
  ensureAuth: async (req, res, next) => {
    const token = req.cookies?.access_token;
    if (!token) {
      // try refresh
      const ok = await tryRefreshAndSetCookies(req, res);
      if (!ok) return res.redirect('/login');
      // new access token set — set req.user from cookie
      try {
        const payload = verifyAccess(req.cookies.access_token);
        req.user = { _id: payload.userId, email: payload.email, utype: payload.utype };
        return next();
      } catch (err) {
        return res.redirect('/login');
      }
    }
    try {
      const payload = verifyAccess(token);
      req.user = { _id: payload.userId, email: payload.email, utype: payload.utype };
      return next();
    } catch (err) {
      // try refresh
      const ok = await tryRefreshAndSetCookies(req, res);
      if (!ok) return res.redirect('/login');
      try {
        const payload2 = verifyAccess(req.cookies.access_token);
        req.user = { _id: payload2.userId, email: payload2.email, utype: payload2.utype };
        return next();
      } catch (e) {
        return res.redirect('/login');
      }
    }
  },

  ensureRole: (role) => {
    return (req, res, next) => {
      // ensureAuth should have set req.user; if not, block
      if (!req.user) return res.status(403).send('Forbidden');
      if (req.user.utype !== role) return res.status(403).send('Forbidden');
      return next();
    };
  }
};
