// src/utils/firestoreSelfTest.js
import { db } from '@/main'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'

export async function firestoreSelfTest() {
  const id = '_ping_' + Math.random().toString(36).slice(2,8)

  try {
    // 1) 写
    await setDoc(doc(db, '_ping', id), { ts: serverTimestamp() })
    console.log('✅ write ok:', id)

    // 2) 读
    const snap = await getDoc(doc(db, '_ping', id))
    console.log('✅ read ok:', snap.exists())

    return { ok: true }
  } catch (e) {
    console.error('❌ firestoreSelfTest error:', e?.code, e?.message || e)
    return { ok: false, error: e }
  }
}
