import type { SQLiteDatabase } from 'expo-sqlite';

import type { Course } from '../domain/gpa';
import type { Semester, Term } from '../domain/semesters';

export type AcademicRecord = { semesters: Semester[]; courses: Course[]; goal: number; hasExamples: boolean };

export async function loadRecord(db: SQLiteDatabase): Promise<AcademicRecord> {
  const settings = await db.getFirstAsync<{ goal: number }>('SELECT goal FROM settings');
  return {
    semesters: await db.getAllAsync<Semester>('SELECT id, term FROM semesters ORDER BY term'),
    courses: await db.getAllAsync<Course>('SELECT id, semester_id AS semesterId, name, hours, grade FROM courses ORDER BY id'),
    goal: settings?.goal ?? 3.5,
    hasExamples: (await db.getFirstAsync('SELECT id FROM examples')) !== null,
  };
}

/** The database refuses a term that is there already. */
export async function addSemester(db: SQLiteDatabase, term: Term): Promise<number> {
  return (await db.runAsync('INSERT INTO semesters (term) VALUES (?)', term)).lastInsertRowId;
}

export async function moveSemester(db: SQLiteDatabase, id: number, term: Term): Promise<void> {
  await db.runAsync('UPDATE semesters SET term = ? WHERE id = ?', term, id);
}

/** Its courses go with it. */
export async function removeSemester(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM semesters WHERE id = ?', id);
}

export async function addCourse(db: SQLiteDatabase, course: Omit<Course, 'id'>): Promise<void> {
  await db.runAsync('INSERT INTO courses (semester_id, name, hours, grade) VALUES (?, ?, ?, ?)', course.semesterId, course.name, course.hours, course.grade);
}

export async function saveCourse(db: SQLiteDatabase, course: Course): Promise<void> {
  await db.runAsync('UPDATE courses SET name = ?, hours = ?, grade = ? WHERE id = ?', course.name, course.hours, course.grade, course.id);
}

export async function removeCourse(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM courses WHERE id = ?', id);
}

export async function saveGoal(db: SQLiteDatabase, goal: number): Promise<void> {
  await db.runAsync('UPDATE settings SET goal = ?', goal);
}
