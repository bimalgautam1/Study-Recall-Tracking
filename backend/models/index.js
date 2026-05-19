const { sequelize } = require("../config/database");
const Topic = require("./Topic");
const Setup = require("./Setup");

const db = {
  sequelize,
  Topic,
  Setup,
};

module.exports = db;
