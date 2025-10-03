<script setup>
import MapComponent from '@/components/MapComponent.vue'
</script>

<template>
  <div class="container py-4">
    <div class="mb-4">
      <h1 class="display-4">Interactive Map</h1>
      <p class="lead">
        Explore locations across Australia with advanced mapping features including 
        location search, route planning, and geolocation services.
      </p>
    </div>

    <MapComponent />

    <div class="mt-4">
      <div class="alert alert-success">
        <h5>✅ Geo Location Features Implemented:</h5>
        <div class="row">
          <div class="col-md-6">
            <ul class="mb-0">
              <li><strong>Location Search:</strong> Search for Australian cities and places</li>
              <li><strong>Current Location:</strong> GPS-based location detection</li>
              <li><strong>Interactive Markers:</strong> Click to add location markers</li>
            </ul>
          </div>
          <div class="col-md-6">
            <ul class="mb-0">
              <li><strong>Route Planning:</strong> Calculate routes between markers</li>
              <li><strong>Distance Calculation:</strong> Real distance measurements</li>
              <li><strong>Trip Information:</strong> Duration and distance estimates</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>