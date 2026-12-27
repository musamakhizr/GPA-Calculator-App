# GPA Calculator

See your GPA before the result day.

<img src="docs/screenshots/gpa.png" width="260" alt="The semester"> <img src="docs/screenshots/grades.png" width="260" alt="Choosing a grade"> 

## What it does

- Keep a list of subjects with credit hours and a letter grade.
- Use the scale A 4.00, A- 3.67, B+ 3.33, B 3.00, B- 2.67, C+ 2.33, C 2.00, D 1.00, F 0.
- Weigh each grade with its credit hours.
- Show the GPA in a large ring with two decimals.
- Show the total credit hours.
- Start a new semester.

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

React Native and Expo SDK 58, TypeScript, and SQLite on the phone.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why

## Limits

- Universities use different scales. Check yours before you trust the number.
- A new letter, such as C-, also needs a new database migration.
- One semester at a time.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
