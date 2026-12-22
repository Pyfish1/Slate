<script setup>

import { ref, onMounted, onUnmounted } from 'vue'
import { EditorView, basicSetup } from 'codemirror'
import { keymap } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'

const code = defineModel()
const box = ref(null)
let view 

onMounted(() => {
    view = new EditorView({
        parent: box.value,
        doc: code.value,
        extensions: [
            basicSetup,
            keymap.of([indentWithTab]),
            EditorView.updateListener.of((update) => {
                if (update.docChanged) code.value = update.state.doc.toString()
            })
        ]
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