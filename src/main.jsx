import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import '@fontsource-variable/anek-latin/standard.css';
import '@fontsource-variable/anek-devanagari';
import '@fontsource-variable/anek-gujarati';
import '@fontsource-variable/anek-bangla';
import '@fontsource-variable/anek-gurmukhi';
import '@fontsource-variable/anek-kannada';
import '@fontsource-variable/anek-malayalam';
import '@fontsource-variable/anek-odia';
import '@fontsource-variable/anek-tamil';
import '@fontsource-variable/anek-telugu';
import './styles/base.css';
import './styles/home.css';
import './styles/state.css';
import './styles/journey.css';
import './styles/pages.css';
import './styles/atlas.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
