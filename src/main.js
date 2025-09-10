import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

import 'bootstrap/dist/css/bootstrap.min.css'
import './assets/responsiveness.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'   // ✅ 确保 dropdown/accordion 可用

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
import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { initializeFirestore } from "firebase/firestore"

// ✅ Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyABVq-YNOynbdxZ8ePSwzbJgP1HJYjhCSc",
  authDomain: "mental-health-282a3.firebaseapp.com",
  projectId: "mental-health-282a3",
  storageBucket: "mental-health-282a3.appspot.com",
  messagingSenderId: "454126462974",
  appId: "1:454126462974:web:72d50bf92eda15548382af"
}

// ✅ Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig)
export const auth = getAuth(firebaseApp)
export const db = initializeFirestore(firebaseApp, {
  experimentalForceLongPolling: true,
  useFetchStreams: false
})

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


