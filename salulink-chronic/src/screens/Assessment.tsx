import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyzeWithClinicalBert } from '../services/clinicalBert'

export function Assessment() {
  const [note, setNote] = useState('')
  const [suggested, setSuggested] = useState<string[]>([])
  const navigate = useNavigate()

  function onAnalyze() {
    const res = analyzeWithClinicalBert(note)
    setSuggested(res.conditions)
  }

  function onContinue() {
    // carry suggested conditions via sessionStorage for simplicity
    sessionStorage.setItem('suggestedConditions', JSON.stringify(suggested))
    navigate('/icd')
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>Initial Assessment</h2>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Enter clinical notes..."
        style={{ width: '100%', height: 160 }}
      />
      <div style={{ marginTop: 12 }}>
        <button onClick={onAnalyze}>Analyse</button>
        <button onClick={onContinue} disabled={suggested.length === 0} style={{ marginLeft: 8 }}>Continue</button>
      </div>
      {suggested.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <strong>Suggested conditions:</strong>
          <ul>
            {suggested.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}


