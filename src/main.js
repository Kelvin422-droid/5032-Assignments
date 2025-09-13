import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

import 'bootstrap/dist/css/bootstrap.min.css'
import './assets/responsiveness.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'   // ✅ dropdown/accordion 可用

import PrimeVue from 'primevue/config'
import Aura from '@primevue/themes/aura'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import InputText from 'primevue/inputtext'
import Checkbox from 'primevue/checkbox'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Tag from 'primevue/tag'

// ✅ Firebase imports
import { initializeApp } from 'firebase/app'
import { getAuth, connectAuthEmulator } from 'firebase/auth'
import { initializeFirestore, connectFirestoreEmulator } from 'firebase/firestore'
// ➕ 新增：Functions（用于 callable：rate/saveProfile）
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions'

// ✅ Firebase config
const firebaseConfig = {
  apiKey: 'AIzaSyABVq-YNOynbdxZ8ePSwzbJgP1HJYjhCSc',
  authDomain: 'mental-health-282a3.firebaseapp.com',
  projectId: 'mental-health-282a3',
  storageBucket: 'mental-health-282a3.appspot.com',
  messagingSenderId: '454126462974',
  appId: '1:454126462974:web:72d50bf92eda15548382af'
}

// ✅ Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig)
export const auth = getAuth(firebaseApp)
export const db = initializeFirestore(firebaseApp, {
  experimentalForceLongPolling: true,
  useFetchStreams: false
})
// ➕ 新增：Functions（region 与 emulator 输出一致：us-central1）
export const functions = getFunctions(firebaseApp, 'us-central1')

// ✅ 仅在本地开发环境连接 Emulator（生产环境不会执行）
if (import.meta.env.DEV) {
  // 这些端口需与你的 emulator 控制台一致
  //connectAuthEmulator(auth, 'http://127.0.0.1:9099')
  //connectFirestoreEmulator(db, '127.0.0.1', 8080)
  connectFunctionsEmulator(functions, '127.0.0.1', 5001)
}

// ---------- Vue App ----------
const app = createApp(App)

const pinia = createPinia()
app.use(pinia)
app.use(router)
app.use(PrimeVue, { theme: Aura })

app.component('DataTable', DataTable)
app.component('Column', Column)
app.component('InputText', InputText)
app.component('Checkbox', Checkbox)
app.component('Button', Button)
app.component('Card', Card)
app.component('Tag', Tag)

app.mount('#app')



