<script setup>
import { computed, onUnmounted, ref } from 'vue'
import { startRun, stopRun } from '../runner/runner.js'

const props = defineProps({
    language: { type: String, required: true },
    code: { type: String, required: true }
})

const lines = ref([])
const status = ref('idle') // idle, loading, running, done, failed, stopped

const isBusy = computed(() => status.value === 'loading' || status.value === 'running')
const statusText = computed(() => ({
    idle: '',
    loading: 'Loading Python...',
    running: 'Running...',
    done: lines.value.length ? 'Done' : 'Done, nothing was printed',
    failed: 'Error',
    stopped: 'Stopped'
})[status.value])

function run() {
    lines.value = []
    status.value = 'running'
    startRun(props.language, props.code, handleMessage)
}

function stop() {
    stopRun()
    status.value = 'stopped'
}

function handleMessage(message) {
    if (message.type === 'loading') status.value = 'loading'
    if (message.type === 'started') status.value = 'running'
    if (message.type === 'done') status.value = 'done'
    if (message.type === 'line') lines.value.push(message)
    if (message.type === 'failed') {
        status.value = 'failed'
        lines.value.push({ text: message.text, isError: true })
    }
}

onUnmounted(stopRun)

defineExpose({ run }) // lets the parent start a run when you swipe
</script>

<template>
    <section class="output" aria-label="Output">
        <div class="output-bar">
            <button type="button" class="run" @click="isBusy ? stop() : run()">{{ isBusy ? 'Stop' : 'Run' }}</button>
            <span class="hint">Alt+Enter</span>
            <span class="status" role="status">{{ statusText }}</span>
        </div>
        <div class="lines">
            <pre v-for="(line, index) in lines" :key="index" :class="{ error: line.isError }">{{ line.text }}</pre>
        </div>
    </section>
</template>

<style scoped>
.output {
    display: flex;
    flex-direction: column;
    background: white;
}

.output-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    border-bottom: 1px solid #e5e5e5;
}

.run {
    min-width: 64px;
    border: 1px solid #18181b;
    border-radius: 0;
    background: #ffffff;
    color: rgb(0, 0, 0);
    font: inherit;
    padding: 4px 12px;
    cursor: pointer;
}

.run:hover {
    background: rgb(0, 0, 0);
    color: #ffffff;
}

.run:active {
    background: #ffffff;
    color: rgb(0, 0, 0);
}

.hint,
.status {
    color: gray;
    font-size: 12px;
}

/* Phones have no Alt key */
@media (max-width: 700px) {
    .hint {
        display: none;
    }
}

.lines {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 12px 16px;
}

.lines pre {
    margin: 0;
    min-height: 1.4em;
    font: inherit;
    font-size: 14px;
    line-height: 1.4;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}

.lines .error {
    color: #dc2626;
}
</style>
