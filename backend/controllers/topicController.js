const { Topic } = require("../models");
const { calculateReviewFields } = require("../utils/reviewCalculator");
const { Op } = require("sequelize");

exports.getAllTopics = async (req, res) => {
  try {
    const { subject, priority, topicType, status, reviewState, search, fromDate, toDate, sortBy, order } = req.query;

    const where = {};
    if (subject) where.subject = subject;
    if (priority) where.priority = priority;
    if (topicType) where.topicType = topicType;
    if (status) where.status = status;
    if (reviewState) where.reviewState = reviewState;
    if (search) {
      where.topic = { [Op.iLike]: `%${search}%` };
    }
    if (fromDate && toDate) {
      where.learnedOn = { [Op.between]: [fromDate, toDate] };
    }

    const sortField = sortBy || 'nextReview';
    const sortOrder = order || 'ASC';

    const topics = await Topic.findAll({
      where,
      order: [[sortField, sortOrder]],
    });

    res.json(topics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTopicById = async (req, res) => {
  try {
    const topic = await Topic.findByPk(req.params.id);
    if (!topic) return res.status(404).json({ message: "Topic not found" });
    res.json(topic);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createTopic = async (req, res) => {
  try {
    const calculated = calculateReviewFields(req.body);
    const topic = await Topic.create({ ...req.body, ...calculated });
    res.status(201).json(topic);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateTopic = async (req, res) => {
  try {
    const topic = await Topic.findByPk(req.params.id);
    if (!topic) return res.status(404).json({ message: "Topic not found" });

    const updatedData = { ...topic.toJSON(), ...req.body };
    const calculated = calculateReviewFields(updatedData);

    await topic.update({ ...req.body, ...calculated });
    res.json(topic);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.markReviewDone = async (req, res) => {
  try {
    const { review, doneDate } = req.body;
    const topic = await Topic.findByPk(req.params.id);
    if (!topic) return res.status(404).json({ message: "Topic not found" });

    const update = { [review]: doneDate };
    const merged = { ...topic.toJSON(), ...update };
    const calculated = calculateReviewFields(merged);

    await topic.update({ ...update, ...calculated });
    res.json(topic);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteTopic = async (req, res) => {
  try {
    const topic = await Topic.findByPk(req.params.id);
    if (!topic) return res.status(404).json({ message: "Topic not found" });
    await topic.destroy();
    res.json({ message: "Topic deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
