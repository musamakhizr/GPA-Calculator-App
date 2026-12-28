/** Half-years since the year 0: January to July is one, August to December the next. */
const HALF = `(CAST(strftime('%Y', 'now', 'localtime') AS INTEGER) * 2 + (CAST(strftime('%m', 'now', 'localtime') AS INTEGER) >= 8))`;
/** The Spring or Fall term this many half-years ago, as in src/domain/semesters.ts. */
export const term = (ago: number) => `((${HALF} - ${ago}) / 2) * 3 + ((${HALF} - ${ago}) % 2) * 2`;

/** Invented semesters for a look around. The courses of version 1 become the last semester, between older ones and the current one. */
export const EXAMPLES = `
  UPDATE semesters SET term = ${term(1)} WHERE id = 3;
  INSERT INTO semesters (id, term) VALUES (1, ${term(3)}), (2, ${term(2)}), (4, ${term(0)});
  INSERT INTO courses (semester_id, name, hours, grade) VALUES
    (1, 'Introduction to Computing', 3, 'B+'), (1, 'Discrete Maths', 3, 'B-'), (1, 'Functional English', 3, 'A-'), (1, 'Pakistan Studies', 2, 'A'),
    (2, 'Data Structures', 4, 'B+'), (2, 'Linear Algebra', 3, 'B'), (2, 'Digital Logic', 3, 'B'), (2, 'Communication Skills', 3, 'A'),
    (4, 'Operating Systems', 4, NULL), (4, 'Statistics', 3, NULL), (4, 'Computer Networks', 3, NULL), (4, 'Islamic Studies', 2, 'A');
  INSERT INTO examples VALUES (1);
`;
