import { collection, doc, onSnapshot, query, where, addDoc, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp, Timestamp, collectionGroup } from  'firebase/firestore'
import { db } from '../firebase.js'

const list = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }))

export function subscribeToVendors(onData, onError) {
    // TODO 2: const q = query(collection(db, 'vendors'), where(...)) approved must be true
    const q = query(collection(db, 'vendors'), where('approved', '==', true))
    return onSnapshot(q, (s) => onData(list(s)), onError)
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

export function subscribeToMyVendor(uid, onData, onError) {
    const q = query(collection(db, 'vendors'), where('ownerUid', '==', uid))
    return onSnapshot(q, (s) => onData(list(s)[0] ?? null), onError)
}

export function subscribeToPendingVendors(onData, onError) {
    const q = query(collection(db, 'vendors'), where('approved', '==', false))
    return onSnapshot(q, (s) => onData(list(s)), onError)
}

export function applyAsVendor(user, { name, location, openHours }) {
    return addDoc(collection(db, 'vendors'), {
        name, location, openHours, isOpen: false,
        approved: false, ownerUid: user.uid, createdAt: serverTimestamp(),
    })
}

// Approve the stall AND make its owner a vendor: both or neither.
export async function approveVendor(vendor) {
    const batch = writeBatch(db)
    batch.update(doc(db, 'vendors', vendor.id), { approved: true })
     batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })
    await batch.commit()
}

export const setVendorOpen = (vendorId, isOpen) => updateDoc(doc(db, 'vendors', vendorId), { isOpen })

export async function addMenuItem(vendorId, item) {
    const ref = doc(collection(db, 'vendors', vendorId, 'menu'))
    await setDoc(ref, { ...item, photoUrl: item.photoUrl || null, available: true })
}

export const setItemAvailable = (vendorId, itemId, available) => updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { available })

export const deleteMenuItem = (vendorId, itemId) => deleteDoc(doc(db, 'vendors', vendorId, 'menu', itemId))

export async function setMenuSpecial(vendorId, menuItems, selectedItemId, discountPrice, endsAt) {
  const batch = writeBatch(db)
  const endsAtTimestamp = endsAt ? Timestamp.fromDate(new Date(endsAt)) : null

  for (const item of menuItems) {
    const ref = doc(db, 'vendors', vendorId, 'menu', item.id)
    if (item.id === selectedItemId && endsAtTimestamp) {
      batch.update(ref, { special: true, discountPrice: Number(discountPrice), specialEndsAt: endsAtTimestamp })
    } else if (item.special) {
      batch.update(ref, { special: false, discountPrice: null, specialEndsAt: null })
    }
  }

  await batch.commit()
}