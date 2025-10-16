import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadAuthi, AuthiData, ConditionData, TreatmentItem } from '../services/authi'

export function TreatmentSelection() {
  const navigate = useNavigate()
  const [authi, setAuthi] = useState<AuthiData | null>(null)
  const selectedCondition = sessionStorage.getItem('selectedCondition') || ''
  const [selectedDiagnostic, setSelectedDiagnostic] = useState<string[]>([])
  const [selectedOngoing, setSelectedOngoing] = useState<string[]>([])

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

  function selectableId(item: TreatmentItem) {
    return `${item.description}__${item.code}`
  }

  function toggle(list: string[], setList: (v: string[]) => void, id: string) {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id])
  }

  function onConfirm() {
    sessionStorage.setItem('selectedDiagnostic', JSON.stringify(selectedDiagnostic))
    sessionStorage.setItem('selectedOngoing', JSON.stringify(selectedOngoing))
    navigate('/evidence')
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>Treatment Selection</h2>
      {!conditionData && <div>Loading...</div>}
      {conditionData && (
        <>
          <div>
            <strong>Diagnostic Basket</strong>
            <ul>
              {conditionData.treatment.diagnostic.map((d) => {
                const id = selectableId(d)
                const covered = (d.covered || '').trim()
                return (
                  <li key={id}>
                    <label>
                      <input
                        type="checkbox"
                        checked={selectedDiagnostic.includes(id)}
                        onChange={() => toggle(selectedDiagnostic, setSelectedDiagnostic, id)}
                      />
                      &nbsp;{d.description} ({d.code}) — Covered: {covered || 'n/a'}
                    </label>
                  </li>
                )
              })}
            </ul>
          </div>
          <div style={{ marginTop: 12 }}>
            <strong>Ongoing Management</strong>
            <ul>
              {conditionData.treatment.ongoing.map((o) => {
                const id = selectableId(o)
                const covered = (o.covered || '').trim()
                return (
                  <li key={id}>
                    <label>
                      <input
                        type="checkbox"
                        checked={selectedOngoing.includes(id)}
                        onChange={() => toggle(selectedOngoing, setSelectedOngoing, id)}
                      />
                      &nbsp;{o.description} ({o.code}) — Covered: {covered || 'n/a'}
                    </label>
                  </li>
                )
              })}
            </ul>
          </div>
          <button onClick={onConfirm} disabled={selectedDiagnostic.length === 0 && selectedOngoing.length === 0}>Confirm Treatment</button>
        </>
      )}
    </div>
  )
}


