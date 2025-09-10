<script setup>
import { onMounted } from 'vue'
import { db } from '@/main'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import RatingWidget from '@/components/RatingWidget.vue'

// ✅ 给每个话题一个稳定的 id（用于 Firestore: items/{id}）
const topics = [
  {
    id: 'topic-balancing-uni-life',
    title: 'Balancing Uni & Life',
    body: 'Classes, part-time work, gym, friends… How do you protect downtime?',
    tags: ['Stress', 'Balance', 'Time']
  },
  {
    id: 'topic-presentation-nerves',
    title: 'Presentation Nerves',
    body: 'Before a talk or interview, what actually calms you? Share rituals that help.',
    tags: ['Anxiety', 'Confidence', 'PublicSpeaking']
  },
  {
    id: 'topic-friendship-loneliness',
    title: 'Friendship & Loneliness',
    body: 'Moving cities or starting uni can feel isolating. What helped you connect?',
    tags: ['Loneliness', 'Relationships']
  },
  {
    id: 'topic-sleep-habits-that-stick',
    title: 'Sleep Habits That Stick',
    body: 'From doom-scrolling to lights-out. What micro-changes made a difference?',
    tags: ['Sleep', 'Habits']
  }
]

// ✅ 第一次出现这些话题时，确保 Firestore 里有对应的 items/{id} 父文档
async function ensureItemDoc(id, title) {
  const ref = doc(db, 'items', id)
  const snap = await getDoc(ref)
  if (!snap.exists()) {
    await setDoc(
      ref,
      {
        title,
        ratingsSum: 0,
        ratingsCount: 0,
        avgRating: 0,
        createdAt: serverTimestamp()
      },
      { merge: true }
    )
  }
}

onMounted(async () => {
  // 逐条补齐（不存在才创建），避免你去控制台手动加
  await Promise.all(topics.map(t => ensureItemDoc(t.id, t.title)))
})
</script>

<template>
  <section class="container py-5">
    <h2 class="fw-bold mb-2">Community</h2>
    <p class="text-muted mb-4">
      Peer stories, tips, and encouragement — youth-friendly and judgment-free.
    </p>

    <div class="row g-4">
      <div class="col-md-6" v-for="(t,i) in topics" :key="i">
        <div class="mw-card h-100">
          <Card>
            <template #title>{{ t.title }}</template>

            <template #content>
              <p class="mb-3">{{ t.body }}</p>
              <div class="d-flex gap-2 flex-wrap mb-2">
                <Tag v-for="(tag,j) in t.tags" :key="j" :value="tag" />
              </div>

              <!-- ✅ 评分挂件：与 items/{id} 对齐 -->
              <div class="mt-1">
                <RatingWidget :item-id="t.id" />
              </div>
            </template>

            <template #footer>
              <div class="d-flex gap-2">
                <Button label="Read" @click="$router.push('/support')" />
                <Button label="Join Discussion" severity="secondary" />
              </div>
            </template>
          </Card>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.mw-card { transition: transform .15s ease, box-shadow .15s ease; }
.mw-card:hover { transform: translateY(-4px); box-shadow: 0 10px 22px rgba(0,0,0,.08); }
.p-card { height: 100%; display: flex; flex-direction: column; }
.p-card .p-card-footer { margin-top: auto; }
</style>


