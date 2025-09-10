<script setup>
import { ref, watch, computed } from 'vue'

const props = defineProps({
  modelValue: { type: Number, default: 0 },  // 当前星级
  readonly:   { type: Boolean, default: false },
  max:        { type: Number, default: 5 },
  size:       { type: Number, default: 24 },  // px
  gap:        { type: Number, default: 4 }
})
const emit = defineEmits(['update:modelValue','change'])

const hover = ref(0)
const cur   = ref(props.modelValue)
watch(() => props.modelValue, v => cur.value = v)

const stars = computed(() => Array.from({length: props.max}, (_,i)=>i+1))
const styleRoot = computed(() => ({
  fontSize: `${props.size}px`,
  gap: `${props.gap}px`,
  cursor: props.readonly ? 'default' : 'pointer',
  lineHeight: 1
}))

function set(n){ if(props.readonly) return; cur.value=n; emit('update:modelValue',n); emit('change',n) }
function enter(n){ if(!props.readonly) hover.value=n }
function leave(){ hover.value=0 }
</script>

<template>
  <div class="inline-flex select-none items-center" :style="styleRoot">
    <span v-for="n in stars" :key="n"
          @mouseenter="enter(n)" @mouseleave="leave" @click="set(n)"
          role="button" :aria-label="`rate ${n}`">
      <span v-if="(hover || cur) >= n">★</span>
      <span v-else>☆</span>
    </span>
  </div>
</template>
