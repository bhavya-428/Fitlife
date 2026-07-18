const fs = require('fs');
const file = 'c:/Users/Bhavya/OneDrive/Documents/Bhavya/projects/junior/fitlife/assets/css/style.css';
let content = fs.readFileSync(file, 'utf8');

const missingContent = `  --border: #334155;
  
  --glass-bg: #1E293B;
  --glass-border: #334155;
  --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
}

/* Hide scrollbars globally for a sleek look */
::-webkit-scrollbar {
  display: none;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

svg, i, .glass-panel, .form-control {
  transition: all 0.3s ease;
}

body {`;

content = content.replace(/  --border: #334155;\r?\n\r?\nbody \{/, missingContent);
fs.writeFileSync(file, content);
console.log('Fixed');
