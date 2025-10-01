<script setup>
import { ref, onMounted, computed } from 'vue'
import { DataTable, Column } from 'primevue'
import { getProducts } from '@/services/firestore'

const rows = 10
const filters = ref({ name: '', category: '', price: '' })
const products = ref([])
const loading = ref(true)

// 模拟数据作为后备
const mockProducts = [
  { id: 'p1', name: 'Meditation App Pro', category: 'Digital', price: 29.99, rating: 4.5 },
  { id: 'p2', name: 'Mindfulness Journal', category: 'Physical', price: 15.99, rating: 4.2 },
  { id: 'p3', name: 'Stress Relief Kit', category: 'Physical', price: 45.00, rating: 4.8 },
  { id: 'p4', name: 'Sleep Sounds Premium', category: 'Digital', price: 9.99, rating: 4.3 },
  { id: 'p5', name: 'Yoga Mat Premium', category: 'Physical', price: 79.99, rating: 4.6 },
  { id: 'p6', name: 'Anxiety Tracker App', category: 'Digital', price: 19.99, rating: 4.1 },
  { id: 'p7', name: 'Essential Oils Set', category: 'Physical', price: 35.50, rating: 4.4 },
  { id: 'p8', name: 'Mindful Breathing Guide', category: 'Digital', price: 12.99, rating: 4.7 },
  { id: 'p9', name: 'Therapy Session (1hr)', category: 'Service', price: 120.00, rating: 4.9 },
  { id: 'p10', name: 'Wellness Workshop', category: 'Service', price: 85.00, rating: 4.5 },
  { id: 'p11', name: 'Mental Health Book Set', category: 'Physical', price: 55.99, rating: 4.3 },
  { id: 'p12', name: 'Meditation Cushion', category: 'Physical', price: 39.99, rating: 4.4 }
]

onMounted(async () => {
  try {
    const firestoreProducts = await getProducts()
    // 如果Firestore有数据就用，否则用模拟数据
    products.value = firestoreProducts.length > 0 ? firestoreProducts : mockProducts
  } catch (error) {
    console.log('Using mock data for products')
    products.value = mockProducts
  } finally {
    loading.value = false
  }
})

const filtered = computed(() =>
  products.value.filter(p => {
    const nameMatch = (p.name || '').toLowerCase().includes(filters.value.name.toLowerCase())
    const categoryMatch = (p.category || '').toLowerCase().includes(filters.value.category.toLowerCase())
    const priceMatch = !filters.value.price || p.price?.toString().includes(filters.value.price)
    return nameMatch && categoryMatch && priceMatch
  })
)
</script>

<template>
  <div class="mb-4">
    <h3>Products Table</h3>
    <div class="row mb-3">
      <div class="col-md-4">
        <input v-model="filters.name" class="form-control" placeholder="Filter by product name" />
      </div>
      <div class="col-md-4">
        <input v-model="filters.category" class="form-control" placeholder="Filter by category" />
      </div>
      <div class="col-md-4">
        <input v-model="filters.price" class="form-control" placeholder="Filter by price" />
      </div>
    </div>
    
    <DataTable 
      :value="filtered" 
      paginator 
      :rows="rows" 
      :loading="loading"
      sortField="name"
      :sortOrder="1"
      class="p-datatable-gridlines"
    >
      <Column field="id" header="ID" sortable style="width: 10%"></Column>
      <Column field="name" header="Product Name" sortable style="width: 35%"></Column>
      <Column field="category" header="Category" sortable style="width: 20%"></Column>
      <Column field="price" header="Price" sortable style="width: 15%">
        <template #body="slotProps">
          ${{ slotProps.data.price?.toFixed(2) }}
        </template>
      </Column>
      <Column field="rating" header="Rating" sortable style="width: 20%">
        <template #body="slotProps">
          {{ slotProps.data.rating?.toFixed(1) }} ⭐
        </template>
      </Column>
    </DataTable>
  </div>
</template>
