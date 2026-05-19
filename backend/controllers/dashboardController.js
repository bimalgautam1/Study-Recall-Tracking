const { Topic } = require("../models");
const { sequelize } = require("../config/database");
const { Op } = require("sequelize");

exports.getSummary = async (req, res) => {
  try {
    const totalTopics = await Topic.count();
    const activeTopics = await Topic.count({ where: { status: 'Active' } });
    const completedTopics = await Topic.count({ where: { status: 'Completed' } });
    const pausedTopics = await Topic.count({ where: { status: 'Paused' } });

    const overdueTopics = await Topic.count({ where: { reviewState: 'Overdue' } });
    const dueTodayTopics = await Topic.count({ where: { reviewState: 'Due Today' } });
    const dueSoonTopics = await Topic.count({ where: { reviewState: 'Due Soon' } });
    const upcomingTopics = await Topic.count({ where: { reviewState: 'Upcoming' } });

    const avgConf = await Topic.findAll({
      attributes: [[sequelize.fn('AVG', sequelize.col('confidence')), 'avgConf']],
      raw: true
    });

    const reviewsCompleted = await Topic.sum('reviews_done');
    // reviewsPending: total possible (5 * totalTopics) - reviewsCompleted
    const reviewsPending = (totalTopics * 5) - (reviewsCompleted || 0);

    res.json({
      totalTopics,
      activeTopics,
      completedTopics,
      pausedTopics,
      overdueTopics,
      dueTodayTopics,
      dueSoonTopics,
      upcomingTopics,
      averageConfidence: parseFloat(avgConf[0].avgConf || 0).toFixed(1),
      reviewsCompleted: reviewsCompleted || 0,
      reviewsPending: reviewsPending < 0 ? 0 : reviewsPending
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getSubjectsStats = async (req, res) => {
  try {
    const stats = await Topic.findAll({
      attributes: [
        'subject',
        [sequelize.fn('COUNT', sequelize.col('id')), 'topicCount'],
        [sequelize.fn('AVG', sequelize.col('reviews_done')), 'avgCompletion']
      ],
      group: ['subject'],
      raw: true
    });

    const formatted = stats.map(s => ({
      subject: s.subject,
      count: parseInt(s.topicCount),
      completionPercentage: Math.round((parseFloat(s.avgCompletion) / 5) * 100)
    }));

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPriorityStats = async (req, res) => {
  try {
    const stats = await Topic.findAll({
      attributes: [
        'priority',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['priority'],
      raw: true
    });
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getReviewStateStats = async (req, res) => {
  try {
    const stats = await Topic.findAll({
      attributes: [
        'review_state',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['review_state'],
      raw: true
    });
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
