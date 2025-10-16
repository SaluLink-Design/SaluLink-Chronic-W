import { loadCases } from '../services/caseStorage'

export function Cases() {
  const cases = loadCases()
  return (
    <div style={{ padding: 24 }}>
      <h2>Saved Cases</h2>
      {cases.length === 0 && <div>No cases yet.</div>}
      {cases.length > 0 && (
        <ul>
          {cases.map((c) => (
            <li key={c.id}>
              <strong>{c.condition}</strong> — {c.icdCodes.join(', ')} — {new Date(c.createdAt).toLocaleString()}
            </li>
          ))}
        </ul>
      )}
    </div>
  )}


