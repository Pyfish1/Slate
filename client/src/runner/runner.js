import sandboxHtml from './sandbox.html?raw'
import workerSource from './worker.js?raw'

// One hidden sandbox for the whole app, created on the first run
let frame
let frameReady
let runId = 0
let onMessage = () => {}

function openSandbox() {
    frame = document.createElement('iframe')
    frame.setAttribute('sandbox', 'allow-scripts') // no allow-same-origin: that's the wall around the code
    frame.hidden = true
    frame.srcdoc = sandboxHtml
    frameReady = new Promise((resolve) => { frame.onload = resolve })
    document.body.append(frame)

    window.addEventListener('message', (event) => {
        if (event.source !== frame.contentWindow) return
        if (event.data.runId !== runId) return // a late message from an older run
        onMessage(event.data)
    })
}

export async function startRun(language, code, listener) {
    if (!frame) openSandbox()
    const id = ++runId
    onMessage = listener
    await frameReady
    if (id !== runId) return // stopped or restarted while waiting
    frame.contentWindow.postMessage({ type: 'run', runId: id, language, code, workerSource }, '*')
}

export function stopRun() {
    runId++
    frame?.contentWindow.postMessage({ type: 'stop' }, '*')
}
