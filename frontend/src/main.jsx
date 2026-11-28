import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles/global.css';
// Diimpor terakhir agar urutan CSS-nya setelah semua CSS komponen (override menang)
import './styles/view-mode.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
