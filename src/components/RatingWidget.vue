<script setup>
import { computed } from 'vue'
import RatingStars from '@/components/RatingStar.vue'
import { useRating } from '@/composables/useRating'
import { auth } from '@/main'

const props = defineProps({
  itemId: { type: String, required: true },     
  title:  { type: String, default: '' },        
  readonlyWhenSignedOut: { type: Boolean, default: true }
})

const { myRating, avg, count, loading, rate } = useRating(props.itemId)

const signedIn = computed(() => !!auth.currentUser)
async function onChange(n){
  if (!signedIn.value && props.readonlyWhenSignedOut) {
    alert('Please sign in to rate')
    return
  }
  await rate(n)
}
</script>

<template>
  <div class="d-flex align-items-center gap-2">
    <RatingStars :model-value="myRating" @change="onChange" />
    <small class="text-muted" v-if="!loading">
      {{ avg.toFixed(2) }} / 5 · {{ count }} ratings
    </small>
  </div>
</template>
