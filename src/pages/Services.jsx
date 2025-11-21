import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Services() {
  const [services, setServices] = useState([])

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/services/')
      .then(res => setServices(res.data))
  }, [])

  return (
    <div>
      <h2 className="page-title">Available Car Wash Services</h2>

      {services.length === 0 && <p>No services available. Please add some in admin.</p>}

      <div className="card-grid">
        {services.map(s => (
          <div className="service-card" key={s.id}>
            <h3>{s.name}</h3>
            <p className="price">₹{s.price}</p>
            <p className="duration">{s.duration_minutes} minutes</p>
            <p className="description">{s.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
