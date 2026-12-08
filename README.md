# TaskMaster: A Simple Desktop To-Do App

![Electron](https://img.shields.io/badge/Electron-28-47848F?style=flat-square&logo=electron&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite_(sql.js)-07405E?style=flat-square&logo=sqlite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-brightgreen?style=flat-square)

TaskMaster is a to-do app that runs on your computer like a normal program, not in a browser. Your tasks are saved in a small database file on your own machine, so it works without internet and nothing is sent anywhere.

I built it to learn how desktop apps work: how Electron turns HTML, CSS and JavaScript into a desktop window, and how to store data with SQL.

## What you can do

- **Add tasks** with a title, notes, a due date and a priority (high, medium or low)
- **Break big tasks into subtasks** and tick them off one by one
- **Switch views**: all tasks, today, this week or this month
- **Search** tasks as you type
- **See your progress**: total, completed and pending counts at a glance
- **Edit, complete or delete** any task with one click

Everything is saved automatically to `tasks.db` next to the app.

## How it works

| File | Job |
|---|---|
| `main.js` | Starts Electron and opens the app window |
| `index.html` / `styles.css` | The layout and the dark theme |
| `app.js` | All the app logic: creating, editing, filtering and saving tasks |

`app.js` uses **sql.js**, a version of SQLite that runs in JavaScript. It keeps two tables, `tasks` and `subtasks`, and writes the database to `tasks.db` after every change. Unlike the native `sqlite3` package, sql.js needs no extra build tools, so `npm install` works the same on Windows, macOS and Linux.

## Run it yourself

You need [Node.js](https://nodejs.org/) (version 18 or newer).

```bash
git clone https://github.com/dhruv123shah/TaskMaster.git
cd TaskMaster
npm install
npm start
```

## What I learned

- How Electron apps are put together, and how a desktop window loads a web page
- Designing small SQL tables and keeping them in sync with the screen
- Handling user input and events in plain JavaScript, without a framework
- Choosing a library that's easy for other people to install (sql.js over native sqlite3)

## What I'd add next

- Tags and categories
- Repeating tasks
- Reminders before a due date
- Export to CSV
- A packaged installer for Windows and macOS (for example with electron-builder)

## License

[MIT](LICENSE)
