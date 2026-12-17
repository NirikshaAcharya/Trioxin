
import { useEffect, useState } from 'react'
import ShipmentMap from './ShipmentMap'
import { supabase } from './supabase'

function App() {
  const [active, setActive] = useState('Dashboard')
  const [shipments, setShipments] = useState([])
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const menu = [
    { name: 'Dashboard', icon: 'bi-grid' },
    { name: 'Shipments', icon: 'bi-box-seam' },
    { name: 'Inventory', icon: 'bi-clipboard-data' },
    { name: 'Predictions', icon: 'bi-graph-up-arrow' },
    { name: 'Suppliers', icon: 'bi-people' }
  ]

  // Fetch data from Supabase
  useEffect(() => {
    let activeComponent = true

    async function fetchData() {
      const [shipmentResult, inventoryResult] =
        await Promise.all([
          supabase.from('shipments').select('*'),
          supabase.from('inventory').select('*')
        ])

      if (!activeComponent) return

      if (shipmentResult.error || inventoryResult.error) {
        setError(
          shipmentResult.error?.message ||
          inventoryResult.error?.message
        )
      } else {
        setShipments(shipmentResult.data || [])
        setInventory(inventoryResult.data || [])
      }

      setLoading(false)
    }

    fetchData()

    // Listen for shipment changes
    const shipmentChannel = supabase
      .channel('dashboard-shipments')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shipments'
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setShipments((prev) => [...prev, payload.new])
          }

          if (payload.eventType === 'UPDATE') {
            setShipments((prev) =>
              prev.map((item) =>
                item.id === payload.new.id
                  ? payload.new
                  : item
              )
            )
          }

          if (payload.eventType === 'DELETE') {
            setShipments((prev) =>
              prev.filter((item) => item.id !== payload.old.id)
            )
          }
        }
      )
      .subscribe()

    // Listen for inventory changes
    const inventoryChannel = supabase
      .channel('dashboard-inventory')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'inventory'
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setInventory((prev) => [...prev, payload.new])
          }

          if (payload.eventType === 'UPDATE') {
            setInventory((prev) =>
              prev.map((item) =>
                item.id === payload.new.id
                  ? payload.new
                  : item
              )
            )
          }

          if (payload.eventType === 'DELETE') {
            setInventory((prev) =>
              prev.filter((item) => item.id !== payload.old.id)
            )
          }
        }
      )
      .subscribe()

    return () => {
      activeComponent = false
      supabase.removeChannel(shipmentChannel)
      supabase.removeChannel(inventoryChannel)
    }
  }, [])

  const totalShipments = shipments.length

  const inTransit = shipments.filter(
    (s) => s.status === 'In Transit'
  ).length

  const delivered = shipments.filter(
    (s) => s.status === 'Delivered'
  ).length

  const delayed = shipments.filter(
    (s) => s.status === 'Delayed'
  ).length

  const getStockColor = (risk) => {
    if (risk === 'Critical') return 'danger'
    if (risk === 'Warning') return 'warning'
    return 'success'
  }

  const formatDate = (date) => {
    if (!date) return '—'

    const parsed = new Date(date)

    return Number.isNaN(parsed.getTime())
      ? date
      : parsed.toLocaleDateString('en-IN')
  }

  if (loading) {
    return <div className="p-4">Loading dashboard data...</div>
  }

  return (
    <div className="app-layout">

      {/* Sidebar */}
      <aside className="sidebar">
        <h3 className="brand">
          <i className="bi bi-box-seam"></i> Trioxin
        </h3>

        <p className="sidebar-label">MAIN MENU</p>

        {menu.map((item) => (
          <button
            key={item.name}
            className={`menu-item ${
              active === item.name ? 'active' : ''
            }`}
            onClick={() => setActive(item.name)}
          >
            <i className={`bi ${item.icon}`}></i>
            {item.name}
          </button>
        ))}

        <div className="sidebar-footer">
          Supply Chain Management
          <br />
          <small>EXCEPTIONS 2026</small>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">
          <div>
            <h4>{active}</h4>
            <small>Supply Chain Management System</small>
          </div>

          <div className="profile">
            <i className="bi bi-person-circle"></i>
            Admin
          </div>
        </header>

        {error && (
          <div className="alert alert-danger">
            Database error: {error}
          </div>
        )}

        {/* Dashboard */}
        {active === 'Dashboard' && (
          <>
            <section className="welcome">
              <h2>Welcome to Trioxin</h2>
              <p>Monitor shipments and manage your inventory.</p>
            </section>

            {/* Statistics */}
            <section className="stats-grid">
              <div className="stat-card">
                <i className="bi bi-box-seam"></i>
                <p>Total Shipments</p>
                <h2>{totalShipments}</h2>
              </div>

              <div className="stat-card">
                <i className="bi bi-truck"></i>
                <p>In Transit</p>
                <h2>{inTransit}</h2>
              </div>

              <div className="stat-card">
                <i className="bi bi-check-circle"></i>
                <p>Delivered</p>
                <h2>{delivered}</h2>
              </div>

              <div className="stat-card">
                <i className="bi bi-exclamation-circle"></i>
                <p>Delayed</p>
                <h2>{delayed}</h2>
              </div>
            </section>

            {/* Live Map */}
            <section className="content-card">
              <div className="section-heading">
                <div>
                  <h3>Live Shipment Tracking</h3>
                  <p>Shipment locations across Karnataka</p>
                </div>
                <span className="live-indicator">
                  ● Live Map
                </span>
              </div>

              <ShipmentMap />
            </section>

            {/* Recent Shipments */}
            <section className="content-card">
              <h3>Recent Shipments</h3>

              <div className="table-responsive">
                <table className="table align-middle">
                  <thead>
                    <tr>
                      <th>Shipment ID</th>
                      <th>Origin</th>
                      <th>Destination</th>
                      <th>Location</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {shipments.map((s) => (
                      <tr key={s.id}>
                        <td>{s.tracking_code}</td>
                        <td>{s.origin}</td>
                        <td>{s.destination}</td>
                        <td>{s.current_location}</td>
                        <td>
                          <span className={`status ${
                            (s.status || '').toLowerCase().replace(' ', '-')
                          }`}>
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {shipments.length === 0 && (
                      <tr>
                        <td colSpan="5">No shipments found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Inventory Overview */}
            <section className="content-card">
              <h3>Inventory Overview</h3>

              {inventory.map((item) => {
                const stock = Number(item.current_stock) || 0
                const color = getStockColor(item.risk_level)

                return (
                  <div className="inventory-item" key={item.id}>
                    <div className="inventory-heading">
                      <span>{item.item_name}</span>
                      <strong>{stock} units</strong>
                    </div>

                    <div className="progress">
                      <div
                        className={`progress-bar bg-${color}`}
                        style={{
                          width: `${Math.min(stock, 100)}%`
                        }}
                      ></div>
                    </div>
                  </div>
                )
              })}
            </section>

            {/* Inventory Alerts */}
            <section className="content-card">
              <h3>Inventory Alerts</h3>

              {inventory.filter(
                (item) =>
                  item.risk_level === 'Critical' ||
                  item.risk_level === 'Warning'
              ).map((item) => (
                <div
                  key={item.id}
                  className={`alert alert-${
                    getStockColor(item.risk_level)
                  }`}
                >
                  <i className="bi bi-exclamation-triangle"></i>
                  {' '}
                  {item.item_name}: {item.risk_level} stock risk.
                  Recommended quantity: {item.recommended_qty ?? 0}
                </div>
              ))}

              {inventory.every(
                (item) =>
                  item.risk_level !== 'Critical' &&
                  item.risk_level !== 'Warning'
              ) && (
                <p>All inventory levels are currently safe.</p>
              )}
            </section>
          </>
        )}

        {/* Shipments */}
        {active === 'Shipments' && (
          <section className="content-card">
            <h3>All Shipments</h3>

            <ShipmentMap />

            <div className="table-responsive mt-4">
              <table className="table">
                <thead>
                  <tr>
                    <th>Tracking ID</th>
                    <th>Origin</th>
                    <th>Destination</th>
                    <th>Current Location</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {shipments.map((s) => (
                    <tr key={s.id}>
                      <td>{s.tracking_code}</td>
                      <td>{s.origin}</td>
                      <td>{s.destination}</td>
                      <td>{s.current_location}</td>
                      <td>{s.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Inventory */}
        {active === 'Inventory' && (
          <section className="content-card">
            <h3>Inventory Management</h3>

            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Current Stock</th>
                    <th>Daily Usage</th>
                    <th>Risk Level</th>
                  </tr>
                </thead>

                <tbody>
                  {inventory.map((item) => (
                    <tr key={item.id}>
                      <td>{item.item_name}</td>
                      <td>{item.current_stock}</td>
                      <td>{item.daily_usage}</td>
                      <td>{item.risk_level || 'Not calculated'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Predictions */}
        {active === 'Predictions' && (
          <section className="content-card">
            <h3>Inventory Predictions</h3>

            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Days Until Stockout</th>
                    <th>Risk</th>
                    <th>Recommended Quantity</th>
                  </tr>
                </thead>

                <tbody>
                  {inventory.map((item) => (
                    <tr key={item.id}>
                      <td>{item.item_name}</td>
                      <td>{item.days_until_stockout ?? '—'}</td>
                      <td>{item.risk_level ?? 'Pending'}</td>
                      <td>{item.recommended_qty ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Suppliers */}
        {active === 'Suppliers' && (
          <section className="content-card">
            <h3>Suppliers</h3>
            <p>Supplier information is not currently available in the database.</p>
          </section>
        )}

        <footer className="footer">
          PaperTrack © 2026 | EXCEPTIONS 2026
        </footer>

      </main>
    </div>
  )
}

export default App
