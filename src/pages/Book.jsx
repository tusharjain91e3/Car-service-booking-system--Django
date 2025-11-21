import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Book() {
  const [services, setServices] = useState([])

  // form fields
  const [selectedService, setSelectedService] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [license, setLicense] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/services/')
      .then(res => setServices(res.data))
  }, [])

  const submitBooking = async (e) => {
    e.preventDefault()
    try {
      // Create customer
      const custRes = await axios.post('http://127.0.0.1:8000/api/customers/', {
        full_name: name,
        phone,
        email,
      })
      const customer = custRes.data

      // Create car
      const carRes = await axios.post('http://127.0.0.1:8000/api/cars/', {
        customer: customer.id,
        make,
        model,
        license_plate: license
      })

      const car = carRes.data

      // Create booking
      const bookingRes = await axios.post('http://127.0.0.1:8000/api/bookings/', {
        service_id: selectedService,
        car_id: car.id,
        customer: customer.id,
        scheduled_at: scheduledAt,
        notes: "Booked via customer app"
      })

      alert(`Booking Successful! Booking ID: ${bookingRes.data.id}`)
    } catch (err) {
      console.error(err)
      alert("Failed to place order. Check inputs or server.")
    }
  }

  return (
    <div>
      <h2 className="page-title">Book a Car Wash Service</h2>

      <form className="form-card" onSubmit={submitBooking}>

        <label>Choose Service</label>
        <select 
          required 
          value={selectedService} 
          onChange={e => setSelectedService(e.target.value)}
        >
          <option value="">Select a service</option>
          {services.map(s => (
            <option key={s.id} value={s.id}>
              {s.name} — ₹{s.price}
            </option>
          ))}
        </select>

        <h3 className="form-section-title">Customer Details</h3>

        <input required placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} />
        <input required placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} />
        <input required placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />

        <h3 className="form-section-title">Car Details</h3>

        <input required placeholder="Car Make" value={make} onChange={e => setMake(e.target.value)} />
        <input required placeholder="Car Model" value={model} onChange={e => setModel(e.target.value)} />
        <input required placeholder="License Plate" value={license} onChange={e => setLicense(e.target.value)} />

        <label>Preferred Date & Time</label>
        <input
          required
          type="datetime-local"
          value={scheduledAt}
          onChange={e => setScheduledAt(e.target.value)}
        />

        <button className="btn-submit" type="submit">Confirm Booking</button>
      </form>
    </div>
  )
}
