import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadAuthi, AuthiData, ConditionData, MedicineItem } from '../services/authi'

export function MedicineSelection() {
  const navigate = useNavigate()
  const [authi, setAuthi] = useState<AuthiData | null>(null)
  const selectedCondition = sessionStorage.getItem('selectedCondition') || ''
  const [selectedMeds, setSelectedMeds] = useState<number[]>([])
  const [motivations, setMotivations] = useState<Record<number, string>>({})

  useEffect(() => {
    loadAuthi().then(setAuthi).catch(console.error)
  }, [])

  const conditionData: ConditionData | null = useMemo(() => {
    if (!authi || !selectedCondition) return null
    return (
      authi.systems.cardiovascular.conditions[selectedCondition] ||
      authi.systems.endocrineMetabolic.conditions[selectedCondition] ||
      null
    )
  }, [authi, selectedCondition])

  function toggleMed(idx: number) {
    setSelectedMeds((prev) => prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx])
  }

  function onConfirm() {
    const selected = (conditionData?.medicines || []).filter((_, i) => selectedMeds.includes(i))
    const payload = selected.map((m, i) => ({
      ...m,
      motivation: motivations[i] || ''
    }))
    sessionStorage.setItem('selectedMedicines', JSON.stringify(payload))
    navigate('/summary')
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>Medicine Selection</h2>
      {!conditionData && <div>Loading...</div>}
      {conditionData && (
        <>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th align="left">Select</th>
                <th align="left">Class</th>
                <th align="left">Active</th>
                <th align="left">Name & Strength</th>
                <th align="left">CDA Core/Priority/Saver</th>
                <th align="left">CDA Exec/Comp</th>
                <th align="left">Excluded Plans</th>
                <th align="left">Motivation (if excluded)</th>
              </tr>
            </thead>
            <tbody>
              {conditionData.medicines.map((m: MedicineItem, idx: number) => (
                <tr key={idx}>
                  <td>
                    <label>
                      <span style={{ position: 'absolute', left: -9999 }}>Select {m.medicineNameAndStrength}</span>
                      <input
                        type="checkbox"
                        aria-label={`Select ${m.medicineNameAndStrength}`}
                        checked={selectedMeds.includes(idx)}
                        onChange={() => toggleMed(idx)}
                      />
                    </label>
                  </td>
                  <td>{m.medicineClass}</td>
                  <td>{m.activeIngredient}</td>
                  <td>{m.medicineNameAndStrength}</td>
                  <td>{m.cdaCorePrioritySaver}</td>
                  <td>{m.cdaExecutiveComprehensive}</td>
                  <td>{m.excludedPlans}</td>
                  <td>
                    <label>
                      <span style={{ position: 'absolute', left: -9999 }}>Motivation for {m.medicineNameAndStrength}</span>
                      <input
                        type="text"
                        placeholder="Motivation..."
                        aria-label={`Motivation for ${m.medicineNameAndStrength}`}
                        value={motivations[idx] || ''}
                        onChange={(e) => setMotivations({ ...motivations, [idx]: e.target.value })}
                      />
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ marginTop: 12 }}>
            <button onClick={onConfirm} disabled={selectedMeds.length === 0}>Confirm Medicines</button>
          </div>
        </>
      )}
    </div>
  )
}


