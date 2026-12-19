import { app } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { sequelize } from './config/database.js';
import './models/index.js';
import { seedDemoData } from './seeders/seed.js';
import { startReminderScheduler } from './jobs/reminderScheduler.js';
import { runMigrations } from './migrations/runner.js';
async function bootstrap() {
    await sequelize.authenticate();
    await sequelize.sync();
    await runMigrations();
    if (env.NODE_ENV === 'development')
        await seedDemoData();
    startReminderScheduler();
    app.listen(env.PORT, () => logger.info({ port: env.PORT }, 'backend started'));
}
bootstrap().catch((error) => {
    logger.error(error);
    process.exit(1);
});
