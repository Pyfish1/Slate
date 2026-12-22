<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import CodeEditor from './CodeEditor.vue'
import OutputPane from './OutputPane.vue'

const code = defineModel({ type: String, required: true })

defineProps({
    language: { type: String, required: true }
})

const smallScreen = window.matchMedia('(max-width: 700px)') // same width as in the CSS below
const workspace = ref(null)
const output = ref(null)
let observer

// On a small screen the output is off to the right. Swiping it into view runs the code.
onMounted(() => {
    observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting || !smallScreen.matches) return
        document.activeElement?.blur() // hides the phone's keyboard
        output.value.run()
    }, { root: workspace.value, threshold: 0.9 })
    observer.observe(output.value.$el)
})
onUnmounted(() => observer.disconnect())

function run() {
    const outputHidden = smallScreen.matches && workspace.value.scrollLeft < workspace.value.clientWidth / 2
    if (outputHidden) {
        // Sliding the output into view starts the run, just like a swipe
        workspace.value.scrollTo({ left: workspace.value.clientWidth, behavior: 'smooth' })
    } else {
        output.value.run()
    }
}

defineExpose({ run })
</script>

<template>
    <div class="workspace" ref="workspace">
        <CodeEditor class="pane" v-model="code" :language="language" />
        <OutputPane class="pane output-pane" ref="output" :code="code" :language="language" />
    </div>
</template>

<style scoped>
.workspace {
    flex: 1;
    min-height: 0;
    display: flex;
}

.pane {
    flex: 1 1 0;
    min-width: 0;
    min-height: 0;
}

.output-pane {
    border-left: 1px solid #e5e5e5;
}

/* Too narrow for two columns: the output takes the bottom third.
   Short windows, like a phone on its side, keep the columns. */
@media (min-width: 701px) and (max-width: 1100px) and (min-height: 500px) {
    .workspace {
        flex-direction: column;
    }

    .output-pane {
        flex: 0 0 33%;
        border-left: none;
        border-top: 1px solid #e5e5e5;
    }
}

/* Each pane fills the screen, and a swipe snaps from one to the other */
@media (max-width: 700px) {
    .workspace {
        overflow-x: auto;
        overflow-y: hidden;
        scroll-snap-type: x mandatory;
        overscroll-behavior-x: contain;
        scrollbar-width: none;
    }

    .pane {
        flex: 0 0 100%;
        scroll-snap-align: start;
        scroll-snap-stop: always;
    }

    .output-pane {
        border-left: none;
    }
}
</style>
