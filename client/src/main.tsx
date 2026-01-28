import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    console.log('Service workers not supported');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
      updateViaCache: 'none'
    });
    
    console.log('SW registered:', registration.scope);

    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      if (!newWorker) return;

      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          console.log('New version available! Refresh to update.');
          
          const updateBanner = document.createElement('div');
          updateBanner.id = 'sw-update-banner';
          updateBanner.innerHTML = `
            <div style="
              position: fixed;
              bottom: 20px;
              left: 50%;
              transform: translateX(-50%);
              background: linear-gradient(135deg, #e91e63, #9c27b0);
              color: white;
              padding: 12px 24px;
              border-radius: 12px;
              box-shadow: 0 4px 20px rgba(233, 30, 99, 0.4);
              z-index: 10000;
              display: flex;
              align-items: center;
              gap: 12px;
              font-family: system-ui, sans-serif;
            ">
              <span>New version available!</span>
              <button onclick="window.location.reload()" style="
                background: white;
                color: #e91e63;
                border: none;
                padding: 8px 16px;
                border-radius: 6px;
                font-weight: bold;
                cursor: pointer;
              ">Update</button>
            </div>
          `;
          document.body.appendChild(updateBanner);
        }
      });
    });

    setInterval(() => {
      registration.update();
    }, 60 * 60 * 1000);

  } catch (error) {
    console.log('SW registration failed:', error);
  }
}

window.addEventListener('load', registerServiceWorker);

let refreshing = false;
navigator.serviceWorker?.addEventListener('controllerchange', () => {
  if (refreshing) return;
  refreshing = true;
  window.location.reload();
});

createRoot(document.getElementById("root")!).render(<App />);
