import { useState, useEffect } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'
import { subscribeToMenu, setMenuSpecial } from '../services/vendors.js'

function SpecialManager({ vendorId }) {
  const { data: menu } = useSubscription(subscribeToMenu, [vendorId], [])
  const currentSpecial = menu.find((item) => item.special)

  const [selectedId, setSelectedId] = useState('')
  const [discountPrice, setDiscountPrice] = useState('')
  const [endsAt, setEndsAt] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (currentSpecial && !selectedId) {
      setSelectedId(currentSpecial.id)
      setDiscountPrice(currentSpecial.discountPrice ?? '')
    }
  }, [currentSpecial, selectedId])

  async function handleSave(e) {
    e.preventDefault()
    setError('')
    setMessage('')

    const chosenItem = menu.find((m) => m.id === selectedId)
    const numDiscount = Number(discountPrice)

    if (!chosenItem) return setError('Select a menu item.')
    if (!(numDiscount > 0) || numDiscount >= chosenItem.price) {
      return setError(`Promo price must be above 0 and less than RM ${chosenItem.price.toFixed(2)}.`)
    }
    if (!endsAt) return setError('Choose an end date and time.')

    try {
      await setMenuSpecial(vendorId, menu, selectedId, numDiscount, endsAt)
      setMessage(`Daily special set to ${chosenItem.name}.`)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleClear() {
    setError('')
    setMessage('')
    try {
      await setMenuSpecial(vendorId, menu, null, null, null)
      setSelectedId('')
      setDiscountPrice('')
      setEndsAt('')
      setMessage('Daily special cleared.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form className="card form" onSubmit={handleSave}>
      <h3>Today's special menu</h3>

      <label htmlFor="special-item">Menu item</label>
      <select id="special-item" value={selectedId} onChange={(e) => setSelectedId(e.target.value)} >
        <option value="">-- Choose a dish --</option>
        {menu.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name} (RM {Number(item.price).toFixed(2)})
          </option>
        ))}
      </select>

      <label htmlFor="special-price">Discount price (RM)</label>
      <input id="special-price" type="number" step="0.10" value={discountPrice} onChange={(e) => setDiscountPrice(e.target.value)} placeholder="e.g. 7.50" />

      <label htmlFor="special-ends">Ends at</label>
      <input id="special-ends" type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />

      {error && <p className="field-error" role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <div className="row">
        <button type="submit" className="btn">Save special</button>
        {currentSpecial && (
          <button type="button" className="link danger" onClick={handleClear}>
            Clear special
          </button>
        )}
      </div>
    </form>
  )
}

export default SpecialManager