<script setup>
import UsersTable from '@/components/UsersTable.vue'
import ProductsTable from '@/components/ProductsTable.vue'
</script>

<template>
  <div class="container py-4">
    <div class="mb-4">
      <h1 class="display-4">Interactive Data Tables</h1>
      <p class="lead">
        Explore our interactive tables with advanced features including sorting, 
        searching, pagination, and column-specific filtering.
      </p>
    </div>

    <div class="row">
      <div class="col-12">
        <div class="card mb-4">
          <div class="card-body">
            <UsersTable />
          </div>
        </div>
      </div>
    </div>

    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-body">
            <ProductsTable />
          </div>
        </div>
      </div>
    </div>

    <div class="mt-4">
      <div class="alert alert-info">
        <h5>Table Features:</h5>
        <ul class="mb-0">
          <li>✅ <strong>Sorting:</strong> Click on column headers to sort data</li>
          <li>✅ <strong>Pagination:</strong> Limited to 10 rows per page</li>
          <li>✅ <strong>Column-specific Search:</strong> Filter by individual columns</li>
          <li>✅ <strong>Real-time Filtering:</strong> Results update as you type</li>
        </ul>
      </div>
    </div>
  </div>
</template>
