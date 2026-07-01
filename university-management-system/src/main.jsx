import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/global.css';
import App from './App.jsx';
import { ThemeModeProvider } from './context/ThemeModeContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeModeProvider>
      <AuthProvider>
        <BrowserRouter>
          <App />
          <ToastContainer
            position="top-right"
            theme="colored"
            autoClose={3500}
            newestOnTop
            toastClassName="ums-toast"
          />
        </BrowserRouter>
      </AuthProvider>
    </ThemeModeProvider>
  </StrictMode>
);
