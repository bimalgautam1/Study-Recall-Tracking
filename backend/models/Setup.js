const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Setup = sequelize.define("Setup", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  startDate: {
    type: DataTypes.DATEONLY,
  },
  endDate: {
    type: DataTypes.DATEONLY,
  },
  examDate: {
    type: DataTypes.DATEONLY,
  },
  subjects: {
    type: DataTypes.JSON,
    defaultValue: ["Java", "Operating System", "DSA", "Probability"],
  },
  reviewIntervals: {
    type: DataTypes.JSON,
    defaultValue: [1, 3, 7, 14, 30],
  },
}, {
  timestamps: true,
});

module.exports = Setup;
