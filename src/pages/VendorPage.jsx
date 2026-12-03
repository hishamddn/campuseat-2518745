import { useParams, Link } from 'react-router'
import { useVendor } from '../hooks/useVendor.js'
import MenuList from '../components/MenuList.jsx'
import SpecialBanner from '../components/SpecialBanner.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

function VendorPage() {
  const { id } = useParams()
  const { vendor, loading, error, menu } = useVendor(id)

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />

  if (!vendor) {
    return (
      <div className="card">
        <h2>Vendor not found</h2>
        <p className="muted">The requested cafeteria stall does not exist.</p>
        <Link to="/" className="btn" style={{ display: 'inline-block', marginTop: '1rem', textDecoration: 'none', color: '#ffffff', textAlign: 'center', backgroundColor: '#006b54', padding: '0.5rem 1rem', borderRadius: '4px' }}>
          Back to all vendors
        </Link>
      </div>
    )
  }

    // Each cart line must know its vendor, so orders can be split per vendor.
  const items = menu.map((item) => ({ ...item, vendorName: vendor.name, vendorOwnerUid: vendor.ownerUid ?? null}))
  const specialItem = items.find((item) => item.special)

  return (
    <section>
      <Link to="/" className="link danger" style={{ display: 'inline-block', marginBottom: '1rem', color: '#006b54' }}>
        ← Back to vendors
      </Link>
      <h2 className="section-title">Menu: {vendor.name}</h2>
      <p className="muted" style={{ marginTop: '-0.5rem', marginBottom: '1rem' }}>
        {vendor.location} &middot; Open: {vendor.openHours}
      </p>

      <SpecialBanner specialItem={specialItem} />
      <MenuList items={items} />
    </section>
  )
}

export default VendorPage