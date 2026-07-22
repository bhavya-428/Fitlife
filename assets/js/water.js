// FitLife Water Tracker Logic & Glass Filling Animation

document.addEventListener('DOMContentLoaded', () => {
  initWaterTracker();
});

function initWaterTracker() {
  const container = document.getElementById('water-glass-container');
  if (!container) return;

  const waterCountEl = document.getElementById('water-count');
  const waterGoalText = document.getElementById('water-goal-text');
  const waterPct = document.getElementById('water-pct');
  const waterTextRatio = document.getElementById('water-text-ratio');
  const waterProgressFill = document.getElementById('water-progress-fill');
  
  const addBtn = document.getElementById('water-add');
  const removeBtn = document.getElementById('water-remove');

  // Load state
  let count = parseInt(localStorage.getItem('fitlife_water') || '0', 10);
  const goal = 8; // 8 glasses = 2.0 L

  function renderGlasses() {
    container.innerHTML = '';
    for (let i = 0; i < goal; i++) {
      const glass = document.createElement('div');
      glass.className = 'water-glass' + (i < count ? ' filled' : '');
      glass.title = `Glass ${i + 1} (250ml)`;
      glass.dataset.index = i;

      const liquid = document.createElement('div');
      liquid.className = 'liquid';
      glass.appendChild(liquid);

      glass.addEventListener('click', () => {
        if (i < count && i === count - 1) {
          // Unfill last filled glass
          setWaterCount(count - 1);
        } else if (i < count) {
          // Set to this glass count
          setWaterCount(i + 1);
        } else {
          // Fill up to this glass
          setWaterCount(i + 1);
        }
      });

      container.appendChild(glass);
    }
  }

  function setWaterCount(newCount) {
    const prevCount = count;
    count = Math.max(0, Math.min(goal, newCount));
    localStorage.setItem('fitlife_water', count.toString());
    localStorage.setItem('fitlife_water_count', count.toString());

    updateUI(prevCount);
  }

  function updateUI(prevCount) {
    if (waterCountEl) waterCountEl.textContent = count;
    if (waterGoalText) waterGoalText.textContent = goal;

    const pctVal = Math.round((count / goal) * 100);
    if (waterPct) waterPct.textContent = `${pctVal}%`;
    if (waterTextRatio) waterTextRatio.textContent = `${count} of ${goal} glasses (${(count * 0.25).toFixed(1)} L)`;
    if (waterProgressFill) waterProgressFill.style.width = `${pctVal}%`;

    // Update glass elements with smooth transition
    const glasses = container.querySelectorAll('.water-glass');
    glasses.forEach((glass, idx) => {
      if (idx < count) {
        if (!glass.classList.contains('filled')) {
          glass.classList.add('filled');
          glass.classList.add('just-filled');
          setTimeout(() => glass.classList.remove('just-filled'), 400);
        }
      } else {
        glass.classList.remove('filled');
      }
    });

    // Update Dashboard Top Cards if present
    updateDashboardWaterCards(count, goal);
  }

  function updateDashboardWaterCards(cnt, gl) {
    const dashWaterVal = document.getElementById('dash-water-val');
    const dashWaterBar = document.getElementById('dash-water-bar');
    const dashWaterPct = document.getElementById('dash-water-pct');
    const planWaterLiters = document.getElementById('plan-water-liters');
    const planWaterGlasses = document.getElementById('plan-water-glasses');

    const liters = (cnt * 0.25).toFixed(1);
    const pct = Math.round((cnt / gl) * 100);

    if (dashWaterVal) dashWaterVal.textContent = liters;
    if (dashWaterBar) dashWaterBar.style.width = `${pct}%`;
    if (dashWaterPct) dashWaterPct.textContent = `${pct}%`;
    if (planWaterLiters) planWaterLiters.textContent = liters;
    if (planWaterGlasses) planWaterGlasses.textContent = cnt;

    if (typeof window.updateDashboardStats === 'function') {
      window.updateDashboardStats();
    }
  }

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      setWaterCount(count + 1);
    });
  }

  if (removeBtn) {
    removeBtn.addEventListener('click', () => {
      setWaterCount(count - 1);
    });
  }

  // Initial setup
  renderGlasses();
  updateUI(count);
}
