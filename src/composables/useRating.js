import { ref, onMounted } from 'vue'
import { auth, db } from '@/main'
import {
  doc, getDoc, setDoc, onSnapshot, serverTimestamp, runTransaction
} from 'firebase/firestore'

export function useRating(itemId) {
  const myRating = ref(0)
  const avg = ref(0)
  const count = ref(0)
  const loading = ref(true)

  const itemRef = doc(db, 'items', itemId)

  // 实时监听汇总
  const unsub = onSnapshot(itemRef, snap => {
    const d = snap.data() || {}
    avg.value   = Number(d.avgRating   || 0)
    count.value = Number(d.ratingsCount|| 0)
  })

  async function loadMine() {
    const user = auth.currentUser
    if (!user) { myRating.value = 0; return }
    const rRef = doc(db, 'items', itemId, 'ratings', user.uid)
    const r = await getDoc(rRef)
    myRating.value = r.exists() ? Number(r.data().rating || 0) : 0
  }

  // 设置评分（创建/更新）+ 事务更新父文档
  async function rate(stars) {
    const user = auth.currentUser
    if (!user) throw new Error('Please sign in')

    await runTransaction(db, async (tx) => {
      const rRef = doc(db, 'items', itemId, 'ratings', user.uid)
      const iRef = itemRef

      const iSnap = await tx.get(iRef)
      const rSnap = await tx.get(rRef)

      const d = iSnap.exists() ? iSnap.data() : {}
      let sum   = Number(d.ratingsSum   || 0)
      let cnt   = Number(d.ratingsCount || 0)

      if (rSnap.exists()) {
        const old = Number(rSnap.data().rating || 0)
        sum = sum - old + stars
      } else {
        sum = sum + stars
        cnt = cnt + 1
      }
      const avgRating = cnt > 0 ? Number((sum / cnt).toFixed(2)) : 0

      tx.set(rRef, { rating: stars, updatedAt: serverTimestamp() }, { merge: true })
      tx.set(iRef, { ratingsSum: sum, ratingsCount: cnt, avgRating }, { merge: true })
    })

    myRating.value = stars
  }

  onMounted(async () => { await loadMine(); loading.value = false })

  return { myRating, avg, count, loading, rate, dispose: () => unsub() }
}
