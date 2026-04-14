import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import HomePage from './pages/HomePage'
import ExplorePage from './pages/ExplorePage'
import VendorDetailPage from './pages/VendorDetailPage'
import PlannerPage from './pages/PlannerPage'

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/vendor/:id" element={<VendorDetailPage />} />
          <Route path="/planner" element={<PlannerPage />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  )
}
