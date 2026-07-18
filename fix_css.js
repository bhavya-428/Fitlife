const fs = require('fs');
const file = 'c:/Users/Bhavya/OneDrive/Documents/Bhavya/projects/junior/fitlife/assets/css/style.css';
let content = fs.readFileSync(file, 'utf8');

const replacement = `  background-color: var(--primary-hover);
  color: white !important;
}

/* Glassmorphism */
.glass-panel {
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow);
  border-radius: var(--border-radius);
  padding: 1.5rem;
}

/* Navigation */
.navbar {
  position: relative;
  margin: 1rem auto;
  width: 90%;
  max-width: 1200px;
  z-index: 1000;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  border-radius: 50px;
  padding: 0.75rem 2rem;
  transition: all 0.3s ease;
}

[data-theme="dark"] .navbar {
  background: rgba(27, 29, 41, 0.7);
  border-color: rgba(255, 255, 255, 0.05);
}

.navbar .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 0;
}

.nav-brand {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--primary);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.nav-links {
  display: flex;
  gap: 1.5rem;
  align-items: center;
}

.nav-links a:not(.btn) {
  color: var(--text-main);
  font-weight: 500;
}
.nav-links a:not(.btn):hover {
  color: var(--primary);
}

.mobile-toggle {
  display: none;
  font-size: 1.5rem;
  cursor: pointer;
  background: none;
  border: none;
  color: var(--text-main);
}

/* Main Layout */
main {
  min-height: calc(100vh - 200px);
}

/* Dashboard Layout */
.dashboard-layout {
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 2.5rem;
  width: 100%;
  padding: 2rem 3%;
}

.sidebar {`;

content = content.replace(/  background-color: var\(--primary-hover\);\r?\n\.sidebar \{/, replacement);

fs.writeFileSync(file, content);
console.log("CSS fixed successfully.");
