import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'gpa-calculator.db';

/**
 * Each entry moves the database one version up. Never edit an entry that has shipped: add a new one.
 */
const MIGRATIONS = [
  `CREATE TABLE subjects (
     id INTEGER PRIMARY KEY,
     name TEXT NOT NULL,
     hours REAL NOT NULL CHECK (hours >= 0),
     grade TEXT NOT NULL CHECK (grade IN ('A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'D', 'F'))
   );

   -- An example semester, so the first screen is not empty.
   INSERT INTO subjects (name, hours, grade) VALUES
     ('Programming', 4, 'A'),
     ('Calculus', 3, 'B+'),
     ('Databases', 3, 'A-'),
     ('English', 2, 'A'),
     ('Physics', 3, 'B');`,
];

export async function prepareDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  for (let version = row?.user_version ?? 0; version < MIGRATIONS.length; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[version]!);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
