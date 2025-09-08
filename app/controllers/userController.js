// controllers/userController.js
const Project = require('../models/Project');

module.exports = {
  dashboard: async (req, res) => {
    try {
      const userId = req.user._id;
      const projects = await Project.find({ assignedTo: userId });
      return res.render('user/dashboard', { projects, messages: [] });
    } catch (err) {
      console.error(err);
      return res.status(500).send('Server error');
    }
  },

  updateProjectStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const valid = ['on-going','Almost end','Finish Project'];
      if (!valid.includes(status)) return res.status(400).send('Invalid status');

      const p = await Project.findById(id);
      if (!p) return res.status(404).send('Not found');
      if (!p.assignedTo || p.assignedTo.toString() !== req.user._id.toString()) return res.status(403).send('Not allowed');

      p.status = status;
      await p.save();
      return res.redirect('/user/dashboard');
    } catch (err) {
      console.error(err);
      return res.redirect('/user/dashboard');
    }
  }
};
