# GPA Calculator

See your GPA before the result day.

<img src="docs/screenshots/semesters.png" width="200" alt="All semesters and the CGPA"> <img src="docs/screenshots/semester.png" width="200" alt="One semester"> <img src="docs/screenshots/course.png" width="200" alt="Changing a course"> <img src="docs/screenshots/planner.png" width="200" alt="The planner">

<img src="docs/screenshots/welcome.png" width="200" alt="Welcome"> <img src="docs/screenshots/semesters-dark.png" width="200" alt="All semesters in the dark theme"> <img src="docs/screenshots/settings.png" width="200" alt="Settings">

## How it works

```mermaid
flowchart TD
  semester["Add a semester"] --> course["Add a course with its credit hours"]
  course --> grade{"Is there a grade yet?"}
  grade -->|"Yes"| points["Grade points times credit hours"]
  grade -->|"Not yet"| open["Course stays open"]
  points --> store[("Courses are saved on the phone")]
  open --> store
  store --> gpa["GPA of each semester, CGPA and chart"]
  store --> goal["Set a goal in the planner"]
  goal --> try["Try grades for open courses, not saved"]
  try --> reach{"Can the goal be reached?"}
  reach -->|"Yes"| needed["Average you need in the open courses"]
  reach -->|"No"| best["Highest CGPA that is still possible"]
```

Every grade counts as much as its credit hours, and an open course does not count until it has a grade.

## What it does

- Keep semesters with their courses, credit hours and letter grades. A grade can follow later.
- Weigh each grade with its credit hours, for the GPA of a semester and for the CGPA of all.
- Use the scale A 4.00, A- 3.67, B+ 3.33, B 3.00, B- 2.67, C+ 2.33, C 2.00, D 1.00, F 0.
- Show the result while you still choose the grade.
- Compare the semesters in a chart.
- Say which average you need in the open courses to reach a goal, or that it cannot be reached.
- Try grades without saving them.
- Save a backup and restore it. Light and dark theme.

**Server:** none, because one student and a few numbers.

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer.

```
cd mobile
npm install
npm start
```

Then press `w` for the browser, or scan the QR code with Expo Go on your phone. The phone and the computer must be in the same Wi-Fi.

## Check it

```
cd mobile
npm run check
```

This runs the type check and the unit tests.

## Built with

React Native and Expo SDK 58, TypeScript, Expo Router, Reanimated, Gesture Handler, and SQLite on the phone.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why
- [Privacy](docs/PRIVACY.md): what is saved, and where
- [Changes](CHANGELOG.md): what is new in each version

## Limits

- Universities use different scales. Check yours before you trust the number.
- A new letter, such as C-, also needs a new database migration.
- A repeated course counts twice, unless you remove the weaker one yourself.
- The grades are only on the phone. Save a backup in the settings now and then.
- It was used in a browser. It has not been tried on a real phone yet.

The courses and grades in the examples are invented.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
