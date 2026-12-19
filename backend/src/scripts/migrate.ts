import { sequelize } from '../config/database.js'
import { logger } from '../config/logger.js'
import { runMigrations } from '../migrations/runner.js'

runMigrations()
  .then(async () => {
    logger.info('database migrations completed')
    await sequelize.close()
  })
  .catch(async (error) => {
    logger.error(error)
    await sequelize.close().catch(() => undefined)
    process.exit(1)
  })
