// src/main.js
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

import 'bootstrap/dist/css/bootstrap.min.css'
import './assets/responsiveness.css'

import PrimeVue from 'primevue/config'
import Aura from '@primevue/themes/aura'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import InputText from 'primevue/inputtext'
import Checkbox from 'primevue/checkbox'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Tag from 'primevue/tag'


import { useAuthStore } from '@/stores/auth'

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


const auth = useAuthStore()
auth.init()          
app.mount('#app')
