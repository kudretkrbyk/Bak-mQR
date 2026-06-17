import { sequelize } from "../config/database.js";
import { logger } from "../config/logger.js";
import "../models/index.js";
import { seedDemoData } from "../seeders/seed.js";

async function main() {
  await sequelize.authenticate();
  await sequelize.sync();
  await seedDemoData();
  logger.info("database setup completed");
  await sequelize.close();
}

main().catch(async (error) => {
  logger.error(error);
  await sequelize.close().catch(() => undefined);
  process.exit(1);
});
