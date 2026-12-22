<script setup>

import { ref, watch, onMounted, onUnmounted } from 'vue'
import { EditorView, basicSetup } from 'codemirror'
import { keymap } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { Compartment } from '@codemirror/state'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'

const code = defineModel()

const props = defineProps({
    language: {type: String, required: true}
})

const packs = {
    javascript: javascript(),
    python: python()
}

const languageSlot = new Compartment()

const box = ref(null)
let view 

onMounted(() => {
    view = new EditorView({
        parent: box.value,
        doc: code.value,
        extensions: [
            basicSetup,
            languageSlot.of(packs[props.language]),
            keymap.of([indentWithTab]),
            window.matchMedia('(max-width: 700px)').matches ? EditorView.lineWrapping : [], // long lines would block the swipe
            EditorView.updateListener.of((update) => {
                if (update.docChanged) code.value = update.state.doc.toString()
            })
        ]
    })
})

watch(() => props.language, (newLanguage) => {
    view.dispatch({
        effects: languageSlot.reconfigure(packs[newLanguage])
    })
})

// The text can also change from outside, like when a new note gets its starter code
watch(code, (newCode) => {
    if (newCode === view.state.doc.toString()) return // it came from typing
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: newCode } })
})

onUnmounted(() => view.destroy())

</script>

<template>

<div class="code-editor" ref="box"></div>
 
</template>

<style scoped>
.code-editor {
    flex: 1;
    min-height: 0;
}
.code-editor :deep(.cm-editor) {
    height: 100%;
}
.code-editor :deep(.cm-scroller) {
    font-family: Consolas, ui-monospace, Menlo, "Roboto Mono", monospace;
}
.code-editor :deep(.cm-focused) {
    outline: none;
}
</style>