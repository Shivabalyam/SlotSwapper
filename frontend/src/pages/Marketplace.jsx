import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function Marketplace() {
  const { api } = useAuth()
  const [others, setOthers] = useState([])
  const [mine, setMine] = useState([])
  const swappableMine = useMemo(() => mine.filter(m => m.status === 'SWAPPABLE'), [mine])
  const [modal, setModal] = useState(null) // event being requested
  const [picked, setPicked] = useState('')
  const [msg, setMsg] = useState('')

  async function load() {
    const [a, b] = await Promise.all([
      api.get('/api/swappable-slots'),
      api.get('/api/events/me')
    ])
    setOthers(a.data)
    setMine(b.data)
  }
  useEffect(() => { load() }, [])

  async function submitRequest() {
    setMsg('')
    try {
      await api.post('/api/swap-request', { mySlotId: picked, theirSlotId: modal._id })
      setModal(null); setPicked('')
      await load()
      setMsg('Request sent')
    } catch (e) {
      setMsg(e?.response?.data?.message || 'Failed to request swap')
    }
  }

  return (
    <div>
      <h2>Marketplace</h2>
      {msg && <div>{msg}</div>}
      <ul>
        {others.map(ev => (
          <li key={ev._id} style={{ marginTop: 8 }}>
            <b>{ev.title}</b> [{ev.status}] {new Date(ev.startTime).toLocaleString()} - {new Date(ev.endTime).toLocaleString()} {' '}
            <button onClick={()=>setModal(ev)}>Request Swap</button>
          </li>
        ))}
      </ul>

      {modal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.3)' }} onClick={()=>setModal(null)}>
          <div style={{ background:'#fff', padding:16, maxWidth:420, margin:'10% auto' }} onClick={e=>e.stopPropagation()}>
            <h3>Offer one of your swappable slots</h3>
            <select value={picked} onChange={e=>setPicked(e.target.value)} style={{ width:'100%' }}>
              <option value="">Select slot</option>
              {swappableMine.map(ev => (
                <option key={ev._id} value={ev._id}>{ev.title} {new Date(ev.startTime).toLocaleString()}</option>
              ))}
            </select>
            <div style={{ marginTop: 8 }}>
              <button disabled={!picked} onClick={submitRequest}>Send</button>
              <button style={{ marginLeft: 8 }} onClick={()=>setModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


