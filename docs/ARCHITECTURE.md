# GPA Calculator: architecture

## Overview

One app on one phone. There is no server.

```
mobile/
  App.tsx            fonts, database and first screen
  src/domain/        the rules and sums, as plain functions with tests
  src/data/          reads and writes the database
  src/features/      the screens and their parts
  src/ui/            buttons, fields and cards in the look of the app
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

### Own grade picker instead of a system list

All nine grades fit on one screen as large buttons, and it looks the same on every phone.

### SQLite on the phone, and a queue for writes

The database enforces its own limits with CHECK and UNIQUE, so wrong data cannot get in. `useWriteQueue` runs one write after another and keeps a failure for the screen to show.

### The look is part of the app

The files in `src/ui` are small and belong to this app alone. A shared library would tie projects together that have nothing else in common.

## Changing the database

Add a new entry to `MIGRATIONS` in `src/data/database.ts`. Never edit an entry that people already have on their phones. The app runs the missing ones at the next start, each in one transaction.
