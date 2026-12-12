import { BrowserRouter, Route, Routes } from 'react-router';
import Nav from './components/Nav.jsx';
import Home from './pages/Home.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <div className="sticky top-0 z-30">
        <Nav />
      </div>

      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}
