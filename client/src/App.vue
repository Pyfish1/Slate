<script setup>
import { ref, onMounted } from 'vue'

const status = ref('loading') 
const notes = ref([])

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
        <div class="notes" v-else>
            <article class="note" v-for="note in notes" :key="note.id">
                <h2>{{ note.title }}</h2>
                <p>{{ note.content }}</p>
            </article>
        </div>
    </main>

</template>

<style>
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

.note {
  background-color: white;
  border: 1px solid #d6d6d6;
  padding: 10px;
}

.note h2 {
  margin: 0 0 8px;
  font-size: 18px;
}

.note p {
  margin: 0;
  color: #202022;
  white-space: pre-wrap;
}
</style>