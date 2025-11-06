import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function Dashboard() {
  const { api } = useAuth()
  const [events, setEvents] = useState([])
  const [form, setForm] = useState({ title: '', startTime: '', endTime: '', status: 'BUSY' })

  async function load() {
    const { data } = await api.get('/api/events/me')
    setEvents(data)
  }
  useEffect(() => { load() }, [])

  async function create(e) {
    e.preventDefault()
    await api.post('/api/events', form)
    setForm({ title: '', startTime: '', endTime: '', status: 'BUSY' })
    await load()
  }

  async function toggle(id, status) {
    const next = status === 'SWAPPABLE' ? 'BUSY' : 'SWAPPABLE'
    await api.patch(`/api/events/${id}`, { status: next })
    await load()
  }

  return (
    <div>
      <h2>My Events</h2>
      <form onSubmit={create} style={{ display: 'grid', gap: 8, maxWidth: 520 }}>
        <input placeholder="Title" value={form.title} onChange={e=>setForm({ ...form, title: e.target.value })} />
        <input placeholder="Start ISO" value={form.startTime} onChange={e=>setForm({ ...form, startTime: e.target.value })} />
        <input placeholder="End ISO" value={form.endTime} onChange={e=>setForm({ ...form, endTime: e.target.value })} />
        <select value={form.status} onChange={e=>setForm({ ...form, status: e.target.value })}>
          <option>BUSY</option>
          <option>SWAPPABLE</option>
        </select>
        <button type="submit">Create</button>
      </form>

      <ul>
        {events.map(ev => (
          <li key={ev._id} style={{ marginTop: 8 }}>
            <b>{ev.title}</b> [{ev.status}] {new Date(ev.startTime).toLocaleString()} - {new Date(ev.endTime).toLocaleString()} {' '}
            <button onClick={()=>toggle(ev._id, ev.status)}>Toggle Swappable</button>
          </li>
        ))}
      </ul>
    </div>
  )
}


