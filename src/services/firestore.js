import { getDocs, collection } from 'firebase/firestore'
import { db } from '@/main'

export async function getUsers() {
  const snap = await getDocs(collection(db, 'users'))
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

export async function getProducts() {
  const snap = await getDocs(collection(db, 'products'))
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}
