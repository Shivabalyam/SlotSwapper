import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function Requests() {
  const { api } = useAuth()
  const [incoming, setIncoming] = useState([])
  const [outgoing, setOutgoing] = useState([])
  const [msg, setMsg] = useState('')

  async function load() {
    const { data } = await api.get('/api/requests')
    setIncoming(data.incoming)
    setOutgoing(data.outgoing)
  }
  useEffect(() => { load() }, [])

  async function respond(id, accept) {
    setMsg('')
    try {
      await api.post(`/api/swap-response/${id}`, { accept })
      await load()
      setMsg(accept ? 'Accepted' : 'Rejected')
    } catch (e) {
      setMsg(e?.response?.data?.message || 'Failed')
    }
  }

  return (
    <div>
      <h2>Requests</h2>
      {msg && <div>{msg}</div>}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <div>
          <h3>Incoming</h3>
          <ul>
            {incoming.map(r => (
              <li key={r._id} style={{ marginTop:8 }}>
                Offer my slot: <b>{r.theirSlot?.title}</b> for their: <b>{r.mySlot?.title}</b> - [{r.status}]
                {r.status === 'PENDING' && (
                  <span style={{ marginLeft: 8 }}>
                    <button onClick={()=>respond(r._id, true)}>Accept</button>
                    <button style={{ marginLeft: 8 }} onClick={()=>respond(r._id, false)}>Reject</button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Outgoing</h3>
          <ul>
            {outgoing.map(r => (
              <li key={r._id} style={{ marginTop:8 }}>
                Offered: <b>{r.mySlot?.title}</b> for <b>{r.theirSlot?.title}</b> - [{r.status}]
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}


