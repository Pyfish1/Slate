# Slate

A minimalist notebook for LeetCode solutions and code snippets. Write JavaScript or Python and run it right in the browser.

![The notes grid, showing saved LeetCode solutions](docs/notes.png)

![The editor, with code on top and the output pane below](docs/editor.png)

## Features

- Plain text, JavaScript and Python notes, stored in SQLite
- Syntax highlighting, and autocomplete with `Tab`
- Run code with `Alt+Enter`, or by swiping left on a phone
- Errors that point to the line that caused them
- Code runs in a sandbox and stops after 5 seconds

## Built with

Vue and Vite on the front end, with Node.js and Express behind it. The editor is [CodeMirror](https://codemirror.net), and Python runs on [Pyodide](https://pyodide.org).

## Run it locally

You need Node.js 24. Start the server:

```sh
cd server
npm install
npm run dev
```

Then start the client in a second terminal:

```sh
cd client
npm install
npm run dev
```

Open http://localhost:5173.

To run the API tests, use `npm test` in the `server` folder.

## Run it with Docker

```sh
docker build -t slate .
docker run --rm -p 3000:3000 -e DB_PATH=/data/slate.db -v slate-data:/data slate
```

Open http://localhost:3000. Your notes are kept in the `slate-data` volume.
