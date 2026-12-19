import { readFile } from 'node:fs/promises'
import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { QueryTypes } from 'sequelize'
import { sequelize } from '../config/database.js'

const migrationsDirectory = fileURLToPath(new URL('.', import.meta.url))

export async function runMigrations() {
  await sequelize.query(
    'CREATE TABLE IF NOT EXISTS schema_migrations (id VARCHAR(255) NOT NULL PRIMARY KEY, appliedAt DATETIME NOT NULL)',
  )
  const files = (await readdir(migrationsDirectory))
    .filter((file) => file.endsWith('.sql'))
    .sort()
  for (const file of files) {
    const applied = await sequelize.query<{ id: string }>(
      'SELECT id FROM schema_migrations WHERE id = ?',
      {
        replacements: [file],
        type: QueryTypes.SELECT,
      },
    )
    if (applied.length) continue
    const sql = await readFile(join(migrationsDirectory, file), 'utf8')
    await sequelize.transaction(async (transaction) => {
      for (const statement of sql
        .split(';')
        .map((part) => part.trim())
        .filter(Boolean)) {
        await sequelize.query(statement, { transaction })
      }
      await sequelize.query(
        'INSERT INTO schema_migrations (id, appliedAt) VALUES (?, UTC_TIMESTAMP())',
        {
          replacements: [file],
          transaction,
        },
      )
    })
  }
}
