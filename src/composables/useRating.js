// src/composables/useRating.js
import { ref, onMounted } from 'vue'
import { auth, db } from '@/main'
import { doc, getDoc, onSnapshot, runTransaction, serverTimestamp } from 'firebase/firestore'

export function useRating(itemId) {
  const myRating = ref(0)
  const avg = ref(0)
  const count = ref(0)
  const loading = ref(true)

  
  const stopItem = onSnapshot(doc(db, 'items', itemId), (snap) => {
    const d = snap.data() || {}
    avg.value = Number(d.avgRating || 0)
    count.value = Number(d.ratingsCount || 0)
  })

  async function loadMine() {
    const u = auth.currentUser
    if (!u) { myRating.value = 0; return }
    const r = await getDoc(doc(db, 'items', itemId, 'ratings', u.uid))
    myRating.value = r.exists() ? Number(r.data().rating || 0) : 0
  }

 
  async function rate(stars) {
    const u = auth.currentUser
    if (!u) throw new Error('Please sign in')
    const n = Number(stars)
    if (!(n >= 1 && n <= 5)) throw new Error('stars must be 1..5')

    const myRef = doc(db, 'items', itemId, 'ratings', u.uid)
    const itemRef = doc(db, 'items', itemId)

    await runTransaction(db, async (tx) => {
      const mySnap = await tx.get(myRef)
      const itemSnap = await tx.get(itemRef)

      const prev = mySnap.exists() ? Number(mySnap.data().rating || 0) : null
      const d = itemSnap.exists() ? itemSnap.data() : {}
      let sum = Number(d.ratingsSum || 0)
      let cnt = Number(d.ratingsCount || 0)

      if (prev == null) {
        
        tx.set(myRef, { rating: n, updatedAt: serverTimestamp() }, { merge: true })
        sum += n; cnt += 1
      } else {
        
        tx.update(myRef, { rating: n, updatedAt: serverTimestamp() })
        sum += (n - prev)
      }

      const average = cnt > 0 ? Number((sum / cnt).toFixed(2)) : 0
      tx.set(itemRef, { ratingsSum: sum, ratingsCount: cnt, avgRating: average }, { merge: true })
    })

    myRating.value = n
  }

  onMounted(async () => { await loadMine(); loading.value = false })
  return { myRating, avg, count, loading, rate, dispose: () => stopItem() }
}


