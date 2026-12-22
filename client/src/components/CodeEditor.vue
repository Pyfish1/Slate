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