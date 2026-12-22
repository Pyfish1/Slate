// Runs the user's code. This file is sent to the sandbox as text (see runner.js),
// so it can't import anything from Slate.

const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs'
const MAX_LINES = 1000
const MAX_LINE_LENGTH = 10000

let lineCount = 0
let pyodide

function print(text, isError = false) {
    lineCount++
    if (lineCount > MAX_LINES + 1) return
    if (lineCount === MAX_LINES + 1) {
        text = `Output stopped after ${MAX_LINES} lines`
        isError = true
    }
    postMessage({ type: 'line', text: text.slice(0, MAX_LINE_LENGTH), isError })
}

// Turns any value into readable text, like the browser console does
function format(value, parents = []) {
    if (typeof value === 'string') return parents.length ? JSON.stringify(value) : value
    if (typeof value === 'bigint') return `${value}n`
    if (typeof value === 'function') return `[Function ${value.name || 'anonymous'}]`
    if (Object.is(value, -0)) return '-0'
    if (typeof value !== 'object' || value === null) return String(value)
    if (value instanceof Error) return `${value.name}: ${value.message}`
    if (value instanceof Date || value instanceof RegExp) return String(value)
    if (parents.includes(value)) return '[Circular]'
    if (parents.length > 5) return '...'

    const inside = [...parents, value]
    const each = (item) => format(item, inside)

    if (Array.isArray(value)) return `[${Array.from(value, each).join(', ')}]`
    if (value instanceof Set) return `Set {${[...value].map(each).join(', ')}}`
    if (value instanceof Map) return `Map {${[...value].map(([k, v]) => `${each(k)} => ${each(v)}`).join(', ')}}`

    const name = value.constructor && value.constructor !== Object ? `${value.constructor.name} ` : ''
    return `${name}{${Object.entries(value).map(([k, v]) => `${k}: ${each(v)}`).join(', ')}}`
}

async function runJavascript(code) {
    const log = (...args) => print(args.map((arg) => format(arg)).join(' '))
    const logError = (...args) => print(args.map((arg) => format(arg)).join(' '), true)
    Object.assign(console, { log, info: log, debug: log, warn: logError, error: logError })

    postMessage({ type: 'started' })
    // Like a normal function, but the code may use await
    const AsyncFunction = (async () => {}).constructor
    await new AsyncFunction(code)()
}

// Python sends its output as raw bytes. This joins them into whole lines.
function lineWriter(isError) {
    const decoder = new TextDecoder()
    let unfinished = ''
    return {
        write(bytes) {
            const parts = (unfinished + decoder.decode(bytes, { stream: true })).split('\n')
            unfinished = parts.pop()
            parts.forEach((line) => print(line, isError))
            return bytes.length
        },
        flush() {
            if (unfinished) print(unfinished, isError)
            unfinished = ''
        }
    }
}

const stdout = lineWriter(false)
const stderr = lineWriter(true)

async function runPython(code) {
    if (!pyodide) {
        postMessage({ type: 'loading' })
        const { loadPyodide } = await import(PYODIDE_URL)
        pyodide = await loadPyodide()
        pyodide.setStdout({ write: stdout.write })
        pyodide.setStderr({ write: stderr.write })
    }

    postMessage({ type: 'started' })
    const globals = pyodide.toPy({ __name__: '__main__' }) // fresh variables for every run
    try {
        await pyodide.runPythonAsync(code, { globals })
    } finally {
        pyodide.runPython('import sys; sys.stdout.flush(); sys.stderr.flush()')
        stdout.flush()
        stderr.flush()
        globals.destroy()
    }
}

function describeError(err) {
    if (err?.name !== 'PythonError') return format(err)
    // Hide the lines about Pyodide itself, and keep the ones about the user's code
    const start = err.message.indexOf('  File "<exec>"')
    return start === -1 ? err.message.trim() : err.message.slice(start).trimEnd()
}

addEventListener('unhandledrejection', (event) => {
    event.preventDefault()
    print(describeError(event.reason), true)
})

onmessage = async (event) => {
    const { language, code } = event.data
    lineCount = 0
    try {
        await (language === 'python' ? runPython(code) : runJavascript(code))
        postMessage({ type: 'done' })
    } catch (err) {
        postMessage({ type: 'failed', text: describeError(err) })
    }
}
