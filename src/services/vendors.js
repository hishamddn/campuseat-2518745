import { collection, collectionGroup, doc, onSnapshot, query, where, writeBatch } from 'firebase/firestore'
import { db } from '../firebase.js'
import { Timestamp } from 'firebase/firestore'
// Every subscribe function returns an unsubscribe function for useEffect cleanup.
export function subscribeToVendors(onData, onError) {
    return onSnapshot(
        collection(db, 'vendors'),
        (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
        onError,
    )
}

export function subscribeToVendor(vendorId, onData, onError) {
    return onSnapshot(
        doc(db, 'vendors', vendorId),
        (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
        onError,
    )
}

// Menus are a subcollection: vendors/{vendorId}/menu/{itemId}
export function subscribeToMenu(vendorId, onData, onError) {
 // TODO 1: copy subscribeToVendors, but listen to collection(db, 'vendors', vendorId, 'menu')
 // Hint: map each doc to ({ id: d.id, vendorId, ...d.data() }) so the cart knows the vendor.
    return onSnapshot(
        collection(db, 'vendors', vendorId, 'menu' ),
        (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data()}))),
        onError,
    )
}
// One-off: copy public/api/vendors.json into Firestore. A batch writes all or nothing.
export async function seedDemoData(vendors) {
    const batch = writeBatch(db)
    for (const { menu, id, ...vendor } of vendors) {
        batch.set(doc(db, 'vendors', id), vendor)
        for (const { id: itemId, ...item } of menu) {
            const data = { ...item }
            if (data.specialEndsAt) {
                data.specialEndsAt = Timestamp.fromDate(new Date(data.specialEndsAt))
            }
            batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
        }
    }
    await batch.commit()
}

export function subscribeToSpecials(onData, onError) {
  const q = query(collectionGroup(db, 'menu'), where('special', '==', true))
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        vendorId: d.ref.parent.parent.id,
        ...d.data(),
      }))
      onData(items)
    },
    onError
  )
}