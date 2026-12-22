<script setup>
import { ref } from 'vue'

const props = defineProps({
    note: { type: Object, required: true }
})

defineEmits(['back'])

const title = ref(props.note.title)
const content = ref(props.note.content)
const id = ref(props.note.id) // undefined if new note
const message = ref('')

async function save() {
    const isNew = !id.value
    const url = isNew ? "/api/notes" : `/api/notes/${id.value}`
    const method = isNew ? "POST" : "PUT"
    
    message.value = 'Saving...'

    try {
        const response = await fetch(url, {
            method: method,
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({title : title.value, content: content.value})
        })
        const data = await response.json()
        
        if (!response.ok) {
            message.value = data.detail
            return
        }

        id.value = data.id 
        message.value = 'Saved'
    } catch(err) {
        console.log(err)
        message.value = "Something went wrong"
    }
}

</script>

<template>
    <div class="editor">
        <div class="top-bar">
            <button type="button" class="back" aria-label="Back" @click="$emit('back')">&lt;</button>
            <input class="title" v-model="title" placeholder="Untitled" maxlength="120">
            <span class="message">{{ message }}</span>
            <button type="button" class="save" @click="save">Save to Cloud</button>
        </div>
        <textarea class="content" v-model="content" placeholder="Start typing..."></textarea>
    </div>
</template>

<style scoped>
.editor {
    height: 100vh;
    display: flex;
    flex-direction: column;
}

.top-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    border-bottom: 1px solid #e5e5e5;
}

.back {
    border: none;
    background: none;
    font: inherit;
    font-size: 20px;
    cursor: pointer;
    padding: 4px 8px;
}

.back:hover {
    background-color: #f0f0f0;
}

.title,
.content {
    border: none;
    outline: none;
    font: inherit;
    color: inherit;
}

.title {
    flex: 1;
    font-size: 18px;
    font-weight: bold;
}

.content {
    flex: 1;
    resize: none;
    padding: 16px;
}

.save {
  border: 2px dashed #d6d6d6;
  background: white;
  font: inherit;
  padding: 4px 12px;
  cursor: pointer;
}

.save:hover {
  border-color: gray;
}

</style>
