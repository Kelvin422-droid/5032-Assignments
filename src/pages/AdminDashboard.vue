<template>
  <div class="container mt-4">
    <h1 class="mb-4">
      <i class="fas fa-tachometer-alt"></i> Admin Dashboard
    </h1>

    <!-- Statistics Overview -->
    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card bg-primary text-white">
          <div class="card-body">
            <div class="d-flex justify-content-between">
              <div>
                <h4>{{ totalUsers }}</h4>
                <p class="mb-0">Total Users</p>
              </div>
              <div class="align-self-center">
                <i class="fas fa-users fa-2x"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-md-3">
        <div class="card bg-success text-white">
          <div class="card-body">
            <div class="d-flex justify-content-between">
              <div>
                <h4>{{ australianUsers }}</h4>
                <p class="mb-0">Australian Users</p>
              </div>
              <div class="align-self-center">
                <i class="fas fa-map-marker-alt fa-2x"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-3">
        <div class="card bg-warning text-white">
          <div class="card-body">
            <div class="d-flex justify-content-between">
              <div>
                <h4>{{ adminUsers }}</h4>
                <p class="mb-0">Admin Users</p>
              </div>
              <div class="align-self-center">
                <i class="fas fa-user-shield fa-2x"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-3">
        <div class="card bg-info text-white">
          <div class="card-body">
            <div class="d-flex justify-content-between">
              <div>
                <h4>{{ newUsersThisWeek }}</h4>
                <p class="mb-0">New This Week</p>
              </div>
              <div class="align-self-center">
                <i class="fas fa-user-plus fa-2x"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="row mb-4">
      <div class="col-md-6">
        <div class="card">
          <div class="card-header">
            <h5>User Distribution by Location</h5>
          </div>
          <div class="card-body">
            <canvas ref="locationChart"></canvas>
          </div>
        </div>
      </div>
      
      <div class="col-md-6">
        <div class="card">
          <div class="card-header">
            <h5>User Roles Distribution</h5>
          </div>
          <div class="card-body">
            <canvas ref="roleChart"></canvas>
          </div>
        </div>
      </div>
    </div>

    <!-- Bulk Email Section -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h5>
              <i class="fas fa-envelope-bulk"></i> Bulk Email System
            </h5>
          </div>
          <div class="card-body">
            <div class="row mb-3">
              <div class="col-md-6">
                <label class="form-label">Select Recipients</label>
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" v-model="selectAll" @change="toggleSelectAll" id="selectAll">
                  <label class="form-check-label" for="selectAll">
                    Select All Users ({{ selectedUsers.length }}/{{ users.length }})
                  </label>
                </div>
                <div class="mt-2" style="max-height: 200px; overflow-y: auto;">
                  <div v-for="user in users" :key="user.id" class="form-check">
                    <input 
                      class="form-check-input" 
                      type="checkbox" 
                      v-model="selectedUsers" 
                      :value="user.id" 
                      :id="'user-' + user.id"
                    >
                    <label class="form-check-label" :for="'user-' + user.id">
                      {{ user.username || user.email }} ({{ user.role || 'user' }})
                    </label>
                  </div>
                </div>
              </div>
              
              <div class="col-md-6">
                <div class="mb-3">
                  <label for="bulkSubject" class="form-label">Email Subject</label>
                  <input 
                    v-model="bulkEmail.subject" 
                    type="text" 
                    class="form-control" 
                    id="bulkSubject"
                    placeholder="Enter email subject"
                  >
                </div>
                <div class="mb-3">
                  <label for="bulkMessage" class="form-label">Message</label>
                  <textarea 
                    v-model="bulkEmail.message" 
                    class="form-control" 
                    id="bulkMessage"
                    rows="5"
                    placeholder="Enter your message"
                  ></textarea>
                </div>
                <button 
                  class="btn btn-primary" 
                  @click="sendBulkEmail"
                  :disabled="selectedUsers.length === 0 || !bulkEmail.subject || !bulkEmail.message || sendingBulkEmail"
                >
                  <i class="fas fa-paper-plane"></i>
                  {{ sendingBulkEmail ? 'Sending...' : 'Send Bulk Email' }}
                </button>
              </div>
            </div>
            
            <div v-if="bulkEmailResult" class="alert" :class="bulkEmailResult.success ? 'alert-success' : 'alert-danger'">
              {{ bulkEmailResult.message }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- User Management Section -->
    <div class="card">
      <div class="card-header">
        <h5>
          <i class="fas fa-users-cog"></i> User Management
        </h5>
      </div>
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-striped">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Location</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in users" :key="user.id">
                <td>{{ user.username || 'No name' }}</td>
                <td>{{ user.email }}</td>
                <td>
                  <span class="badge" :class="getRoleBadgeClass(user.role)">
                    {{ user.role || 'user' }}
                  </span>
                </td>
                <td>
                  <span v-if="user.inAustralia" class="text-success">
                    <i class="fas fa-map-marker-alt"></i> Australia
                  </span>
                  <span v-else class="text-muted">
                    <i class="fas fa-globe"></i> International
                  </span>
                </td>
                <td>{{ formatDate(user.createdAt) }}</td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" @click="editUser(user)">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-danger" @click="deleteUser(user.id)">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore'
import { db } from '@/main'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

export default {
  name: 'AdminDashboard',
  setup() {
    const users = ref([])
    const selectedUsers = ref([])
    const selectAll = ref(false)
    const sendingBulkEmail = ref(false)
    const bulkEmail = ref({
      subject: '',
      message: ''
    })
    const bulkEmailResult = ref(null)
    const locationChart = ref(null)
    const roleChart = ref(null)

    // Computed properties for statistics
    const totalUsers = computed(() => users.value.length)
    
    const australianUsers = computed(() => 
      users.value.filter(user => user.inAustralia).length
    )
    
    const adminUsers = computed(() => 
      users.value.filter(user => user.role === 'admin').length
    )
    
    const newUsersThisWeek = computed(() => {
      const oneWeekAgo = new Date()
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
      
      return users.value.filter(user => {
        if (!user.createdAt) return false
        const userDate = user.createdAt.toDate ? user.createdAt.toDate() : new Date(user.createdAt)
        return userDate >= oneWeekAgo
      }).length
    })

    const fetchUsers = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'users'))
        users.value = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
        console.log('Fetched users:', users.value)
        
        // Create charts after data is loaded
        setTimeout(() => {
          createLocationChart()
          createRoleChart()
        }, 100)
      } catch (error) {
        console.error('Error fetching users:', error)
      }
    }

    const createLocationChart = () => {
      if (!locationChart.value) return
      
      const ctx = locationChart.value.getContext('2d')
      const australianCount = australianUsers.value
      const internationalCount = totalUsers.value - australianCount
      
      new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Australia', 'International'],
          datasets: [{
            data: [australianCount, internationalCount],
            backgroundColor: ['#28a745', '#6c757d'],
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              position: 'bottom'
            }
          }
        }
      })
    }

    const createRoleChart = () => {
      if (!roleChart.value) return
      
      const ctx = roleChart.value.getContext('2d')
      const roleCounts = users.value.reduce((acc, user) => {
        const role = user.role || 'user'
        acc[role] = (acc[role] || 0) + 1
        return acc
      }, {})
      
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: Object.keys(roleCounts),
          datasets: [{
            label: 'Number of Users',
            data: Object.values(roleCounts),
            backgroundColor: ['#007bff', '#28a745', '#ffc107', '#dc3545'],
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                stepSize: 1
              }
            }
          }
        }
      })
    }

    const deleteUser = async (userId) => {
      if (confirm('Are you sure you want to delete this user?')) {
        try {
          await deleteDoc(doc(db, 'users', userId))
          users.value = users.value.filter(user => user.id !== userId)
          // Remove from selected users if present
          selectedUsers.value = selectedUsers.value.filter(id => id !== userId)
          console.log('User deleted successfully')
          
          // Recreate charts with updated data
          setTimeout(() => {
            createLocationChart()
            createRoleChart()
          }, 100)
        } catch (error) {
          console.error('Error deleting user:', error)
        }
      }
    }

    const toggleSelectAll = () => {
      if (selectAll.value) {
        selectedUsers.value = users.value.map(user => user.id)
      } else {
        selectedUsers.value = []
      }
    }

    const sendBulkEmail = async () => {
      if (selectedUsers.value.length === 0 || !bulkEmail.value.subject || !bulkEmail.value.message) {
        return
      }

      sendingBulkEmail.value = true
      bulkEmailResult.value = null

      try {
        const selectedUserData = users.value.filter(user => selectedUsers.value.includes(user.id))
        const emailAddresses = selectedUserData.map(user => user.email)

        const response = await fetch('https://us-central1-mental-health-282a3.cloudfunctions.net/senduseremail', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            recipients: emailAddresses,
            subject: bulkEmail.value.subject,
            message: bulkEmail.value.message,
            isBulk: true
          })
        })

        if (response.ok) {
          bulkEmailResult.value = {
            success: true,
            message: `Bulk email sent successfully to ${emailAddresses.length} users!`
          }
          // Reset form
          bulkEmail.value = { subject: '', message: '' }
          selectedUsers.value = []
          selectAll.value = false
        } else {
          throw new Error('Failed to send bulk email')
        }
      } catch (error) {
        console.error('Error sending bulk email:', error)
        bulkEmailResult.value = {
          success: false,
          message: 'Failed to send bulk email. Please try again.'
        }
      } finally {
        sendingBulkEmail.value = false
      }
    }

    const editUser = (user) => {
      // TODO: Implement edit user functionality
      console.log('Edit user:', user)
      alert('Edit functionality coming soon!')
    }

    const getRoleBadgeClass = (role) => {
      switch (role) {
        case 'admin':
          return 'bg-danger'
        case 'moderator':
          return 'bg-warning'
        default:
          return 'bg-secondary'
      }
    }

    const formatDate = (date) => {
      if (!date) return 'N/A'
      const d = date.toDate ? date.toDate() : new Date(date)
      return d.toLocaleDateString()
    }

    onMounted(() => {
      fetchUsers()
    })

    return {
      users,
      selectedUsers,
      selectAll,
      sendingBulkEmail,
      bulkEmail,
      bulkEmailResult,
      locationChart,
      roleChart,
      totalUsers,
      australianUsers,
      adminUsers,
      newUsersThisWeek,
      deleteUser,
      toggleSelectAll,
      sendBulkEmail,
      editUser,
      getRoleBadgeClass,
      formatDate
    }
  }
}
</script>


