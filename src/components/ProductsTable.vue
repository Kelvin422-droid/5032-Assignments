<script setup>
import { ref, onMounted, computed } from 'vue'
import { DataTable, Column } from 'primevue'
import { getProducts } from '@/services/firestore'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import Papa from 'papaparse'

const rows = 10
const filters = ref({ name: '', category: '', price: '' })
const products = ref([])
const loading = ref(true)

// Mock data as fallback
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
    // Use Firestore data if available, otherwise use mock data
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

function exportToPDF() {
  try {
    const doc = new jsPDF()
    
    // Add title
    doc.setFontSize(18)
    doc.text('Products Report', 14, 22)
    
    // Add export date
    doc.setFontSize(10)
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 32)
    
    // Prepare data for table
    const headers = [['ID', 'Product Name', 'Category', 'Price', 'Rating']]
    const data = filtered.value.map(product => [
      product.id || '',
      product.name || '',
      product.category || '',
      `$${(product.price || 0).toFixed(2)}`,
      (product.rating || 0).toFixed(1)
    ])
    
    // Check if autoTable is available
    if (typeof doc.autoTable === 'function') {
      // Generate table using autoTable
      doc.autoTable({
        head: headers,
        body: data,
        startY: 40,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [66, 139, 202] }
      })
    } else {
      // Fallback: Create simple table manually
      let yPosition = 40
      const cellHeight = 8
      
      // Headers
      doc.setFontSize(8)
      doc.setFont(undefined, 'bold')
      headers[0].forEach((header, index) => {
        doc.text(header, 14 + (index * 35), yPosition)
      })
      yPosition += cellHeight
      
      // Data rows
      doc.setFont(undefined, 'normal')
      data.forEach(row => {
        row.forEach((cell, index) => {
          doc.text(String(cell), 14 + (index * 35), yPosition)
        })
        yPosition += cellHeight
      })
    }
    
    // Save the PDF
    doc.save('products-report.pdf')
  } catch (error) {
    console.error('PDF export error:', error)
    alert('PDF export failed. Please try CSV export instead.')
  }
}

function exportToCSV() {
  const csvData = filtered.value.map(product => ({
    ID: product.id,
    'Product Name': product.name,
    Category: product.category,
    Price: product.price,
    Rating: product.rating
  }))
  
  const csv = Papa.unparse(csvData)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', 'products-data.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

function clearFilters() {
  filters.value = { name: '', category: '', price: '' }
}
</script>

<template>
  <div class="mb-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 id="products-table-heading">Products Table</h3>
      <div class="btn-group" role="group" aria-label="Export options">
        <button 
          type="button"
          class="btn btn-outline-primary btn-sm"
          @click="exportToPDF"
          aria-label="Export products data to PDF"
          title="Export to PDF"
        >
          📄 PDF
        </button>
        <button 
          type="button"
          class="btn btn-outline-success btn-sm"
          @click="exportToCSV"
          aria-label="Export products data to CSV"
          title="Export to CSV"
        >
          📊 CSV
        </button>
      </div>
    </div>

    <form role="search" aria-labelledby="products-table-heading">
      <fieldset>
        <legend class="visually-hidden">Filter products</legend>
        <div class="row mb-3">
          <div class="col-md-3">
            <label for="product-name-filter" class="form-label">Filter by product name</label>
            <input 
              id="product-name-filter"
              v-model="filters.name" 
              class="form-control" 
              placeholder="Enter product name"
              autocomplete="off"
              aria-describedby="product-name-help"
            />
            <div id="product-name-help" class="form-text visually-hidden">
              Filter products by entering part of the product name
            </div>
          </div>
          <div class="col-md-3">
            <label for="category-filter" class="form-label">Filter by category</label>
            <input 
              id="category-filter"
              v-model="filters.category" 
              class="form-control" 
              placeholder="Enter category"
              autocomplete="off"
              aria-describedby="category-help"
            />
            <div id="category-help" class="form-text visually-hidden">
              Filter products by category such as Digital, Physical, or Service
            </div>
          </div>
          <div class="col-md-3">
            <label for="price-filter" class="form-label">Filter by price</label>
            <input 
              id="price-filter"
              v-model="filters.price" 
              class="form-control" 
              placeholder="Enter price"
              autocomplete="off"
              aria-describedby="price-help"
            />
            <div id="price-help" class="form-text visually-hidden">
              Filter products by price value
            </div>
          </div>
          <div class="col-md-3 d-flex align-items-end">
            <button 
              type="button"
              class="btn btn-secondary"
              @click="clearFilters"
              aria-label="Clear all filters"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </fieldset>
    </form>
    
    <div 
      role="region" 
      aria-labelledby="products-table-heading"
      aria-describedby="products-table-description"
    >
      <div id="products-table-description" class="visually-hidden">
        Interactive table showing {{ filtered.length }} products with sorting and filtering capabilities. 
        Use arrow keys to navigate and Enter to sort columns.
      </div>
      
      <DataTable 
        :value="filtered" 
        paginator 
        :rows="rows" 
        :loading="loading"
        sortField="name"
        :sortOrder="1"
        class="p-datatable-gridlines"
        :paginator-template="'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown'"
        :rows-per-page-options="[10, 25, 50]"
        responsive-layout="scroll"
        aria-label="Products data table"
      >
        <Column 
          field="id" 
          header="ID" 
          sortable 
          style="width: 10%"
          aria-label="Product ID"
        ></Column>
        <Column 
          field="name" 
          header="Product Name" 
          sortable 
          style="width: 35%"
          aria-label="Product name"
        ></Column>
        <Column 
          field="category" 
          header="Category" 
          sortable 
          style="width: 20%"
          aria-label="Product category"
        ></Column>
        <Column 
          field="price" 
          header="Price" 
          sortable 
          style="width: 15%"
          aria-label="Product price in dollars"
        >
          <template #body="slotProps">
            <span aria-label="Price: ${{ slotProps.data.price?.toFixed(2) }}">
              ${{ slotProps.data.price?.toFixed(2) }}
            </span>
          </template>
        </Column>
        <Column 
          field="rating" 
          header="Rating" 
          sortable 
          style="width: 20%"
          aria-label="Product rating out of 5 stars"
        >
          <template #body="slotProps">
            <span aria-label="Rating: {{ slotProps.data.rating?.toFixed(1) }} out of 5 stars">
              {{ slotProps.data.rating?.toFixed(1) }} ⭐
            </span>
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>
