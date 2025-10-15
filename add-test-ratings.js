// Add test rating data
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, runTransaction, serverTimestamp } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyDONqCqrCDSDpJzKNEgNYj6E8YQ2qSSHws",
  authDomain: "mental-health-282a3.firebaseapp.com", 
  projectId: "mental-health-282a3",
  storageBucket: "mental-health-282a3.firebasestorage.app",
  messagingSenderId: "866032338589",
  appId: "1:866032338589:web:4d70de4e6a7e07cdc55e37"
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

async function addTestRatings() {
  const testData = [
    { itemId: 'test-item-1', userId: 'user1', rating: 5 },
    { itemId: 'test-item-1', userId: 'user2', rating: 4 },
    { itemId: 'test-item-2', userId: 'user1', rating: 3 },
    { itemId: 'test-item-2', userId: 'user3', rating: 5 },
    { itemId: 'test-item-3', userId: 'user2', rating: 4 }
  ]

  for (const { itemId, userId, rating } of testData) {
    try {
      const myRef = doc(db, 'items', itemId, 'ratings', userId)
      const itemRef = doc(db, 'items', itemId)

      await runTransaction(db, async (tx) => {
        const mySnap = await tx.get(myRef)
        const itemSnap = await tx.get(itemRef)

        const prev = mySnap.exists() ? Number(mySnap.data().rating || 0) : null
        const d = itemSnap.exists() ? itemSnap.data() : {}
        let sum = Number(d.ratingsSum || 0)
        let cnt = Number(d.ratingsCount || 0)

        if (prev == null) {
          tx.set(myRef, { rating, updatedAt: serverTimestamp() }, { merge: true })
          sum += rating; cnt += 1
        } else {
          tx.update(myRef, { rating, updatedAt: serverTimestamp() })
          sum += (rating - prev)
        }

        const average = cnt > 0 ? Number((sum / cnt).toFixed(2)) : 0
        tx.set(itemRef, { ratingsSum: sum, ratingsCount: cnt, avgRating: average }, { merge: true })
      })

      console.log(`Added rating: ${rating} stars for item ${itemId} by user ${userId}`)
    } catch (error) {
      console.error('Error adding rating:', error)
    }
  }
}

addTestRatings().then(() => {
  console.log('Test ratings added successfully!')
  process.exit(0)
}).catch(console.error)