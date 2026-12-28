# GPA Calculator: requirements

Version 2.0, 28 December 2026

## 1. Purpose

**Problem.** The average of the grades is not the GPA. Credit hours count, and people forget them.

**Users.** University students with credit hours and letter grades.

**Goal.** The right GPA and CGPA in one minute, and an answer to “which grades do I still need?”.

## 2. User stories

- As a student I see my GPA while I type my grades.
- As a planner I try another grade and see what it changes.
- As a student in the last year I know whether a CGPA of 3.50 is still possible.

## 3. Functional requirements

| No. | The app must | It is right when | Checked by |
|---|---|---|---|
| FR-1 | Keep semesters, and in each one courses with credit hours and a letter grade. | Both can be added, changed and removed, and they are still there after a restart. The same term cannot be there twice. | Browser check |
| FR-2 | Use the scale A 4.00, A- 3.67, B+ 3.33, B 3.00, B- 2.67, C+ 2.33, C 2.00, D 1.00, F 0. | The grade buttons show the points. | Unit test and browser check |
| FR-3 | Weigh each grade with its credit hours. | The example semester gives 3.60, all four together 3.47. | Unit test and browser check |
| FR-4 | Show the CGPA in a large ring with two decimals, and the GPA of each semester. | Both change as soon as a grade or an hour changes. | Browser check |
| FR-5 | Show the credit hours, and how many of them have a grade. | 41 with a grade in the example. | Unit test and browser check |
| FR-6 | Accept courses without a grade. | They do not count, and the semester shows how many grades are open. | Unit test and browser check |
| FR-7 | Show the semester GPA in the form while a grade is chosen. | An A in Physics shows 3.80 before it is saved. | Browser check |
| FR-8 | Compare the finished semesters in a chart. | Each column shows its number. | Browser check |
| FR-9 | Say which average the open courses need for a goal. | 3.62 for 3.50 in the example. A goal that cannot be reached, or cannot be missed any more, is named as that. | Unit test and browser check |
| FR-10 | Try grades for open courses. | The answer changes at once, and nothing is saved. | Browser check |
| FR-11 | Bring back a removed course. | Undo puts it back. A whole semester asks before it is deleted. | Browser check |
| FR-12 | Keep the subjects of version 1. | They become the current semester. | Script with an old database |
| FR-13 | Welcome a new person, who starts empty or with examples. | “Start” leaves no example behind, and never deletes the courses of someone who used version 1. | Browser check for a new installation, script with an old database |
| FR-14 | Save, delete and restore all data. | After deleting and restoring, the CGPA is the same. A backup of another app is refused. | Unit test and browser check |

“Unit test” means the tests in this repository. “Browser check” means a script that used the web version like a person. None of the points has been checked on a real phone yet.

## 4. Rules

- GPA = sum of (hours × points) ÷ sum of hours. The CGPA is the same sum over all semesters, not the average of the GPAs.
- Without hours the GPA is 0.00, not an error.
- An F counts in the hours.
- 3.50 and more: “Great semester!”. 3.00 and more: “Good. Keep going.”

## 5. Data

| Table | Content |
|---|---|
| semesters | id, term (year × 3, plus 0 for Spring, 1 for Summer, 2 for Fall), each term once |
| courses | id, semester_id, name, hours (0 or more), grade (one of the nine letters, or empty) |
| settings | one row: the goal |
| examples | one row after a new installation, while the examples may still be there |

The welcome pages offer four invented semesters to look around. “Start” removes them. Whoever comes from version 1 keeps everything and gets no examples.

## 6. Quality requirements

| Topic | Requirement |
|---|---|
| Offline | Everything works without internet. |
| Data | The data stays on the phone. The app sends nothing anywhere by itself. |
| Safe saving | Changes are saved one after another, in the order they were made. If saving fails, a message says so. |
| Backup | All data can be saved as a file, deleted, and restored. A wrong file changes nothing. |
| Light and dark | Follows the phone, or the choice in the settings. Text has a contrast of at least 4.5 to 1 in both. |
| Motion | Short, and less of it when the phone asks for less motion. |
| Small screens | Works from 360 points wide, without scrolling sideways. |
| Accessibility | Every button and field has a spoken name. State is never shown by colour alone where a mistake would matter. |
| Language | Short, plain English. |
| Platforms | Android 7 or newer, iOS 16.4 or newer, and current browsers. |

## 7. Not part of version 2

- A scale that can be edited in the app
- Rules for repeated courses, which differ between universities
- Reading grades from a university portal

## 8. Known limits

- Universities use different scales. Check yours before you trust the number.
- A new letter, such as C-, also needs a new database migration.
- A repeated course counts twice, unless the person removes the weaker one.
- The backup is a file that the person saves. Nothing is copied to a server automatically.
