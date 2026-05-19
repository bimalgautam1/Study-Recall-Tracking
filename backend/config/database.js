const { Sequelize } = require("sequelize");
require("dotenv").config();

const DATABASE_URL = process.env.SUPABASE_URL;

// Parse the connection URL to extract components for better control
const parsedUrl = new URL(DATABASE_URL);

const sequelize = new Sequelize({
  dialect: 'postgres',
  host: parsedUrl.hostname,
  port: parsedUrl.port || 5432,
  username: parsedUrl.username,
  password: parsedUrl.password,
  database: parsedUrl.pathname.replace('/', ''),
  define: {
    timestamps: true,
    underscored: true,
  },
  dialectOptions: {
    // Force IPv4 by setting family to 4
    family: 4,
    // Supabase requires SSL connection
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

const connectDatabase = async () => {
  try {

    // await syncDatabase(); 
    await sequelize.authenticate();
    console.log("✅ Database connection established successfully.");
  } catch (error) {
    console.error("❌ Unable to connect to the database:", error);
    throw error;
  }
};

const syncDatabase = async () => {
  try {
    // alter: true helps keep tables in sync with models without dropping data
    // force: false is safer for preserving data
    await sequelize.sync({ alter: true });
    console.log("✅ Database tables synchronized successfully.");
  } catch (error) {
    console.error("❌ Unable to sync database:", error);
    throw error;
  }
};

module.exports = {
  connectDatabase,
  sequelize,
  syncDatabase
};
