import jsPDF from 'jspdf'
import { saveCase } from '../services/caseStorage'

export function ClaimSummary() {
  const condition = sessionStorage.getItem('selectedCondition') || ''
  const icd = JSON.parse(sessionStorage.getItem('selectedIcdCodes') || '[]') as string[]
  const diagnostic = JSON.parse(sessionStorage.getItem('selectedDiagnostic') || '[]') as string[]
  const ongoing = JSON.parse(sessionStorage.getItem('selectedOngoing') || '[]') as string[]
  const evidenceNotes = sessionStorage.getItem('evidenceNotes') || ''
  const medicines = JSON.parse(sessionStorage.getItem('selectedMedicines') || '[]') as any[]

  return (
    <div style={{ padding: 24 }}>
      <h2>Claim Summary</h2>
      <div>
        <strong>Identified Condition:</strong> {condition || '—'}
      </div>
      <div style={{ marginTop: 8 }}>
        <strong>Confirmed ICD-10 Codes:</strong>
        <ul>
          {icd.map((c) => <li key={c}>{c}</li>)}
        </ul>
      </div>
      <div style={{ marginTop: 8 }}>
        <strong>Selected Treatments</strong>
        <div>
          <em>Diagnostic:</em>
          <ul>
            {diagnostic.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </div>
        <div>
          <em>Ongoing:</em>
          <ul>
            {ongoing.map((o) => <li key={o}>{o}</li>)}
          </ul>
        </div>
      </div>
      <div style={{ marginTop: 8 }}>
        <strong>Evidence Notes:</strong>
        <pre style={{ whiteSpace: 'pre-wrap' }}>{evidenceNotes || '—'}</pre>
      </div>
      <div style={{ marginTop: 8 }}>
        <strong>Selected Medicines:</strong>
        <ul>
          {medicines.map((m, idx) => (
            <li key={idx}>
              {m.medicineNameAndStrength} — {m.activeIngredient} — {m.medicineClass}
              {m.excludedPlans ? ` (Excluded: ${m.excludedPlans})` : ''}
              {m.motivation ? ` | Motivation: ${m.motivation}` : ''}
            </li>
          ))}
        </ul>
      </div>
      <div style={{ marginTop: 12 }}>
        <button onClick={() => {
          const id = crypto.randomUUID()
          saveCase({ id, createdAt: new Date().toISOString(), condition, icdCodes: icd, diagnostic, ongoing, evidenceNotes, medicines })
          alert('Case saved')
        }}>Save Case</button>
        <button style={{ marginLeft: 8 }} onClick={() => {
          const doc = new jsPDF()
          doc.text(`Condition: ${condition}`, 10, 10)
          doc.text(`ICD: ${icd.join(', ')}`, 10, 20)
          doc.text('Diagnostic:', 10, 30)
          diagnostic.forEach((d, i) => doc.text(`- ${d}`, 10, 40 + i * 6))
          const yStart = 40 + diagnostic.length * 6 + 6
          doc.text('Ongoing:', 10, yStart)
          ongoing.forEach((o, i) => doc.text(`- ${o}`, 10, yStart + 10 + i * 6))
          doc.save('claim-summary.pdf')
        }}>Export PDF</button>
      </div>
    </div>
  )
}


