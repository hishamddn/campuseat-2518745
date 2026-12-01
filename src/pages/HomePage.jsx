import { Link } from 'react-router'
import { useVendors } from '../hooks/useVendors.js'
import VendorCard from '../components/VendorCard.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import {useAuth} from '../hooks/useAuth.js'
import { useEffect, useState } from 'react'
import { subscribeToSpecials } from '../services/vendors.js'

function HomePage() {
  const { vendors, loading, error, reload } = useVendors()
  const {user} = useAuth()
  const [specialItems, setSpecialItems] = useState([])

  const sortedVendors = [...vendors].sort((a, b) => {
    if (a.id === '2518745-SedapCorner') return -1
    if (b.id === '2518745-SedapCorner') return 1
    return a.name.localeCompare(b.name)
  })

  useEffect(() => {
    const unsubscribe = subscribeToSpecials(setSpecialItems, (err) => console.error(err))
    return unsubscribe
  }, [])

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  // Matric Digit 5: Find all specials across all vendors
  const allSpecials = specialItems.map((item) => {
    const vendor = vendors.find((v) => v.id === item.vendorId)
    return { ...item, vendorName: vendor?.name || 'Campus Vendor' }
  })

  const displayUser = user?.displayName || user?.email

  return (
    <>
      {/* Week 5 Personal Feature: Today's specials on Home Page */}
      {allSpecials.length > 0 && (
        <section style={{ marginBottom: '2rem' }}>
          {!user ? (
            <div className="card" style={{ border: '2px solid #006b54' }}>
              <h2 className="section-title" style={{ marginTop: 0 }}>Today's Specials</h2>
              <p style={{ marginBottom: 0 }}>
                <Link to="/login" style={{ fontWeight: 'bold', color: '#006b54' }}>
                  Log in
                </Link>{' '}
                to see today's special deals across campus!
              </p>
            </div>
          ) : (
            <>
              <h2 className="section-title">Today's specials for {displayUser}</h2>
              <div className="grid">
                {allSpecials.map((spec) => (
                  <article key={spec.id} className="card menu-card" style={{ border: '2px solid #006b54' }}>
                    <span className="tag" style={{ background: '#006b54', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                      Special at {spec.vendorName}
                    </span>
                    
                    <h3 style={{ marginTop: '0.5rem' }}>{spec.name}</h3>
                    <p className="muted">{spec.description}</p>
                    <p className="price">RM {(spec.discountPrice || spec.price).toFixed(2)}</p>
                    <Link to={`/vendor/${spec.vendorId}`} className="btn" style={{ display: 'block', textAlign: 'center', textDecoration: 'none', color: '#ffffff', backgroundColor: '#006b54', padding: '0.6rem 1rem', borderRadius: '6px', fontWeight: '600', marginTop: '0.75rem' }}>
                      Add Special to Cart
                    </Link>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      <section>
        <h2 className="section-title">Choose a vendor</h2>
        <div className="vendor-grid">
          {sortedVendors.map((vendor) => (
            <VendorCard key={vendor.id} vendor={vendor} />
          ))}
        </div>
      </section>
    </>
  )
}

export default HomePage