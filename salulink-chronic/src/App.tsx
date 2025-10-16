import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import { Splash } from './screens/Splash'
import { Assessment } from './screens/Assessment'
import { IcdSelection } from './screens/IcdSelection'
import { TreatmentSelection } from './screens/TreatmentSelection'
import { EvidenceUpload } from './screens/EvidenceUpload'
import { MedicineSelection } from './screens/MedicineSelection'
import { ClaimSummary } from './screens/ClaimSummary'
import { AppLayout } from './layouts/AppLayout'
import { Cases } from './screens/Cases'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route element={<AppLayout />}>
          <Route path="/assessment" element={<Assessment />} />
          <Route path="/icd" element={<IcdSelection />} />
          <Route path="/treatment" element={<TreatmentSelection />} />
          <Route path="/evidence" element={<EvidenceUpload />} />
          <Route path="/medicines" element={<MedicineSelection />} />
          <Route path="/summary" element={<ClaimSummary />} />
          <Route path="/cases" element={<Cases />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
