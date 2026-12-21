<script setup>
import NoteCard from './components/NoteCard.vue'

import { ref, onMounted } from 'vue'

const status = ref('loading') 
const notes = ref([])

const showForm = ref(false)
const title = ref('')
const content = ref('')
const formError = ref('')

onMounted(loadNotes)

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

async function createNote() {
    try {
        formError.value = ''
        const response = await fetch('/api/notes', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({title: title.value, content: content.value})
        })

        if (!response.ok) {
            const data = await response.json()
            formError.value = data.detail
            return 
        } else {
            const data = await response.json()
            notes.value.unshift(data)
        }
    } catch {
        formError.value = "Can't reach server"
    }
}

</script>

<template>
    <header>
        <h1>Slate</h1>
        <button type="button" @click="showForm = true">New note</button>
    </header>

    <form class="noteform" v-if="showForm" @submit.prevent="createNote">
        <input v-model="title" required maxlength="120">
        <textarea v-model="content"></textarea>
        <p v-if="formError">{{ formError }}</p>
        <button type="submit">Save</button> 
        <button type="button" @click="showForm = false">Cancel</button>
    </form>

    <main>
        <p v-if="status === 'loading'">Loading Notes...</p>
        <div v-else-if="status === 'error'">
            Something went wrong
            <button @click="loadNotes">Retry</button>
        </div>

        <p v-else-if="notes.length === 0">No notes</p>
        <div class="notes" v-else>
            <NoteCard v-for="note in notes" :key="note.id" :note="note" />
        </div>
    </main>

</template>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: consolas;
  background-color: #ffffff;
  color: #18181b;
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

.noteform {
    max-width: 1000px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.noteform input {
    font: inherit;
}

.noteform textarea {
    font: inherit;
    min-height: 120px;
}

</style>