<div align="center">
  <img width="96" src="client/public/favicon.svg" alt="Slate logo">
  <h1>Slate</h1>
  <p><strong>A minimalist notebook for LeetCode solutions and code snippets. Write JavaScript or Python and run it right in the browser.</strong></p>
  <p>
    <a href="#features">Features</a>
    &nbsp;|&nbsp;
    <a href="#run-it-locally">Run Locally</a>
    &nbsp;|&nbsp;
    <a href="#run-it-with-docker">Run with Docker</a>
  </p>
  <p>
    <a href="https://vuejs.org"><img alt="Vue 3" src="https://img.shields.io/badge/Vue_3-black?style=for-the-badge&logo=vuedotjs&logoColor=white"></a>
    <a href="https://vite.dev"><img alt="Vite 8" src="https://img.shields.io/badge/Vite_8-black?style=for-the-badge&logo=vite&logoColor=white"></a>
    <a href="https://nodejs.org"><img alt="Node.js 24" src="https://img.shields.io/badge/Node.js_24-black?style=for-the-badge&logo=nodedotjs&logoColor=white"></a>
    <a href="https://expressjs.com"><img alt="Express 5" src="https://img.shields.io/badge/Express_5-black?style=for-the-badge&logo=express&logoColor=white"></a>
    <a href="https://sqlite.org"><img alt="SQLite" src="https://img.shields.io/badge/SQLite-black?style=for-the-badge&logo=sqlite&logoColor=white"></a>
  </p>
</div>

![The notes grid, showing saved LeetCode solutions](docs/notes.png)

![The editor, with code on top and the output pane below](docs/editor.png)

## Features

- Plain text, JavaScript and Python notes, stored in SQLite
- Syntax highlighting, and autocomplete with `Tab`
- Run code with `Alt+Enter`, or by swiping left on a phone
- Errors that point to the line that caused them
- Code runs in a sandbox and stops after 5 seconds

The editor is built on [CodeMirror](https://codemirror.net), and Python runs on [Pyodide](https://pyodide.org).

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
