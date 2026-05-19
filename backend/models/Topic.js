const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Topic = sequelize.define("Topic", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  subject: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  topic: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  topicType: {
    type: DataTypes.ENUM(
      "Theory",
      "Code",
      "Theory + Code",
      "Formula",
      "Diagram",
      "Past Question",
      "Lab"
    ),
    allowNull: false,
  },
  priority: {
    type: DataTypes.ENUM("High", "Medium", "Low"),
    allowNull: false,
  },
  learnedOn: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  confidence: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5,
    },
  },
  recallPrompt: {
    type: DataTypes.TEXT,
  },
  notes: {
    type: DataTypes.TEXT,
  },
  // Due Dates
  d1Due: { type: DataTypes.DATEONLY },
  d3Due: { type: DataTypes.DATEONLY },
  d7Due: { type: DataTypes.DATEONLY },
  d14Due: { type: DataTypes.DATEONLY },
  d30Due: { type: DataTypes.DATEONLY },
  // Done Dates
  d1Done: { type: DataTypes.DATEONLY, allowNull: true },
  d3Done: { type: DataTypes.DATEONLY, allowNull: true },
  d7Done: { type: DataTypes.DATEONLY, allowNull: true },
  d14Done: { type: DataTypes.DATEONLY, allowNull: true },
  d30Done: { type: DataTypes.DATEONLY, allowNull: true },
  // Calculated Fields
  nextReview: { type: DataTypes.DATEONLY, allowNull: true },
  reviewsDone: { type: DataTypes.INTEGER, defaultValue: 0 },
  daysSinceLearned: { type: DataTypes.INTEGER, defaultValue: 0 },
  status: {
    type: DataTypes.ENUM("Active", "Completed", "Paused"),
    defaultValue: "Active",
  },
  reviewState: {
    type: DataTypes.ENUM(
      "Overdue",
      "Due Today",
      "Due Soon",
      "Upcoming",
      "Done for now",
      "Completed"
    ),
    defaultValue: "Upcoming",
  },
  lastDone: { type: DataTypes.DATEONLY, allowNull: true },
}, {
  timestamps: true,
});

module.exports = Topic;
