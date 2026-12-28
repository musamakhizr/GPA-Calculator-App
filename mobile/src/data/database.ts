import type { SQLiteDatabase } from 'expo-sqlite';

import { migrate } from '../kit/data/database';
import { EXAMPLES, term } from './examples';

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

  // Version 2 has several semesters, and courses that have no grade yet.
  `CREATE TABLE semesters (id INTEGER PRIMARY KEY AUTOINCREMENT, term INTEGER NOT NULL UNIQUE);
   CREATE TABLE courses (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     semester_id INTEGER NOT NULL REFERENCES semesters (id) ON DELETE CASCADE,
     name TEXT NOT NULL,
     hours REAL NOT NULL CHECK (hours >= 0),
     grade TEXT CHECK (grade IN ('A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'D', 'F'))
   );
   CREATE INDEX courses_of_semester ON courses (semester_id);

   -- There is only one row of settings.
   CREATE TABLE settings (id INTEGER PRIMARY KEY CHECK (id = 1), goal REAL NOT NULL CHECK (goal BETWEEN 0 AND 4));
   INSERT INTO settings VALUES (1, 3.5);

   -- What was there becomes the current semester.
   INSERT INTO semesters (id, term) SELECT 3, ${term(0)} WHERE EXISTS (SELECT 1 FROM subjects);
   INSERT INTO courses (semester_id, name, hours, grade) SELECT 3, name, hours, grade FROM subjects ORDER BY id;
   DROP TABLE subjects;

   -- One row while the app may hold invented examples: only after a new installation.
   CREATE TABLE examples (id INTEGER PRIMARY KEY CHECK (id = 1));`,
];

/** What the person has written, parents before children. For backup, restore and delete. */
export const TABLES = ['semesters', 'courses', 'examples'];

export async function prepareDatabase(db: SQLiteDatabase): Promise<void> {
  const before = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  await migrate(db, MIGRATIONS);
  // Only a new installation gets examples. Whoever used version 1 keeps exactly what they had.
  if (!before?.user_version) await db.withTransactionAsync(() => db.execAsync(EXAMPLES));
}
