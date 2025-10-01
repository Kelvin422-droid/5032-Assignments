<script setup>
import { ref } from 'vue'
import { sendEmail } from '@/services/email'

const to = ref('')
const subject = ref('')
const message = ref('')
const file = ref(null)
const loading = ref(false)
const error = ref('')
const success = ref('')

async function onSend() {
  if (!to.value.trim()) {
    error.value = 'Please enter recipient email'
    return
  }
  if (!subject.value.trim()) {
    error.value = 'Please enter subject'
    return
  }
  if (!message.value.trim()) {
    error.value = 'Please enter message'
    return
  }

  loading.value = true
  error.value = ''
  success.value = ''
  
  try {
    console.log('Sending email...', { to: to.value, subject: subject.value })
    
    const attachments = []
    if (file.value) {
      console.log('Processing file:', file.value.name)
      const buf = await file.value.arrayBuffer()
      const base64 = btoa(
        new Uint8Array(buf).reduce((acc, b) => acc + String.fromCharCode(b), '')
      )
      attachments.push({
        filename: file.value.name,
        content: base64,
        type: file.value.type
      })
    }

    const payload = { 
      to: to.value, 
      subject: subject.value, 
      text: message.value, 
      attachments 
    }
    
    console.log('Email payload:', payload)
    await sendEmail(payload)
    
    success.value = '✅ Email sent successfully!'
    to.value = subject.value = message.value = ''
    file.value = null
    // Clear file input
    const fileInput = document.querySelector('input[type="file"]')
    if (fileInput) fileInput.value = ''
    
  } catch (err) {
    console.error('Send email error:', err)
    error.value = '❌ Failed: ' + err.message
  } finally {
    loading.value = false
  }
}

function onFileChange(e) {
  const selectedFile = e.target.files?.[0] || null
  file.value = selectedFile
  console.log('File selected:', selectedFile?.name)
}
</script>

<template>
  <div class="container py-4">
    <h2 class="mb-4">Send Email</h2>
    
    <div class="mb-3">
      <label class="form-label">Recipient Email</label>
      <input 
        v-model="to" 
        type="email" 
        class="form-control" 
        placeholder="Enter recipient email" 
        required 
      />
    </div>
    
    <div class="mb-3">
      <label class="form-label">Subject</label>
      <input 
        v-model="subject" 
        type="text" 
        class="form-control" 
        placeholder="Enter subject" 
        required 
      />
    </div>
    
    <div class="mb-3">
      <label class="form-label">Message</label>
      <textarea 
        v-model="message" 
        class="form-control" 
        rows="5" 
        placeholder="Enter your message" 
        required
      ></textarea>
    </div>
    
    <div class="mb-3">
      <label class="form-label">Attachment (optional)</label>
      <input 
        type="file" 
        class="form-control" 
        @change="onFileChange" 
      />
      <div v-if="file" class="small text-muted mt-1">
        Selected: {{ file.name }}
      </div>
    </div>
    
    <div v-if="error" class="alert alert-danger">{{ error }}</div>
    <div v-if="success" class="alert alert-success">{{ success }}</div>
    
    <button 
      @click="onSend" 
      :disabled="loading" 
      class="btn btn-primary"
    >
      {{ loading ? 'Sending...' : 'Send' }}
    </button>
  </div>
</template>
