<script setup>
import { ref, onMounted } from 'vue'

const status = ref('loading') 
const notes = ref([])

onMounted(loadNotes)

async function loadNotes() {
    status.value = 'loading'

    try {
        await new Promise((resolve) => setTimeout(resolve, 2000))
        const response = await fetch('/api/notes') 
        if (!response.ok) throw new Error(`Server answered ${response.status}`)
        const data = await response.json()
        notes.value = data.notes
        status.value = 'ready'
    } catch {
        status.value = 'error'
    }
}

</script>

<template>
    <header>
        <h1>Slate</h1>
    </header>

    <main>
        <p v-if="status === 'loading'">Loading Notes...</p>
        <div v-else-if="status === 'error'">
            Something went wrong
            <button @click="loadNotes">Retry</button>
        </div>

        <p v-else-if="notes.length === 0">No notes</p>
        <p v-else>
            <article class="note" v-for="note in notes" :key="note.id">
                <h2>{{ note.title }}</h2>
                <p>{{ note.content }}</p>
            </article>
        </p>
    </main>

</template>