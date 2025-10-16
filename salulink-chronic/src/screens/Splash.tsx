import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export function Splash() {
  const navigate = useNavigate()
  useEffect(() => {
    const t = setTimeout(() => navigate('/assessment'), 800)
    return () => clearTimeout(t)
  }, [navigate])
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <h1>SaluLink Chronic</h1>
    </div>
  )
}


