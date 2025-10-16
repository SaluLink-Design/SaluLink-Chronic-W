import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadAuthi, AuthiData, ConditionData } from '../services/authi'

export function IcdSelection() {
  const navigate = useNavigate()
  const [authi, setAuthi] = useState<AuthiData | null>(null)
  const [selectedCondition, setSelectedCondition] = useState('')
  const [selectedCodes, setSelectedCodes] = useState<string[]>([])

  useEffect(() => {
    loadAuthi().then(setAuthi).catch(console.error)
  }, [])

  const allConditions: string[] = useMemo(() => {
    if (!authi) return []
    const c = Object.keys(authi.systems.cardiovascular.conditions)
    const e = Object.keys(authi.systems.endocrineMetabolic.conditions)
    return [...new Set([...c, ...e])]
  }, [authi])

  const conditionData: ConditionData | null = useMemo(() => {
    if (!authi || !selectedCondition) return null
    return (
      authi.systems.cardiovascular.conditions[selectedCondition] ||
      authi.systems.endocrineMetabolic.conditions[selectedCondition] ||
      null
    )
  }, [authi, selectedCondition])

  function toggleCode(code: string) {
    setSelectedCodes((prev) => prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code])
  }

  function onConfirm() {
    sessionStorage.setItem('selectedCondition', selectedCondition)
    sessionStorage.setItem('selectedIcdCodes', JSON.stringify(selectedCodes))
    navigate('/treatment')
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>ICD-10 Code Selection</h2>
      {!authi && <div>Loading...</div>}
      {authi && (
        <>
          <div>
            <label>
              Condition:&nbsp;
              <select value={selectedCondition} onChange={(e) => setSelectedCondition(e.target.value)}>
                <option value="">Select condition...</option>
                {allConditions.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          {conditionData && (
            <div style={{ marginTop: 16 }}>
              <strong>Available ICD-10 codes:</strong>
              <ul>
                {conditionData.icd10.map((i) => (
                  <li key={i.code}>
                    <label>
                      <input
                        type="checkbox"
                        checked={selectedCodes.includes(i.code)}
                        onChange={() => toggleCode(i.code)}
                      />
                      &nbsp;{i.code} — {i.description}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button onClick={onConfirm} disabled={!selectedCondition || selectedCodes.length === 0}>
            Confirm ICD Codes
          </button>
        </>
      )}
    </div>
  )
}


