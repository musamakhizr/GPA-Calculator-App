# GPA Calculator: requirements

Version 1.0, 27 December 2026

## 1. Purpose

**Problem.** The average of the grades is not the GPA. Credit hours count, and people forget them.

**Users.** University students with credit hours and letter grades.

**Goal.** The right GPA in one minute, and an answer to “what if I get an A in Physics?”.

## 2. User stories

- As a student I see my GPA while I type my grades.
- As a planner I try another grade and see what it changes.

## 3. Functional requirements

| No. | The app must | It is right when | Checked by |
|---|---|---|---|
| FR-1 | Keep a list of subjects with credit hours and a letter grade. | Subjects can be added and removed, and they are still there after a restart. | Browser check |
| FR-2 | Use the scale A 4.00, A- 3.67, B+ 3.33, B 3.00, B- 2.67, C+ 2.33, C 2.00, D 1.00, F 0. | The grade buttons show the points. | Unit test and browser check |
| FR-3 | Weigh each grade with its credit hours. | The example semester gives 3.60. | Unit test and browser check |
| FR-4 | Show the GPA in a large ring with two decimals. | It changes as soon as a grade or an hour changes. | Browser check |
| FR-5 | Show the total credit hours. | 15 in the example. | Unit test and browser check |
| FR-6 | Start a new semester. | It needs two taps within four seconds. | Browser check |

“Unit test” means the tests in this repository. “Browser check” means a script that used the web version like a person. None of the points has been checked on a real phone yet.

## 4. Rules

- GPA = sum of (hours × points) ÷ sum of hours.
- Without hours the GPA is 0.00, not an error.
- An F counts in the hours.
- 3.50 and more: “Great semester!”. 3.00 and more: “Good. Keep going.”

## 5. Data

| Table | Content |
|---|---|
| subjects | id, name, hours (0 or more), grade (one of the nine letters) |

The first start adds a few invented examples, so the screen is not empty.

## 6. Quality requirements

| Topic | Requirement |
|---|---|
| Offline | Everything works without internet. |
| Data | The data stays on the phone. The app sends nothing anywhere by itself. |
| Safe saving | Changes are saved one after another, in the order they were made. If saving fails, a red message says so. |
| Small screens | Works from 360 points wide, without scrolling sideways. |
| Accessibility | Every button and field has a spoken name. State is never shown by colour alone where a mistake would matter. |
| Language | Short, plain English. |
| Platforms | Android 7 or newer, iOS 16.4 or newer, and current browsers. |

## 7. Not part of version 1

- CGPA over several semesters
- A scale that can be edited in the app
- A target: “which grade do I need?”

## 8. Known limits

- Universities use different scales. Check yours before you trust the number.
- A new letter, such as C-, also needs a new database migration.
- One semester at a time.
