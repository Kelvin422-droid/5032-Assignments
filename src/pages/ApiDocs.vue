<template>
  <div class="container mt-4">
    <h1 class="mb-4">
      <i class="fas fa-code"></i> API Documentation
    </h1>
    
    <div class="alert alert-info">
      <i class="fas fa-info-circle"></i>
      <strong>Base URL:</strong> <code>https://us-central1-mental-health-282a3.cloudfunctions.net/api</code>
    </div>

    <!-- API Overview -->
    <div class="card mb-4">
      <div class="card-header">
        <h3>API Overview</h3>
      </div>
      <div class="card-body">
        <p>This REST API provides access to public data from the Mental Health App. All endpoints return JSON responses and support CORS for web applications.</p>
        
        <h5>Available Endpoints:</h5>
        <ul>
          <li><code>GET /users</code> - Retrieve public user data</li>
          <li><code>GET /ratings</code> - Get user ratings and statistics</li>
          <li><code>GET /stats</code> - Get application statistics</li>
        </ul>
      </div>
    </div>

    <!-- Users Endpoint -->
    <div class="card mb-4">
      <div class="card-header">
        <h4>
          <span class="badge bg-success">GET</span>
          /users
        </h4>
      </div>
      <div class="card-body">
        <p><strong>Description:</strong> Retrieve a list of all users with public information only.</p>
        
        <h6>Response Example:</h6>
        <pre class="bg-light p-3"><code>{
  "success": true,
  "data": [
    {
      "id": "user123",
      "username": "john_doe",
      "role": "user",
      "inAustralia": true,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "count": 1
}</code></pre>

        <div class="row mt-3">
          <div class="col-md-6">
            <button class="btn btn-primary" @click="testUsersEndpoint">
              <i class="fas fa-play"></i> Test This Endpoint
            </button>
          </div>
          <div class="col-md-6" v-if="usersResult">
            <div class="alert" :class="usersResult.success ? 'alert-success' : 'alert-danger'">
              <small>{{ usersResult.message }}</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Ratings Endpoint -->
    <div class="card mb-4">
      <div class="card-header">
        <h4>
          <span class="badge bg-success">GET</span>
          /ratings
        </h4>
      </div>
      <div class="card-body">
        <p><strong>Description:</strong> Retrieve all user ratings and calculated statistics.</p>
        
        <h6>Response Example:</h6>
        <pre class="bg-light p-3"><code>{
  "success": true,
  "data": [
    {
      "id": "rating123",
      "rating": 5,
      "feedback": "Great app!",
      "timestamp": "2024-01-15T10:30:00Z"
    }
  ],
  "statistics": {
    "totalRatings": 1,
    "averageRating": 5.0
  }
}</code></pre>

        <div class="row mt-3">
          <div class="col-md-6">
            <button class="btn btn-primary" @click="testRatingsEndpoint">
              <i class="fas fa-play"></i> Test This Endpoint
            </button>
          </div>
          <div class="col-md-6" v-if="ratingsResult">
            <div class="alert" :class="ratingsResult.success ? 'alert-success' : 'alert-danger'">
              <small>{{ ratingsResult.message }}</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Stats Endpoint -->
    <div class="card mb-4">
      <div class="card-header">
        <h4>
          <span class="badge bg-success">GET</span>
          /stats
        </h4>
      </div>
      <div class="card-body">
        <p><strong>Description:</strong> Get general application statistics and metrics.</p>
        
        <h6>Response Example:</h6>
        <pre class="bg-light p-3"><code>{
  "success": true,
  "data": {
    "totalUsers": 10,
    "australianUsers": 7,
    "adminUsers": 1,
    "totalRatings": 25,
    "averageRating": 4.2
  }
}</code></pre>

        <div class="row mt-3">
          <div class="col-md-6">
            <button class="btn btn-primary" @click="testStatsEndpoint">
              <i class="fas fa-play"></i> Test This Endpoint
            </button>
          </div>
          <div class="col-md-6" v-if="statsResult">
            <div class="alert" :class="statsResult.success ? 'alert-success' : 'alert-danger'">
              <small>{{ statsResult.message }}</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Error Responses -->
    <div class="card mb-4">
      <div class="card-header">
        <h4>Error Responses</h4>
      </div>
      <div class="card-body">
        <p>All endpoints may return the following error responses:</p>
        
        <table class="table table-striped">
          <thead>
            <tr>
              <th>Status Code</th>
              <th>Description</th>
              <th>Response Example</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>404</td>
              <td>Endpoint not found</td>
              <td><code>{"error": "Endpoint not found"}</code></td>
            </tr>
            <tr>
              <td>500</td>
              <td>Internal server error</td>
              <td><code>{"error": "Internal server error"}</code></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Usage Examples -->
    <div class="card mb-4">
      <div class="card-header">
        <h4>Usage Examples</h4>
      </div>
      <div class="card-body">
        <h6>JavaScript (Fetch API):</h6>
        <pre class="bg-light p-3"><code>// Get all users
fetch('https://us-central1-mental-health-282a3.cloudfunctions.net/api/users')
  .then(response => response.json())
  .then(data => console.log(data));

// Get statistics
fetch('https://us-central1-mental-health-282a3.cloudfunctions.net/api/stats')
  .then(response => response.json())
  .then(data => console.log(data));</code></pre>

        <h6>cURL:</h6>
        <pre class="bg-light p-3"><code># Get users
curl -X GET https://us-central1-mental-health-282a3.cloudfunctions.net/api/users

# Get ratings
curl -X GET https://us-central1-mental-health-282a3.cloudfunctions.net/api/ratings

# Get statistics
curl -X GET https://us-central1-mental-health-282a3.cloudfunctions.net/api/stats</code></pre>
      </div>
    </div>

    <!-- Live API Test Results -->
    <div v-if="testResults.length > 0" class="card">
      <div class="card-header">
        <h4>Live Test Results</h4>
      </div>
      <div class="card-body">
        <div v-for="(result, index) in testResults" :key="index" class="mb-3">
          <h6>{{ result.endpoint }}</h6>
          <pre class="bg-light p-2"><small>{{ JSON.stringify(result.data, null, 2) }}</small></pre>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'

export default {
  name: 'ApiDocs',
  setup() {
    const usersResult = ref(null)
    const ratingsResult = ref(null)
    const statsResult = ref(null)
    const testResults = ref([])

    const baseUrl = 'https://us-central1-mental-health-282a3.cloudfunctions.net/api'

    const testUsersEndpoint = async () => {
      usersResult.value = null
      try {
        const response = await fetch(`${baseUrl}/users`)
        const data = await response.json()
        
        if (response.ok) {
          usersResult.value = { success: true, message: `Success! Found ${data.count} users.` }
          testResults.value.unshift({ endpoint: 'GET /users', data, timestamp: new Date() })
        } else {
          usersResult.value = { success: false, message: `Error: ${data.error}` }
        }
      } catch (error) {
        usersResult.value = { success: false, message: `Network error: ${error.message}` }
      }
    }

    const testRatingsEndpoint = async () => {
      ratingsResult.value = null
      try {
        const response = await fetch(`${baseUrl}/ratings`)
        const data = await response.json()
        
        if (response.ok) {
          ratingsResult.value = { 
            success: true, 
            message: `Success! Found ${data.statistics.totalRatings} ratings (avg: ${data.statistics.averageRating.toFixed(1)}).` 
          }
          testResults.value.unshift({ endpoint: 'GET /ratings', data, timestamp: new Date() })
        } else {
          ratingsResult.value = { success: false, message: `Error: ${data.error}` }
        }
      } catch (error) {
        ratingsResult.value = { success: false, message: `Network error: ${error.message}` }
      }
    }

    const testStatsEndpoint = async () => {
      statsResult.value = null
      try {
        const response = await fetch(`${baseUrl}/stats`)
        const data = await response.json()
        
        if (response.ok) {
          statsResult.value = { 
            success: true, 
            message: `Success! ${data.data.totalUsers} users, ${data.data.totalRatings} ratings.` 
          }
          testResults.value.unshift({ endpoint: 'GET /stats', data, timestamp: new Date() })
        } else {
          statsResult.value = { success: false, message: `Error: ${data.error}` }
        }
      } catch (error) {
        statsResult.value = { success: false, message: `Network error: ${error.message}` }
      }
    }

    return {
      usersResult,
      ratingsResult,
      statsResult,
      testResults,
      testUsersEndpoint,
      testRatingsEndpoint,
      testStatsEndpoint
    }
  }
}
</script>

<style scoped>
pre {
  border-radius: 4px;
  font-size: 0.9em;
}

code {
  background-color: #f8f9fa;
  padding: 2px 4px;
  border-radius: 3px;
}

.badge {
  font-size: 0.8em;
  margin-right: 10px;
}

.card-header h4 {
  margin: 0;
  font-family: 'Courier New', monospace;
}

.alert small {
  margin: 0;
}
</style>