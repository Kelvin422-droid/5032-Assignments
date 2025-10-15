<template>
  <!-- Use v-html to render highlighted HTML -->
  <div class="prose" v-html="highlightedHtml"></div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  text: { type: String, required: true },
  authors: { type: Array, default: () => [] },
  caseInsensitive: { type: Boolean, default: true },
  wholeWord: { type: Boolean, default: true },
})

function escapeHTML (str) {
  return str.replace(/[&<>"']/g, s => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[s]))
}

const highlightedHtml = computed(() => {
  const content = props.text ?? ''
  const escaped = escapeHTML(content)

  const list = (props.authors || [])
    .map(a => (a ?? '').trim())
    .filter(Boolean)
    .map(a => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

  if (!list.length) return escaped

  const flags = props.caseInsensitive ? 'gi' : 'g'
  const boundary = props.wholeWord ? '\\b' : ''
  const re = new RegExp(`${boundary}(${list.join('|')})${boundary}`, flags)

  return escaped.replace(re, m => `<span class="author-highlight">${m}</span>`)
})
</script>

<style scoped>
.prose { line-height: 1.7; }
.author-highlight {
  background: #fff3b0;
  padding: 0 .2em;
  border-radius: 4px;
  box-shadow: inset 0 -2px 0 rgba(0,0,0,.06);
  font-weight: 600;
}
</style>
