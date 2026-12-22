<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import NoteCard from './components/NoteCard.vue'
import NoteEditor from './components/NoteEditor.vue'

const status = ref('loading')
const notes = ref([])
const openNote = ref(null)
const editorDirty = ref(false)

onMounted(loadNotes)
onMounted(() => window.addEventListener('popstate', closeEditor))
onUnmounted(() => window.removeEventListener('popstate', closeEditor))


async function loadNotes() {
    status.value = 'loading'

    try {
        const response = await fetch('/api/notes')
        if (!response.ok) throw new Error(`Server answered ${response.status}`)
        const data = await response.json()
        notes.value = data.notes
        status.value = 'ready'
    } catch {
        status.value = 'error'
    }
}

function openEditor(note) {
    openNote.value = note
    history.pushState(null, '')
}

function closeEditor() {
    if (editorDirty.value && !confirm('Close without saving?')) {
        history.pushState(null, '')
        return 
    }

    editorDirty.value = false
    openNote.value = null
    loadNotes()
}

function goBack() {
    history.back()
}

</script>

<template>
    <NoteEditor v-if="openNote" :note="openNote" @back="goBack" @dirty="editorDirty = $event"/>

    <div v-else>
        <header>
            <h1>Slate</h1>
            <p><a href="https://github.com/Pyfish1/Slate">github.com/Pyfish1/Slate</a></p>
        </header>

        <main>
            <p v-if="status === 'loading'">Loading Notes...</p>
            <div v-else-if="status === 'error'">
                <p>Something went wrong</p>
                <button @click="loadNotes">Retry</button>
            </div>

            <div class="notes" v-else>
                <button type="button" class="new-note" @click="openEditor({ title: '', content: '', language: 'plaintext'})">
                    + New note
                </button>
                <NoteCard v-for="note in notes" :key="note.id" :note="note" @open="openEditor(note)" />
            </div>
        </main>
    </div>
</template>

<style>
*,
*::before,
*::after {
    box-sizing: border-box;
}

body {
    margin: 0;
    font-family: Consolas, ui-monospace, Menlo, "Roboto Mono", monospace;
    background-color: #ffffff;
    color: #18181b;
}

header h1 {
    margin: 0;
}

header p {
    margin: 4px 0 0;
}

header {
    padding-bottom: 0;
}

header,
main {
    max-width: 1000px;
    margin: 0 auto;
    padding: 16px;
}

.notes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 12px;
}

.new-note {
  min-height: 180px;
  border: 2px dashed #d6d6d6;
  background: none;
  font: inherit;
  font-size: 18px;
  color: gray;
  cursor: pointer;
}

.new-note:hover {
  border-color: gray;
  color: #18181b;
}
</style>