<script setup>
import { ref, onMounted, computed } from 'vue'
import { DataTable, Column } from 'primevue'
import { getUsers } from '@/services/firestore'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import Papa from 'papaparse'

const rows = 10
const filters = ref({ name: '', email: '', role: '' })
const users = ref([])
const loading = ref(true)

// Mock data as fallback
const mockUsers = [
  { id: 'u1', name: 'Alice Johnson', email: 'alice@example.com', role: 'user', gender: 'female', inAustralia: true },
  { id: 'u2', name: 'Bob Smith', email: 'bob@example.com', role: 'admin', gender: 'male', inAustralia: false },
  { id: 'u3', name: 'Carol Williams', email: 'carol@example.com', role: 'user', gender: 'female', inAustralia: true },
  { id: 'u4', name: 'David Brown', email: 'david@example.com', role: 'user', gender: 'male', inAustralia: true },
  { id: 'u5', name: 'Eva Davis', email: 'eva@example.com', role: 'moderator', gender: 'female', inAustralia: false },
  { id: 'u6', name: 'Frank Miller', email: 'frank@example.com', role: 'user', gender: 'male', inAustralia: true },
  { id: 'u7', name: 'Grace Wilson', email: 'grace@example.com', role: 'user', gender: 'female', inAustralia: false },
  { id: 'u8', name: 'Henry Taylor', email: 'henry@example.com', role: 'user', gender: 'male', inAustralia: true },
  { id: 'u9', name: 'Ivy Anderson', email: 'ivy@example.com', role: 'admin', gender: 'female', inAustralia: true },
  { id: 'u10', name: 'Jack Thomas', email: 'jack@example.com', role: 'user', gender: 'male', inAustralia: false },
  { id: 'u11', name: 'Kate Jackson', email: 'kate@example.com', role: 'user', gender: 'female', inAustralia: true },
  { id: 'u12', name: 'Leo White', email: 'leo@example.com', role: 'moderator', gender: 'male', inAustralia: false }
]

onMounted(async () => {
  try {
    const firestoreUsers = await getUsers()
    // Use Firestore data if available, otherwise use mock data
    users.value = firestoreUsers.length > 0 ? firestoreUsers : mockUsers
  } catch (error) {
    console.log('Using mock data for users')
    users.value = mockUsers
  } finally {
    loading.value = false
  }
})

const filtered = computed(() =>
  users.value.filter(
    u => {
      const nameMatch = (u.name || u.username || '').toLowerCase().includes(filters.value.name.toLowerCase())
      const emailMatch = (u.email || '').toLowerCase().includes(filters.value.email.toLowerCase())
      const roleMatch = (u.role || '').toLowerCase().includes(filters.value.role.toLowerCase())
      return nameMatch && emailMatch && roleMatch
    }
  )
)

function exportToPDF() {
  try {
    const doc = new jsPDF()
    
    doc.setFontSize(18)
    doc.text('Users Report', 14, 22)
    
    doc.setFontSize(10)
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 32)
    
    const headers = [['ID', 'Name', 'Email', 'Role', 'Location']]
    const data = filtered.value.map(user => [
      user.id || '',
      user.name || user.username || '',
      user.email || '',
      user.role || 'user',
      user.inAustralia ? 'Australia' : 'International'
    ])
    
    // Check if autoTable is available
    if (typeof doc.autoTable === 'function') {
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
    
    doc.save('users-report.pdf')
  } catch (error) {
    console.error('PDF export error:', error)
    alert('PDF export failed. Please try CSV export instead.')
  }
}

function exportToCSV() {
  const csvData = filtered.value.map(user => ({
    ID: user.id,
    Name: user.name || user.username,
    Email: user.email,
    Role: user.role || 'user',
    Location: user.inAustralia ? 'Australia' : 'International'
  }))
  
  const csv = Papa.unparse(csvData)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', 'users-data.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

function clearFilters() {
  filters.value = { name: '', email: '', role: '' }
}
</script>

<template>
  <div class="mb-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 id="users-table-heading">Users Table</h3>
      <div class="btn-group" role="group" aria-label="Export options">
        <button 
          type="button"
          class="btn btn-outline-primary btn-sm"
          @click="exportToPDF"
          aria-label="Export users data to PDF"
          title="Export to PDF"
        >
          📄 PDF
        </button>
        <button 
          type="button"
          class="btn btn-outline-success btn-sm"
          @click="exportToCSV"
          aria-label="Export users data to CSV"
          title="Export to CSV"
        >
          📊 CSV
        </button>
      </div>
    </div>

    <form role="search" aria-labelledby="users-table-heading">
      <fieldset>
        <legend class="visually-hidden">Filter users</legend>
        <div class="row mb-3">
          <div class="col-md-3">
            <label for="user-name-filter" class="form-label">Filter by name</label>
            <input 
              id="user-name-filter"
              v-model="filters.name" 
              class="form-control" 
              placeholder="Enter user name"
              autocomplete="off"
              aria-describedby="user-name-help"
            />
            <div id="user-name-help" class="form-text visually-hidden">
              Filter users by entering part of their name
            </div>
          </div>
          <div class="col-md-3">
            <label for="user-email-filter" class="form-label">Filter by email</label>
            <input 
              id="user-email-filter"
              v-model="filters.email" 
              class="form-control" 
              placeholder="Enter email"
              autocomplete="off"
              aria-describedby="email-help"
            />
            <div id="email-help" class="form-text visually-hidden">
              Filter users by entering part of their email address
            </div>
          </div>
          <div class="col-md-3">
            <label for="user-role-filter" class="form-label">Filter by role</label>
            <input 
              id="user-role-filter"
              v-model="filters.role" 
              class="form-control" 
              placeholder="Enter role"
              autocomplete="off"
              aria-describedby="role-help"
            />
            <div id="role-help" class="form-text visually-hidden">
              Filter users by role such as admin, user, or moderator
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
      aria-labelledby="users-table-heading"
      aria-describedby="users-table-description"
    >
      <div id="users-table-description" class="visually-hidden">
        Interactive table showing {{ filtered.length }} users with sorting and filtering capabilities. 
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
        aria-label="Users data table"
      >
        <Column 
          field="id" 
          header="ID" 
          sortable 
          style="width: 15%"
          aria-label="User ID"
        ></Column>
        <Column 
          field="name" 
          header="Name" 
          sortable 
          style="width: 25%"
          aria-label="User name"
        >
          <template #body="slotProps">
            <span aria-label="Name: {{ slotProps.data.name || slotProps.data.username }}">
              {{ slotProps.data.name || slotProps.data.username }}
            </span>
          </template>
        </Column>
        <Column 
          field="email" 
          header="Email" 
          sortable 
          style="width: 30%"
          aria-label="Email address"
        ></Column>
        <Column 
          field="role" 
          header="Role" 
          sortable 
          style="width: 15%"
          aria-label="User role"
        >
          <template #body="slotProps">
            <span 
              :class="['badge', slotProps.data.role === 'admin' ? 'bg-danger' : slotProps.data.role === 'moderator' ? 'bg-warning' : 'bg-secondary']"
              :aria-label="'Role: ' + (slotProps.data.role || 'user')"
            >
              {{ slotProps.data.role || 'user' }}
            </span>
          </template>
        </Column>
        <Column 
          field="inAustralia" 
          header="Location" 
          sortable 
          style="width: 15%"
          aria-label="User location"
        >
          <template #body="slotProps">
            <span :aria-label="slotProps.data.inAustralia ? 'Located in Australia' : 'International location'">
              {{ slotProps.data.inAustralia ? '🇦🇺 Australia' : '🌍 International' }}
            </span>
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>
