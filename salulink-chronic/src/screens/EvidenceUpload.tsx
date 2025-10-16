import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export function EvidenceUpload() {
  const navigate = useNavigate()
  const [notes, setNotes] = useState('')

  function onNext() {
    sessionStorage.setItem('evidenceNotes', notes)
    navigate('/medicines')
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>Evidence Upload</h2>
      <p>Attach documents (placeholder) and/or add notes below.</p>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Notes on evidence..."
        style={{ width: '100%', height: 160 }}
      />
      <div style={{ marginTop: 12 }}>
        <button onClick={onNext}>Continue</button>
      </div>
    </div>
  )
}


