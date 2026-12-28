# GPA Calculator: architecture

## Overview

One app on one phone. There is no server.

```
mobile/
  src/app/           the pages and tabs (Expo Router), one short file for each address
  src/brand.ts       name and colours of the app
  src/store.ts       the data for all screens, and one queue for changes
  src/domain/        the rules and sums, as plain functions with tests
  src/data/          reads and writes the database
  src/features/      the screens and their parts
  src/kit/           colours, motion and components, the same in all my apps
```

The parts depend on each other in one direction:

```
features  ->  data  ->  domain
```

`domain` knows nothing about screens, storage or React. So the sums can be tested in milliseconds, and the look can change without touching a rule.

## Decisions

### The scale is one table in `src/domain/gpa.ts`

Universities differ. To change the points, change this table. The grade picker and the sums follow.

### The database accepts only known grades

A wrong letter would quietly spoil the average.

### A course may have no grade yet

A missing grade is empty in the database, not an F and not a guess. The sums skip it, and the planner uses its credit hours.

### A term is one number

Year times three, plus 0, 1 or 2 for Spring, Summer and Fall. So terms sort by themselves, and the database can refuse the same term twice.

### The planner solves for the average

All hours times the goal, minus the points so far, divided by the open hours. Above 4 the goal cannot be reached, and the app says so with the best possible result. Grades that are only tried never reach the database.

### Data from version 1 moves along

Version 1 had one list of subjects. A migration makes it the semester of today. Only a new installation gets the invented semesters. The database remembers that, so “Start” on the welcome pages deletes examples and never the courses of somebody.

### SQLite on the phone, and a queue for writes

The database enforces its own limits with CHECK and UNIQUE, so wrong data cannot get in. The store runs one change after another. If one fails, a message says so and the screen shows what is really saved.

### One kit for all screens

`src/kit` has the colours, motion, buttons, sheets, charts, the welcome pages and the settings. It is developed in a project of its own and copied into the app, so this repository works alone. Nothing in the kit knows this app: colours come from `src/brand.ts`. Every pair of text and background colour is tested for a contrast of 4.5 to 1, in the light and the dark theme.

### Motion explains, it does not decorate

A sheet follows the finger, a new row fades in, a bar grows to its value. Movement runs on the UI thread with Reanimated and takes about a quarter of a second. When the phone asks for less motion, there is less motion.

### A backup is a plain file

The settings can save all tables as one JSON file and bring them back. The file names the app and the version of the database. A file of another app or of a newer version is refused before anything is changed, and restoring is one transaction: everything or nothing.

## Changing the database

Add a new entry to `MIGRATIONS` in `src/data/database.ts`. Never edit an entry that people already have on their phones. The app runs the missing ones at the next start, each in one transaction.
