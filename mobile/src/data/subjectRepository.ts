import type { SQLiteDatabase } from 'expo-sqlite';

import type { Subject } from '../domain/gpa';

export function listSubjects(db: SQLiteDatabase): Promise<Subject[]> {
  return db.getAllAsync<Subject>('SELECT id, name, hours, grade FROM subjects ORDER BY id');
}

export async function addSubject(db: SQLiteDatabase): Promise<Subject> {
  const subject = { name: '', hours: 3, grade: 'B' } as const;
  const { lastInsertRowId } = await db.runAsync(
    'INSERT INTO subjects (name, hours, grade) VALUES (?, ?, ?)',
    subject.name,
    subject.hours,
    subject.grade,
  );
  return { id: lastInsertRowId, ...subject };
}

export async function saveSubject(db: SQLiteDatabase, subject: Subject): Promise<void> {
  await db.runAsync(
    'UPDATE subjects SET name = ?, hours = ?, grade = ? WHERE id = ?',
    subject.name,
    subject.hours,
    subject.grade,
    subject.id,
  );
}

export async function removeSubject(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM subjects WHERE id = ?', id);
}

export async function removeAllSubjects(db: SQLiteDatabase): Promise<void> {
  await db.runAsync('DELETE FROM subjects');
}
