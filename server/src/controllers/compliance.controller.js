const ComplianceTask = require('../models/ComplianceTask');

const getComplianceTasks = async (req, res, next) => {
  try {
    const { status, frequency } = req.query;
    const filter = { userId: req.user._id };
    if (frequency) filter.frequency = frequency;
    
    const now = new Date();
    const tasks = await ComplianceTask.find(filter).sort({ dueDate: 1 });
    
    // Dynamically update status based on due date
    const updatedTasks = tasks.map(task => {
      const t = task.toObject();
      if (t.status !== 'completed') {
        const dueDate = new Date(t.dueDate);
        if (dueDate < now) t.status = 'overdue';
        else if (dueDate <= new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)) t.status = 'due';
        else t.status = 'upcoming';
      }
      return t;
    });
    
    const filtered = status ? updatedTasks.filter(t => t.status === status) : updatedTasks;
    
    // Calculate compliance score
    const total = updatedTasks.length;
    const completed = updatedTasks.filter(t => t.status === 'completed').length;
    const overdue = updatedTasks.filter(t => t.status === 'overdue').length;
    const complianceScore = total > 0 ? Math.round(((completed) / total) * 100) : 100;
    
    res.json({
      success: true,
      data: filtered,
      stats: { total, completed, overdue, due: updatedTasks.filter(t => t.status === 'due').length, upcoming: updatedTasks.filter(t => t.status === 'upcoming').length, complianceScore }
    });
  } catch (error) { next(error); }
};

const markComplete = async (req, res, next) => {
  try {
    const task = await ComplianceTask.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    
    task.status = 'completed';
    task.completedAt = new Date();
    
    if (req.file) {
      task.evidenceDocuments.push({
        originalName: req.file.originalname,
        filePath: req.file.path
      });
    }
    
    // If recurring, create next occurrence
    const frequencyDays = { monthly: 30, quarterly: 90, 'half-yearly': 180, yearly: 365 };
    if (task.frequency !== 'one-time' && frequencyDays[task.frequency]) {
      await ComplianceTask.create({
        userId: task.userId,
        profileId: task.profileId,
        applicationId: task.applicationId,
        approvalId: task.approvalId,
        taskName: task.taskName,
        description: task.description,
        frequency: task.frequency,
        category: task.category,
        issuingAuthority: task.issuingAuthority,
        filingUrl: task.filingUrl,
        dueDate: new Date(Date.now() + frequencyDays[task.frequency] * 24 * 60 * 60 * 1000),
        status: 'upcoming'
      });
    }
    
    await task.save();
    res.json({ success: true, data: task, message: 'Task marked as completed.' });
  } catch (error) { next(error); }
};

const getUpcomingCalendar = async (req, res, next) => {
  try {
    const thirtyDaysLater = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const tasks = await ComplianceTask.find({
      userId: req.user._id,
      status: { $ne: 'completed' },
      dueDate: { $lte: thirtyDaysLater }
    }).sort({ dueDate: 1 });
    
    res.json({ success: true, data: tasks });
  } catch (error) { next(error); }
};

module.exports = { getComplianceTasks, markComplete, getUpcomingCalendar };
