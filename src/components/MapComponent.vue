<template>
  <div class="map-container">
    <div class="map-controls mb-3">
      <div class="row">
        <div class="col-md-6">
          <div class="input-group">
            <input
              v-model="searchQuery"
              type="text"
              class="form-control"
              placeholder="Search for places (e.g., Melbourne, Sydney, Brisbane)"
              @keyup.enter="searchLocation"
              aria-label="Search location"
              list="city-suggestions"
            />
            <datalist id="city-suggestions">
              <option value="Melbourne">Melbourne</option>
              <option value="Sydney">Sydney</option>
              <option value="Brisbane">Brisbane</option>
              <option value="Perth">Perth</option>
              <option value="Adelaide">Adelaide</option>
              <option value="Canberra">Canberra</option>
              <option value="Darwin">Darwin</option>
              <option value="Hobart">Hobart</option>
              <option value="Gold Coast">Gold Coast</option>
              <option value="Cairns">Cairns</option>
            </datalist>
            <button 
              class="btn btn-primary" 
              type="button" 
              @click="searchLocation"
              :disabled="!searchQuery.trim()"
              aria-label="Search"
            >
              🔍 Search
            </button>
          </div>
        </div>
        <div class="col-md-6">
          <div class="d-flex gap-2">
            <button 
              class="btn btn-success" 
              @click="getCurrentLocation"
              :disabled="loadingLocation"
              aria-label="Get current location"
            >
              {{ loadingLocation ? '📍 Locating...' : '📍 My Location' }}
            </button>
            <button 
              class="btn btn-info" 
              @click="planRoute"
              :disabled="markers.length < 2"
              aria-label="Plan route between markers"
            >
              🗺️ Plan Route
            </button>
            <button 
              class="btn btn-secondary" 
              @click="clearMap"
              aria-label="Clear all markers"
            >
              🗑️ Clear
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="alert alert-info" v-if="routeInfo">
      <strong>Route Information:</strong>
      <ul class="mb-0 mt-2">
        <li>Distance: {{ routeInfo.distance }}</li>
        <li>Estimated Time: {{ routeInfo.duration }}</li>
        <li>From: {{ routeInfo.from }}</li>
        <li>To: {{ routeInfo.to }}</li>
      </ul>
    </div>

    <div 
      ref="mapContainer" 
      class="map-display"
      role="application"
      aria-label="Interactive map showing locations and routes"
    ></div>

    <div class="map-info mt-3">
      <div class="row">
        <div class="col-md-6">
          <div class="card">
            <div class="card-body">
              <h6 class="card-title">Map Features</h6>
              <ul class="list-unstyled mb-0">
                <li>✅ Location Search</li>
                <li>✅ Current Location Detection</li>
                <li>✅ Route Planning</li>
                <li>✅ Multiple Markers</li>
                <li>✅ Distance Calculation</li>
              </ul>
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card">
            <div class="card-body">
              <h6 class="card-title">Instructions</h6>
              <ul class="list-unstyled mb-0 small">
                <li>• Click on map to add markers</li>
                <li>• Search for Australian cities</li>
                <li>• Use "Plan Route" with 2+ markers</li>
                <li>• Get your current location</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix for default markers in Leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

const mapContainer = ref(null)
let map = null
let routingControl = null

const searchQuery = ref('')
const loadingLocation = ref(false)
const markers = ref([])
const routeInfo = ref(null)

// Australian cities for search suggestions
const australianCities = {
  'melbourne': [-37.8136, 144.9631],
  'sydney': [-33.8688, 151.2093],
  'brisbane': [-27.4698, 153.0251],
  'perth': [-31.9505, 115.8605],
  'adelaide': [-34.9285, 138.6007],
  'canberra': [-35.2809, 149.1300],
  'darwin': [-12.4634, 130.8456],
  'hobart': [-42.8821, 147.3272],
  'gold coast': [-28.0167, 153.4000],
  'cairns': [-16.9186, 145.7781],
  'townsville': [-19.2590, 146.8169],
  'geelong': [-38.1499, 144.3617]
}

onMounted(() => {
  initMap()
})

onUnmounted(() => {
  if (map) {
    map.remove()
  }
})

function initMap() {
  // Initialize map centered on Australia
  map = L.map(mapContainer.value).setView([-25.2744, 133.7751], 5)

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map)

  // Add click handler for adding markers
  map.on('click', onMapClick)
}

function onMapClick(e) {
  addMarker(e.latlng, `Marker ${markers.value.length + 1}`)
}

function addMarker(latlng, title = 'Location') {
  const marker = L.marker(latlng)
    .addTo(map)
    .bindPopup(title)
    .openPopup()

  markers.value.push({
    marker,
    latlng,
    title
  })

  // Limit to 10 markers
  if (markers.value.length > 10) {
    const oldest = markers.value.shift()
    map.removeLayer(oldest.marker)
  }
}

async function searchLocation() {
  if (!searchQuery.value.trim()) return

  const query = searchQuery.value.toLowerCase().trim()
  
  // Check if it's a known Australian city
  if (australianCities[query]) {
    const [lat, lng] = australianCities[query]
    const latlng = L.latLng(lat, lng)
    
    map.setView(latlng, 10)
    addMarker(latlng, searchQuery.value)
    searchQuery.value = ''
    return
  }

  // Use Nominatim API for geocoding with better error handling
  try {
    // Use HTTPS and add more specific Australian search
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery.value + ' Australia')}&countrycodes=au&limit=5&addressdetails=1`,
      {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'MindWell-App/1.0'
        }
      }
    )
    
    if (!response.ok) {
      throw new Error('Search service unavailable')
    }
    
    const data = await response.json()

    if (data.length > 0) {
      const result = data[0]
      const lat = parseFloat(result.lat)
      const lng = parseFloat(result.lon)
      const latlng = L.latLng(lat, lng)
      
      map.setView(latlng, 12)
      addMarker(latlng, result.display_name || searchQuery.value)
      searchQuery.value = ''
    } else {
      alert('Location not found. Try searching for Australian cities like Melbourne, Sydney, Brisbane, Perth, Adelaide, or Canberra.')
    }
  } catch (error) {
    console.error('Search error:', error)
    // Fallback to known cities if API fails
    const knownCities = Object.keys(australianCities)
    const suggestion = knownCities.find(city => city.includes(query.slice(0, 3)))
    
    if (suggestion) {
      const [lat, lng] = australianCities[suggestion]
      const latlng = L.latLng(lat, lng)
      map.setView(latlng, 10)
      addMarker(latlng, suggestion)
      searchQuery.value = ''
      alert(`Search service unavailable. Showing ${suggestion} instead.`)
    } else {
      alert('Search service unavailable. Please try one of these cities: Melbourne, Sydney, Brisbane, Perth, Adelaide, Canberra.')
    }
  }
}

function getCurrentLocation() {
  if (!navigator.geolocation) {
    alert('Geolocation is not supported by this browser. Please search for your location manually.')
    return
  }

  loadingLocation.value = true

  // First check if geolocation permission is available
  if ('permissions' in navigator) {
    navigator.permissions.query({name: 'geolocation'}).then(function(result) {
      if (result.state === 'denied') {
        loadingLocation.value = false
        alert('Location access is denied. Please enable location permissions in your browser settings or search for your location manually.')
        return
      }
      
      // Proceed with geolocation
      attemptGeolocation()
    }).catch(() => {
      // Fallback if permissions API not available
      attemptGeolocation()
    })
  } else {
    // Fallback if permissions API not available
    attemptGeolocation()
  }
}

function attemptGeolocation() {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude
      const lng = position.coords.longitude
      const latlng = L.latLng(lat, lng)

      map.setView(latlng, 15)
      addMarker(latlng, 'Your Current Location')
      loadingLocation.value = false
    },
    (error) => {
      console.error('Geolocation error:', error)
      loadingLocation.value = false
      
      let errorMessage = 'Unable to get your location. '
      switch(error.code) {
        case error.PERMISSION_DENIED:
          errorMessage += 'Location access was denied. Please enable location permissions or search manually.'
          break
        case error.POSITION_UNAVAILABLE:
          errorMessage += 'Location information is unavailable. Please search manually.'
          break
        case error.TIMEOUT:
          errorMessage += 'Location request timed out. Please try again or search manually.'
          break
        default:
          errorMessage += 'Please try searching for your location manually.'
          break
      }
      
      alert(errorMessage)
    },
    {
      enableHighAccuracy: false, // Changed to false for better compatibility
      timeout: 15000, // Increased timeout
      maximumAge: 600000 // Accept cached position up to 10 minutes old
    }
  )
}

async function planRoute() {
  if (markers.value.length < 2) {
    alert('Please add at least 2 markers to plan a route.')
    return
  }

  // Clear existing route
  if (routingControl) {
    map.removeControl(routingControl)
    routingControl = null
  }

  const start = markers.value[0].latlng
  const end = markers.value[markers.value.length - 1].latlng

  try {
    // Simple route calculation (straight line with basic info)
    const distance = calculateDistance(start, end)
    const estimatedTime = Math.round(distance / 50 * 60) // Assume 50km/h average speed

    // Draw simple line route
    const routeLine = L.polyline([start, end], {
      color: 'blue',
      weight: 4,
      opacity: 0.7
    }).addTo(map)

    // Fit map to show route
    map.fitBounds(routeLine.getBounds(), { padding: [20, 20] })

    routeInfo.value = {
      distance: `${distance.toFixed(1)} km`,
      duration: `${Math.floor(estimatedTime / 60)}h ${estimatedTime % 60}m`,
      from: markers.value[0].title,
      to: markers.value[markers.value.length - 1].title
    }

    // Store route line for cleanup
    routingControl = routeLine

  } catch (error) {
    console.error('Routing error:', error)
    alert('Unable to calculate route. Please try again.')
  }
}

function calculateDistance(latlng1, latlng2) {
  // Haversine formula for calculating distance between two points
  const R = 6371 // Earth's radius in km
  const dLat = toRad(latlng2.lat - latlng1.lat)
  const dLng = toRad(latlng2.lng - latlng1.lng)
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(latlng1.lat)) * Math.cos(toRad(latlng2.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(deg) {
  return deg * (Math.PI / 180)
}

function clearMap() {
  // Remove all markers
  markers.value.forEach(markerObj => {
    map.removeLayer(markerObj.marker)
  })
  markers.value = []

  // Remove route
  if (routingControl) {
    map.removeControl(routingControl)
    routingControl = null
  }

  routeInfo.value = null
  
  // Reset map view to Australia
  map.setView([-25.2744, 133.7751], 5)
}
</script>

<style scoped>
.map-container {
  max-width: 100%;
}

.map-display {
  height: 500px;
  width: 100%;
  border: 2px solid #ddd;
  border-radius: 8px;
  z-index: 1;
}

.map-controls {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #dee2e6;
}

.map-info .card {
  height: 100%;
}

.input-group {
  position: relative;
  z-index: 2;
}

@media (max-width: 768px) {
  .map-display {
    height: 300px;
  }
  
  .map-controls .col-md-6 {
    margin-bottom: 1rem;
  }
}
</style>