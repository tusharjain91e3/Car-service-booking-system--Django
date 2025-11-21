import React, { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink, useNavigate } from 'react-router-dom'
import axios from 'axios'

/*
  Single-file production-quality frontend (App.jsx)
  - Drop this file into your Vite React app at src/App.jsx
  - Make sure you have `axios` and `react-router-dom` installed:
      npm install axios react-router-dom
  - Start dev server: npm run dev
  - This file contains inline CSS for easy drop-in (no extra deps)
*/

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api'

/* ---------------------- Small UI helpers ---------------------- */
function Currency({ amount }) {
  return <span className="muted">₹{Number(amount).toFixed(2)}</span>
}

function Badge({ children, color = 'var(--accent)' }) {
  return <span className="badge" style={{ background: color }}>{children}</span>
}

/* ---------------------- Services Page ---------------------- */
function Services() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    axios.get(`${API_BASE}/services/`)
      .then(res => { if (mounted) setServices(res.data) })
      .catch(err => { if (mounted) setError(err) })
      .finally(() => { if (mounted) setLoading(false) })
    return () => mounted = false
  }, [])

  return (
    <div className="page">
      <div className="hero">
        <div>
          <h1>SWAP — Smart Car Washing</h1>
          <p className="hero-sub">Quick bookings • Transparent pricing • Contactless service</p>
        </div>
        <div className="hero-cta">
          <NavLink to="/book" className="btn primary">Book Now</NavLink>
          <NavLink to="/orders" className="btn outline">My Orders</NavLink>
        </div>
      </div>

      <h2 className="section-title">Our Services</h2>

      {loading && <div className="info">Loading services…</div>}
      {error && <div className="error">Failed to load services</div>}

      <div className="grid">
        {services.map(s => (
          <article className="card" key={s.id}>
            <div className="card-top">
              <h3>{s.name}</h3>
              <Badge>{s.duration_minutes}m</Badge>
            </div>
            <p className="card-desc">{s.description || 'No description yet.'}</p>
            <div className="card-foot">
              <div className="price"><Currency amount={s.price} /></div>
              <NavLink to={`/book?service=${s.id}`} className="btn small">Select</NavLink>
            </div>
          </article>
        ))}
      </div>

      <footer className="note">Tip: Add services from Django admin (<code>/admin</code>)</footer>
    </div>
  )
}

/* ---------------------- Book Page ---------------------- */
function Book() {
  const [services, setServices] = useState([])
  const [form, setForm] = useState({
    service_id: '', name: '', phone: '', email: '', make: '', model: '', license_plate: '', scheduled_at: ''
  })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    axios.get(`${API_BASE}/services/`).then(r => setServices(r.data)).catch(()=>{})

    // if URL has ?service= we preselect it
    const qs = new URLSearchParams(window.location.search)
    const s = qs.get('service')
    if (s) setForm(prev => ({...prev, service_id: s}))
  }, [])

  const update = (k, v) => setForm(prev => ({...prev, [k]: v}))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      // create customer
      const cust = await axios.post(`${API_BASE}/customers/`, { full_name: form.name, phone: form.phone, email: form.email })
      // create car
      const car = await axios.post(`${API_BASE}/cars/`, { customer: cust.data.id, make: form.make, model: form.model, license_plate: form.license_plate })
      // create booking
      const booking = await axios.post(`${API_BASE}/bookings/`, {
        service_id: form.service_id,
        car_id: car.data.id,
        customer: cust.data.id,
        scheduled_at: form.scheduled_at,
        notes: 'Booked from web UI'
      })

      setMsg({ type: 'success', text: `Booking created — ID ${booking.data.id}` })
      // small success flow: navigate to orders after short delay
      setTimeout(() => navigate('/orders'), 900)
    } catch (err) {
      console.error(err)
      setMsg({ type: 'error', text: 'Failed to create booking. Check the console and backend.' })
    } finally { setBusy(false) }
  }

  return (
    <div className="page">
      <h2 className="section-title">Book a Service</h2>
      <form className="form-grid" onSubmit={submit}>
        <div className="card form-card">
          <label className="label">Service</label>
          <select required value={form.service_id} onChange={e=>update('service_id', e.target.value)}>
            <option value="">Choose a service</option>
            {services.map(s => <option key={s.id} value={s.id}>{s.name} — ₹{s.price}</option>)}
          </select>

          <label className="label">Preferred Date & Time</label>
          <input required type="datetime-local" value={form.scheduled_at} onChange={e=>update('scheduled_at', e.target.value)} />

          <label className="label">Notes (optional)</label>
          <input placeholder="Any special requests" onChange={e=>{}} />
        </div>

        <div className="card form-card">
          <h4>Customer Details</h4>
          <input required placeholder="Full name" value={form.name} onChange={e=>update('name', e.target.value)} />
          <input required placeholder="Phone" value={form.phone} onChange={e=>update('phone', e.target.value)} />
          <input required placeholder="Email" type="email" value={form.email} onChange={e=>update('email', e.target.value)} />

          <h4 style={{marginTop:12}}>Car Details</h4>
          <input required placeholder="Make" value={form.make} onChange={e=>update('make', e.target.value)} />
          <input required placeholder="Model" value={form.model} onChange={e=>update('model', e.target.value)} />
          <input required placeholder="License plate" value={form.license_plate} onChange={e=>update('license_plate', e.target.value)} />

          <div className="form-actions">
            <button className="btn primary" disabled={busy}>{busy ? 'Placing...' : 'Confirm Booking'}</button>
            <button type="button" className="btn outline" onClick={() => window.history.back()}>Cancel</button>
          </div>

          {msg && <div className={msg.type === 'success' ? 'toast success' : 'toast error'}>{msg.text}</div>}
        </div>
      </form>

      <footer className="note">Payments: placeholder — integrate Stripe/PayTM in production</footer>
    </div>
  )
}

/* ---------------------- Orders (list bookings) ---------------------- */
function Orders(){
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    axios.get(`${API_BASE}/bookings/`).then(r=>setOrders(r.data)).catch(()=>{}).finally(()=>setLoading(false))
  },[])

  return (
    <div className="page">
      <h2 className="section-title">Your Orders</h2>
      {loading && <div className="info">Loading orders…</div>}
      {!loading && orders.length === 0 && <div className="empty">No orders yet — create one!</div>}

      <div className="orders-grid">
        {orders.map(o => (
          <div className="order-card" key={o.id}>
            <div className="order-head">
              <div># {o.id}</div>
              <Badge color={o.status === 'done' ? '#10b981' : o.status === 'cancelled' ? '#ef4444' : '#f59e0b'}>{o.status}</Badge>
            </div>
            <div className="order-body">
              <div className="order-row"><strong>Service:</strong> {o.service?.name || '—'}</div>
              <div className="order-row"><strong>Car:</strong> {o.car?.license_plate || '—'} ({o.car?.make} {o.car?.model})</div>
              <div className="order-row"><strong>Schedule:</strong> {new Date(o.scheduled_at).toLocaleString()}</div>
              <div className="order-row muted"><small>Created: {new Date(o.created_at).toLocaleString()}</small></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------------------- Root App + Styles ---------------------- */
export default function App(){
  return (
    <BrowserRouter>
      <div className="app">
        <header className="topbar">
          <div className="brand">SWAP</div>
          <nav className="nav">
            <NavLink to="/" className={({isActive})=> isActive ? 'navlink active' : 'navlink'}>Services</NavLink>
            <NavLink to="/book" className={({isActive})=> isActive ? 'navlink active' : 'navlink'}>Book</NavLink>
            <NavLink to="/orders" className={({isActive})=> isActive ? 'navlink active' : 'navlink'}>Orders</NavLink>
          </nav>
        </header>

        <main className="main">
          <Routes>
            <Route path="/" element={<Services/>} />
            <Route path="/book" element={<Book/>} />
            <Route path="/orders" element={<Orders/>} />
          </Routes>
        </main>

        <footer className="site-footer">© {new Date().getFullYear()} SWAP • Smart Washing</footer>

        <style>{styles}</style>
      </div>
    </BrowserRouter>
  )
}

const styles = `
:root{
  --bg: #0f172a; /* dark slate */
  --card: #ffffff;
  --muted: #94a3b8;
  --accent: linear-gradient(135deg,#7c3aed,#06b6d4);
  --primary: #7c3aed;
  --glass: rgba(255,255,255,0.06);
}
*{box-sizing:border-box}
body{font-family:Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial; background:linear-gradient(180deg,#071025 0%, #0b1220 100%); color:#e6eef8; margin:0;}
.app{min-height:100vh; display:flex; flex-direction:column}
.topbar{display:flex; align-items:center; justify-content:space-between; padding:18px 28px; background:linear-gradient(90deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01)); backdrop-filter: blur(6px)}
.brand{font-weight:800; font-size:20px; letter-spacing:1px; color: white; background: linear-gradient(90deg,#fff,#fff); -webkit-background-clip:text; background-clip:text; color:transparent}
.nav{display:flex; gap:12px}
.navlink{color:var(--muted); text-decoration:none; padding:8px 12px; border-radius:8px; transition:all .18s}
.navlink:hover{color:white; transform:translateY(-2px)}
.navlink.active{background:rgba(255,255,255,0.04); color:white}
.main{flex:1; padding:28px; max-width:750px; width:100%; margin:0 auto; display:flex; flex-direction:column; align-items:center;}
.site-footer{padding:18px; text-align:center; color:var(--muted); font-size:13px}

/* Hero */
.hero{display:flex; justify-content:space-between; gap:20px; align-items:center; background:linear-gradient(180deg, rgba(124,58,237,0.12), rgba(6,182,212,0.06)); padding:20px; border-radius:14px; box-shadow:0 8px 30px rgba(2,6,23,0.6); margin-bottom:22px}
.hero h1{margin:0; font-size:26px}
.hero-sub{color:var(--muted); margin-top:6px}
.hero-cta{display:flex; gap:10px}
.btn{padding:10px 14px; border-radius:10px; text-decoration:none; display:inline-flex; align-items:center; justify-content:center; font-weight:600; cursor:pointer}
.btn.primary{background:var(--primary); color:white; box-shadow: 0 8px 20px rgba(99,102,241,0.14)}
.btn.outline{background:transparent; color:var(--muted); border:1px solid rgba(255,255,255,0.04)}
.btn.small{padding:8px 10px; font-size:14px}

.section-title{font-size:20px; margin:12px 0 16px; color:#e6eef8}
.info{color:var(--muted)}
.error{color:#ffb4b4}
.note{color:var(--muted); margin-top:18px}

.grid{display:grid; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); gap:18px}
.card{background:linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01)); padding:18px; border-radius:12px; box-shadow: 0 6px 18px rgba(2,6,23,0.6); border:1px solid rgba(255,255,255,0.02)}
.card-top{display:flex; align-items:center; justify-content:space-between}
.card h3{margin:0}
.card-desc{color:var(--muted); margin:10px 0}
.card-foot{display:flex; align-items:center; justify-content:space-between}
.price{font-weight:700; color:#34d399}
.badge{display:inline-block; padding:6px 8px; border-radius:999px; color:white; font-weight:600; font-size:12px}

/* Forms */
.form-grid{display:flex; flex-direction:column; gap:18px;}
.form-card{display:flex; flex-direction:column; gap:10px}
.form-card input, .form-card select{padding:12px; border-radius:8px; border:1px solid rgba(255,255,255,0.06); background:transparent; color:inherit}
.label{color:var(--muted); font-size:13px}
.form-actions{display:flex; gap:10px; margin-top:8px}
.toast{padding:10px; border-radius:8px; margin-top:8px}
.toast.success{background:linear-gradient(90deg, rgba(16,185,129,0.12), rgba(16,185,129,0.06)); color:#bbf7d0}
.toast.error{background:linear-gradient(90deg, rgba(239,68,68,0.08), rgba(239,68,68,0.04)); color:#ffdede}

/* Orders */
.orders-grid{display:grid; gap:12px}
.order-card{background:linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01)); padding:14px; border-radius:10px; display:flex; flex-direction:column}
.order-head{display:flex; align-items:center; justify-content:space-between}
.order-row{color:var(--muted); margin-top:6px}
.muted{color:var(--muted)}

/* Responsive */
@media (max-width:900px){
  .form-grid{grid-template-columns:1fr}
  .hero{flex-direction:column; align-items:flex-start}
}
`