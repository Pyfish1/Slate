<script setup>
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import CodeWorkspace from './CodeWorkspace.vue'

onMounted(() => window.addEventListener('beforeunload', warnBeforeUnload))
onUnmounted(() => window.removeEventListener('beforeunload', warnBeforeUnload))

const props = defineProps({
    note: { type: Object, required: true }
})

const emit = defineEmits(['back', 'dirty'])

const languages = [
    { value: 'plaintext', label: 'Plain Text' },
    { value: 'javascript', label: 'Javascript' },
    { value: 'python', label: 'Python' }
]

// What a new note starts with, per language
const starters = {
    plaintext: '',
    javascript: `(function main() {
    console.log('Hello Slate!');
}());
`,
    python: `print("Hello Slate!")
`
}

const title = ref(props.note.title)
const content = ref(props.note.content)
const language = ref(props.note.language)
const id = ref(props.note.id) // undefined if new note
const message = ref('')
const workspace = ref(null) // the code area, only there for code notes

const savedTitle = ref(props.note.title)
const savedContent = ref(props.note.content)
const savedLanguage = ref(props.note.language)

const isDirty = computed(() =>
    title.value !== savedTitle.value ||
    content.value !== savedContent.value ||
    language.value !== savedLanguage.value
)

watch(isDirty, (newValue) => {
    emit('dirty', newValue)
})

// Only for new notes, and never over something you typed yourself
watch(language, (newLanguage, oldLanguage) => {
    const untouched = content.value === '' || content.value === starters[oldLanguage]
    if (!id.value && untouched) content.value = starters[newLanguage]
})

function warnBeforeUnload(event) {
    if (isDirty.value) {
        event.preventDefault()
    }
}

async function save() {
    const isNew = !id.value
    const url = isNew ? "/api/notes" : `/api/notes/${id.value}`
    const method = isNew ? "POST" : "PUT"

    message.value = 'Saving...'

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: title.value, content: content.value, language: language.value
            })
        })
        const data = await response.json()

        if (!response.ok) {
            message.value = data.detail
            return
        }

        id.value = data.id
        message.value = 'Saved'

        savedTitle.value = title.value
        savedContent.value = content.value
        savedLanguage.value = language.value
    } catch (err) {
        console.log(err)
        message.value = "Something went wrong"
    }
}

async function remove() {
    console.log('Delete note', id.value)
    if (!confirm('Are you sure?')) return

    message.value = 'Deleting...'

    try {
        const response = await fetch(`/api/notes/${id.value}`, { method: 'DELETE' })
        if (!response.ok) {
            const data = await response.json()
            message.value = data.detail
            return
        }

        emit('dirty', false)
        emit('back')
    } catch (err) {
        console.log(err)
        message.value = "Something went wrong"
    }
}

</script>

<template>
    <div class="editor" @keydown.ctrl.s.prevent="save" @keydown.meta.s.prevent="save"
        @keydown.alt.enter.prevent="workspace?.run()">
        <div class="top-bar">
            <button type="button" class="back" aria-label="Back" @click="$emit('back')">&lt;</button>
            <input class="title" v-model="title" placeholder="Untitled" maxlength="120">
            <span class="dirty" v-if="isDirty">Unsaved</span>
            <span class="message" v-if="message && (!isDirty || message != 'Saved')">{{ message }}</span>
            <select class="language" v-model="language" aria-label="Language">
                <option v-for="lang in languages" :key="lang.value" :value="lang.value">{{ lang.label }}</option>
            </select>
            <button type="button" class="save-cloud" @click="save">
                <span class="label">Save</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                    class="lucide lucide-cloud-upload preview-icon">
                    <path d="M12 13v8" />
                    <path d="M5 16.75A7 7 0 1 1 15.71 9h1.79a4.5 4.5 0 0 1 1.5 8.742" />
                    <path d="m9 16 3-3 3 3" />
                </svg>
            </button>
            <button type="button" class="delete" v-if="id" @click="remove">
                <span class="label">Delete</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                    class="lucide lucide-trash preview-icon">
                    <path d="M10 11v6" />
                    <path d="M14 11v6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                    <path d="M3 6h18" />
                    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
            </button>
        </div>
        <CodeWorkspace v-if="language !== 'plaintext'" ref="workspace" v-model="content" :language="language" />
        <textarea v-else class="content" v-model="content" placeholder="Start typing..."></textarea>
    </div>
</template>

<style scoped>
@media (max-width: 500px) {
    .label {
        display: none;
    }
}

.language {
    border: 1px solid #d6d6d6;
    border-radius: 0;
    background: white;
    font: inherit;
    font-size: 14px;
    padding: 4px 8px;
}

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
    min-width: 0;
    font-weight: bold;
}

.message {
    color: gray;
    font-size: 12px;
}

.dirty {
    color: gray;
    font-size: 12px;
}

.content {
    flex: 1;
    resize: none;
    padding: 16px;
}

.save-cloud {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: 1px solid #00dd25;
    background: rgb(255, 255, 255);
    font: inherit;
    padding: 4px 12px;
    cursor: pointer;
}

.save-cloud:hover {
    background-color: #00dd25;
    color: white;
}

.delete {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: 1px solid #ff1c1c;
    background: white;
    font: inherit;
    padding: 4px 12px;
    cursor: pointer;
}

.delete:hover {
    border-color: #dc2626;
    background: #dc2626;
    color: white;
}
</style>
