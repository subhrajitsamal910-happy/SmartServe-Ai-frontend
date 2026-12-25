import { Navigate, Route, Routes } from 'react-router-dom'

function ArchitecturePlaceholder() {
  return (
    <main className="architecture-placeholder">
      <section>
        <h1>SmartServe AI</h1>
        <p>Frontend architecture is ready.</p>
        <p>UI development will begin soon.</p>
      </section>
    </main>
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ArchitecturePlaceholder />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
