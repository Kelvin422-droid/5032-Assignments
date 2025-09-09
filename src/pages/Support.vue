<script setup>
import { ref, computed } from "vue"

const all = [
  { title: "Grounding (5-4-3-2-1)", type: "Exercise", body: "Anchor with senses when thoughts spiral." },
  { title: "Box Breathing (4×4)", type: "Exercise", body: "Inhale-hold-exhale-hold for 4s each ×4." },
  { title: "Youth Helplines", type: "Emergency", body: "24/7 phone & chat services for young people." },
  { title: "Sleep Starter Kit", type: "Guide", body: "Light exposure, caffeine timing, and a wind-down routine." },
  { title: "Study Planner (PDF)", type: "Template", body: "One-page weekly planner with time-boxing and breaks." },
  { title: "Mindfulness Apps", type: "App", body: "3–10 min guided sessions that fit between classes." },
]

const q = ref("")
const types = ["Exercise", "Guide", "Template", "App", "Emergency"]
const filtered = computed(() => {
  const s = q.value.trim().toLowerCase()
  return all.filter(r => !s || r.title.toLowerCase().includes(s) || r.body.toLowerCase().includes(s))
})

function byType(t) { return filtered.value.filter(r => r.type === t) }
function sev(t) {
  if (t === "Emergency") return "danger"
  if (t === "Exercise") return "success"
  if (t === "Template") return "info"
  if (t === "App") return "contrast"
  return "secondary"
}
</script>

<template>
  <section class="container py-5">
    <div class="d-flex align-items-end justify-content-between mb-4 flex-wrap gap-3">
      <div>
        <h2 class="fw-bold mb-1">Support Library</h2>
        <p class="text-muted mb-0">
          Evidence-informed tools and help pathways for young people.
        </p>
      </div>
      <div class="d-flex gap-2">
        <InputText v-model="q" placeholder="Search resources…" />
      </div>
    </div>

    <!-- 折叠分组 -->
    <div class="accordion" id="supportAccordion">
      <div class="accordion-item" v-for="t in types" :key="t" v-show="byType(t).length">
        <h2 class="accordion-header">
          <button class="accordion-button" type="button" data-bs-toggle="collapse" :data-bs-target="`#sec-${t}`">
            <span class="me-2"><Tag :value="t" :severity="sev(t)" /></span>
            <span class="fw-semibold">{{ t }}</span>
            <span class="ms-2 text-muted">({{ byType(t).length }})</span>
          </button>
        </h2>
        <div :id="`sec-${t}`" class="accordion-collapse collapse show" data-bs-parent="#supportAccordion">
          <div class="accordion-body">
            <div class="row g-4">
              <div class="col-lg-4 col-md-6" v-for="(r,i) in byType(t)" :key="i">
                <div class="mw-card h-100">
                  <Card>
                    <template #title>{{ r.title }}</template>
                    <template #subtitle><Tag :value="r.type" :severity="sev(r.type)" /></template>
                    <template #content><p class="mb-0">{{ r.body }}</p></template>
                    <template #footer>
                      <div class="d-flex gap-2">
                        <Button label="Open" />
                        <Button label="Save" severity="secondary" />
                      </div>
                    </template>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>      
    </div>

    <div class="mt-5">
      <Card>
        <template #title>If you’re in immediate danger</template>
        <template #content>
          <p class="mb-0">
            Call local emergency services. For 24/7 support, search youth helplines available in your region.
          </p>
        </template>
      </Card>
    </div>
  </section>
</template>

<style scoped>
.mw-card {
  transition: transform .15s ease, box-shadow .15s ease;
}
.mw-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 22px rgba(0,0,0,.08);
}
.p-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.p-card .p-card-footer {
  margin-top: auto;
}
</style>

