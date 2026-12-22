<script setup>

defineProps({
  note: { type: Object, required: true }
})

defineEmits(['open'])

</script>

<template>
  <article class="note" tabindex="0" @click="$emit('open')" @keydown.enter="$emit('open')">
    <h2>{{ note.title }}</h2>
    <p v-if="note.content">{{ note.content }}</p>
    <p class="edited">{{ new Date(note.updatedAt).toLocaleString() }}</p>
  </article>
</template>

<style scoped>
.note {
  min-height: 180px;
  display: flex;
  flex-direction: column;
  background-color: white;
  border: 1px solid #d6d6d6;
  padding: 10px 10px 5px 10px;
  cursor: pointer;
}

.note h2 {
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin: 0 0 8px;
  font-size: 18px;
}

.note p {
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 5;
  overflow: hidden;
  margin: 0 0 10px;
  color: #202022;
  white-space: pre-wrap;
}

.note .edited {
  margin-top: auto;
  margin-bottom: 0;
  font-size: 10px;
  color: gray
}

.note:hover,
.note:focus-visible {
    outline: 2px solid #000000;
}
</style>