// controllers/adminController.js
const User = require('../models/User');
const Project = require('../models/Project');

module.exports = {
  dashboard: async (req, res) => {
    try {
      const users = await User.find({ utype: 'u' }).sort('email');
      const projects = await Project.find().populate('assignedTo').sort('-createdAt');
      res.render('admin/dashboard', { users, projects, selectedUserProjects: null, selectedUser: null, messages: [] });
    } catch (err) {
      console.error(err);
      return res.status(500).send('Server error');
    }
  },

  showCreateProject: (req, res) => res.render('admin/create_project', { errors: [] }),

  createProject: async (req, res) => {
    const { name } = req.body;
    if (!name) return res.render('admin/create_project', { errors: ['Name required'] });
    try {
      const p = new Project({ name, createdBy: req.user._id });
      await p.save();
      return res.redirect('/admin/dashboard');
    } catch (err) {
      console.error(err);
      return res.render('admin/create_project', { errors: ['Server error'] });
    }
  },

  showAssign: async (req, res) => {
    const users = await User.find({ utype: 'u' }).sort('email');
    const projects = await Project.find({ assignedTo: null });
    return res.render('admin/assign', { users, projects, errors: [] });
  },

  assignProject: async (req, res) => {
    try {
      const { userId, projectId } = req.body;
      if (!userId || !projectId) {
        const users = await User.find({ utype: 'u' }).sort('email');
        const projects = await Project.find({ assignedTo: null });
        return res.render('admin/assign', { users, projects, errors: ['Select user and project'] });
      }
      await Project.findByIdAndUpdate(projectId, { assignedTo: userId });
      return res.redirect('/admin/dashboard');
    } catch (err) {
      console.error(err);
      return res.redirect('/admin/dashboard');
    }
  },

  userProjectsJSON: async (req, res) => {
    const { userId } = req.body;
    if (!userId) return res.json({ ok: false, msg: 'userId required' });
    const projects = await Project.find({ assignedTo: userId });
    return res.json({ ok: true, projects });
  }
};
