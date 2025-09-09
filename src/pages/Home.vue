<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

// 点击 “Start Now” → 进入 Firebase 版注册页
const goStart = () => router.push('/auth/firebase-register')
</script>

<template>
  <section class="container py-5">
    <div class="text-center mb-5">
      <h1 class="display-5 fw-bold">MindWell · Youth</h1>
      <p class="text-muted fs-5">Practical tools, peer stories, and trusted help for 15–25 year-olds.</p>
      <Button label="Start Now" @click="goStart" />
    </div>

    <!-- 三张功能卡（等高+悬停更美观） -->
    <div class="row g-4">
      <div class="col-md-4">
        <div class="mw-card h-100">
          <Card>
            <template #title>Daily Mood Check</template>
            <template #subtitle>2-minute self-check</template>
            <template #content>
              Track how you feel, spot patterns, and get gentle tips based on your check-ins.
            </template>
            <template #footer>
              <Button label="Check in" @click="$router.push('/profile')" />
            </template>
          </Card>
        </div>
      </div>

      <div class="col-md-4">
        <div class="mw-card h-100">
          <Card>
            <template #title>Study Stress Toolkit</template>
            <template #subtitle>Exams • Deadlines • Focus</template>
            <template #content>
              Bite-size strategies for revision weeks: time-boxing, breathing breaks, focus rituals.
            </template>
            <template #footer>
              <Button label="Explore Toolkit" severity="secondary" @click="$router.push('/support')" />
            </template>
          </Card>
        </div>
      </div>

      <div class="col-md-4">
        <div class="mw-card h-100">
          <Card>
            <template #title>Connect with Peers</template>
            <template #subtitle>You’re not alone</template>
            <template #content>
              Read how others deal with anxiety, sleep, motivation and moving cities.
            </template>
            <template #footer>
              <Button label="Join Community" severity="success" @click="$router.push('/community')" />
            </template>
          </Card>
        </div>
      </div>
    </div>

    <!-- 快速入口 -->
    <div class="row g-3 mt-4">
      <div class="col-md-4">
        <div class="mw-card h-100">
          <Card>
            <template #content>
              <div class="d-flex align-items-center justify-content-between">
                <div>
                  <div class="fw-semibold">Today’s Grounding</div>
                  <small class="text-muted">Try 5-4-3-2-1 for racing thoughts.</small>
                </div>
                <Tag value="Quick" />
              </div>
            </template>
          </Card>
        </div>
      </div>
      <div class="col-md-4">
        <div class="mw-card h-100">
          <Card>
            <template #content>
              <div class="d-flex align-items-center justify-content-between">
                <div>
                  <div class="fw-semibold">Sleep Starter Kit</div>
                  <small class="text-muted">Light, caffeine, wind-down plan.</small>
                </div>
                <Tag value="Guide" severity="success" />
              </div>
            </template>
          </Card>
        </div>
      </div>
      <div class="col-md-4">
        <div class="mw-card h-100">
          <Card>
            <template #content>
              <div class="d-flex align-items-center justify-content-between">
                <div>
                  <div class="fw-semibold">Need to talk?</div>
                  <small class="text-muted">Find youth helplines & chat.</small>
                </div>
                <Tag value="Help" severity="warning" />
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
