// FitLife Workouts & Progress Sheet Module

const WORKOUT_CALORIE_MAP = {
  'HIIT Sprints': { cals: 300, mins: 20 },
  'Jump Rope': { cals: 200, mins: 15 },
  'Brisk Walking': { cals: 150, mins: 30 },
  'Bodyweight Squats': { cals: 100, mins: 10 },
  'Push-ups': { cals: 80, mins: 10 },
  'Core Plank': { cals: 40, mins: 5 },
  'Barbell Squats': { cals: 200, mins: 20 },
  'Deadlifts': { cals: 250, mins: 25 },
  'Bench Press': { cals: 150, mins: 15 },
  'Pull-ups': { cals: 100, mins: 10 },
  'Dumbbell Lunges': { cals: 120, mins: 15 },
  'Active Stretch': { cals: 50, mins: 15 },
  'Indoor Cycling': { cals: 350, mins: 45 },
  'Morning Yoga': { cals: 50, mins: 15 },
  'Full Body Stretch': { cals: 60, mins: 20 },
  'Tai Chi Flow': { cals: 70, mins: 20 },
  'Pilates Core': { cals: 120, mins: 25 }
};

// Calculate completed workout stats from localStorage
function getWorkoutProgressStats() {
  const today = new Date().getDay();
  const completedMap = JSON.parse(localStorage.getItem('fitlife_completed_workouts') || '{}');

  let totalMins = 0;
  let totalCalories = 0;
  let workoutCount = 0;

  for (const key in completedMap) {
    if (key.startsWith(`${today}_`) && completedMap[key]) {
      const workoutTitle = key.substring(key.indexOf('_') + 1);
      const entry = completedMap[key];

      let mins = 15;
      if (typeof entry === 'object' && entry.mins) {
        mins = entry.mins;
      } else if (typeof entry === 'number') {
        mins = entry;
      }

      let cals = 0;
      if (WORKOUT_CALORIE_MAP[workoutTitle]) {
        // Proportional burn rate if duration varies
        const defaultDef = WORKOUT_CALORIE_MAP[workoutTitle];
        cals = Math.round((entry.mins || defaultDef.mins) * (defaultDef.cals / defaultDef.mins));
      } else {
        cals = Math.round(mins * 8); // Default 8 kcal/min
      }

      totalMins += mins;
      totalCalories += cals;
      workoutCount++;
    }
  }

  return { totalMins, totalCalories, workoutCount };
}

// Function to open Progress Sheet modal
window.openProgressSheet = function () {
  const stats = getWorkoutProgressStats();
  const { totalMins, totalCalories, workoutCount } = stats;

  // Format time
  let timeFormatted = `${totalMins} Mins`;
  if (totalMins >= 60) {
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    timeFormatted = mins > 0 ? `${hrs}h ${mins}m` : `${hrs} Hour${hrs > 1 ? 's' : ''}`;
  }

  // Food calorie equivalents
  const CHEESE_CAL = 113; // 1 slice of Cheddar Cheese (~113 kcal)
  const PIZZA_CAL = 285;  // 1 slice of Pizza (~285 kcal)
  const COOKIE_CAL = 150; // 1 Chocolate Chip Cookie (~150 kcal)
  const APPLE_CAL = 95;   // 1 Medium Apple (~95 kcal)
  const SODA_CAL = 140;   // 1 Can of Soda (~140 kcal)
  const BURGER_CAL = 535; // 1 Cheeseburger (~535 kcal)

  const cheeseSlices = (totalCalories / CHEESE_CAL).toFixed(1);
  const pizzaSlices = (totalCalories / PIZZA_CAL).toFixed(1);
  const cookiesBurned = (totalCalories / COOKIE_CAL).toFixed(1);
  const applesBurned = (totalCalories / APPLE_CAL).toFixed(1);
  const sodaCans = (totalCalories / SODA_CAL).toFixed(1);
  const burgersBurned = (totalCalories / BURGER_CAL).toFixed(1);

  // Dynamic Cheese & Food comparison text
  let cheeseComparisonHeadline = '';
  if (totalCalories === 0) {
    cheeseComparisonHeadline = `Complete a 15-min workout to burn off the calories of <strong>1 slice of Cheese 🧀 (~113 kcal)</strong> or <strong>1 Apple 🍎 (~95 kcal)</strong>!`;
  } else {
    const cheeseFormatted = cheeseSlices.endsWith('.0') ? parseInt(cheeseSlices) : cheeseSlices;
    cheeseComparisonHeadline = `🔥 You have burned <strong>${totalCalories} kcal</strong>! That is equal to burning off the calories from <strong>${cheeseFormatted} slice${parseFloat(cheeseSlices) === 1 ? '' : 's'} of Cheese 🧀</strong>!`;
  }

  // Create modal container if not existing
  let modal = document.getElementById('progress-sheet-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'progress-sheet-modal';
    document.body.appendChild(modal);
  }

  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(8px);
    z-index: 10000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    opacity: 0;
    transition: opacity 0.25s ease-in-out;
  `;

  modal.innerHTML = `
    <div id="progress-sheet-content" style="
      background: var(--surface, #ffffff);
      color: var(--ink, #0f172a);
      border: 1px solid var(--border, #e2e8f0);
      border-radius: 24px;
      max-width: 580px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      padding: 1.75rem;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      transform: translateY(20px);
      transition: transform 0.25s ease-in-out;
      font-family: inherit;
    ">
      <!-- Header -->
      <div style="display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 1.25rem;">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <div style="width: 44px; height: 44px; border-radius: 12px; background: rgba(99, 102, 241, 0.12); color: #6366f1; display: flex; align-items: center; justify-content: center; font-size: 1.3rem;">
            📊
          </div>
          <div>
            <h3 style="margin: 0; font-size: 1.25rem; font-weight: 700; color: var(--ink, #0f172a);">Workout Progress Sheet</h3>
            <p style="margin: 0.15rem 0 0 0; font-size: 0.85rem; color: var(--subtext, #64748b);">Your daily active duration & calorie burn breakdown</p>
          </div>
        </div>
        <button onclick="closeProgressSheet()" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--subtext, #94a3b8); line-height: 1; padding: 0.25rem;">&times;</button>
      </div>

      <!-- Stat Cards -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; margin-bottom: 1.25rem;">
        <!-- Card 1: Time -->
        <div style="background: rgba(99, 102, 241, 0.08); border: 1px solid rgba(99, 102, 241, 0.2); border-radius: 14px; padding: 1rem; text-align: center;">
          <div style="font-size: 0.75rem; font-weight: 600; color: var(--subtext, #64748b); text-transform: uppercase; letter-spacing: 0.5px;">Time Done</div>
          <div style="font-size: 1.35rem; font-weight: 800; color: #4f46e5; margin: 0.25rem 0 0.1rem 0;">${timeFormatted}</div>
          <div style="font-size: 0.7rem; color: var(--subtext, #94a3b8);">Active Workout</div>
        </div>

        <!-- Card 2: Calories -->
        <div style="background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.2); border-radius: 14px; padding: 1rem; text-align: center;">
          <div style="font-size: 0.75rem; font-weight: 600; color: var(--subtext, #64748b); text-transform: uppercase; letter-spacing: 0.5px;">Calories Burned</div>
          <div style="font-size: 1.35rem; font-weight: 800; color: #d97706; margin: 0.25rem 0 0.1rem 0;">${totalCalories} <span style="font-size: 0.8rem; font-weight: 600;">kcal</span></div>
          <div style="font-size: 0.7rem; color: var(--subtext, #94a3b8);">Energy Expended</div>
        </div>

        <!-- Card 3: Workouts -->
        <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.2); border-radius: 14px; padding: 1rem; text-align: center;">
          <div style="font-size: 0.75rem; font-weight: 600; color: var(--subtext, #64748b); text-transform: uppercase; letter-spacing: 0.5px;">Workouts</div>
          <div style="font-size: 1.35rem; font-weight: 800; color: #059669; margin: 0.25rem 0 0.1rem 0;">${workoutCount}</div>
          <div style="font-size: 0.7rem; color: var(--subtext, #94a3b8);">Completed Today</div>
        </div>
      </div>

      <!-- Featured Cheese Comparison Banner -->
      <div style="
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(234, 88, 12, 0.1) 100%);
        border: 1px solid rgba(245, 158, 11, 0.35);
        border-radius: 16px;
        padding: 1.15rem 1.25rem;
        margin-bottom: 1.25rem;
        display: flex;
        align-items: center;
        gap: 1rem;
      ">
        <div style="font-size: 2.2rem; flex-shrink: 0; background: rgba(255,255,255,0.7); width: 54px; height: 54px; border-radius: 14px; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
          🧀
        </div>
        <div>
          <div style="font-size: 0.75rem; font-weight: 700; color: #d97706; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.2rem;">Cheese Burn Comparison</div>
          <div style="font-size: 0.95rem; line-height: 1.45; color: var(--ink, #1e293b);">${cheeseComparisonHeadline}</div>
        </div>
      </div>

      <!-- Food Equivalence Grid -->
      <div style="margin-bottom: 1.25rem;">
        <h4 style="margin: 0 0 0.75rem 0; font-size: 0.95rem; font-weight: 700; color: var(--ink, #0f172a); display: flex; align-items: center; gap: 0.4rem;">
          <span>🍔</span> What your burned calories equal in food:
        </h4>

        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.65rem;">
          <!-- Cheese -->
          <div style="background: var(--surface-subtle, rgba(248, 250, 252, 0.8)); border: 1px solid var(--border, #e2e8f0); border-radius: 12px; padding: 0.75rem 0.9rem; display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.3rem;">🧀</span>
              <div>
                <div style="font-size: 0.85rem; font-weight: 600; color: var(--ink, #0f172a);">Cheese Slice</div>
                <div style="font-size: 0.7rem; color: var(--subtext, #94a3b8);">~113 kcal</div>
              </div>
            </div>
            <div style="font-size: 1rem; font-weight: 700; color: #d97706;">${cheeseSlices} <span style="font-size: 0.75rem; font-weight: 500;">slices</span></div>
          </div>

          <!-- Pizza -->
          <div style="background: var(--surface-subtle, rgba(248, 250, 252, 0.8)); border: 1px solid var(--border, #e2e8f0); border-radius: 12px; padding: 0.75rem 0.9rem; display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.3rem;">🍕</span>
              <div>
                <div style="font-size: 0.85rem; font-weight: 600; color: var(--ink, #0f172a);">Pizza Slice</div>
                <div style="font-size: 0.7rem; color: var(--subtext, #94a3b8);">~285 kcal</div>
              </div>
            </div>
            <div style="font-size: 1rem; font-weight: 700; color: #ef4444;">${pizzaSlices} <span style="font-size: 0.75rem; font-weight: 500;">slices</span></div>
          </div>

          <!-- Cookies -->
          <div style="background: var(--surface-subtle, rgba(248, 250, 252, 0.8)); border: 1px solid var(--border, #e2e8f0); border-radius: 12px; padding: 0.75rem 0.9rem; display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.3rem;">🍪</span>
              <div>
                <div style="font-size: 0.85rem; font-weight: 600; color: var(--ink, #0f172a);">Cookie</div>
                <div style="font-size: 0.7rem; color: var(--subtext, #94a3b8);">~150 kcal</div>
              </div>
            </div>
            <div style="font-size: 1rem; font-weight: 700; color: #b45309;">${cookiesBurned} <span style="font-size: 0.75rem; font-weight: 500;">cookies</span></div>
          </div>

          <!-- Apple -->
          <div style="background: var(--surface-subtle, rgba(248, 250, 252, 0.8)); border: 1px solid var(--border, #e2e8f0); border-radius: 12px; padding: 0.75rem 0.9rem; display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.3rem;">🍎</span>
              <div>
                <div style="font-size: 0.85rem; font-weight: 600; color: var(--ink, #0f172a);">Apple</div>
                <div style="font-size: 0.7rem; color: var(--subtext, #94a3b8);">~95 kcal</div>
              </div>
            </div>
            <div style="font-size: 1rem; font-weight: 700; color: #10b981;">${applesBurned} <span style="font-size: 0.75rem; font-weight: 500;">apples</span></div>
          </div>

          <!-- Soda -->
          <div style="background: var(--surface-subtle, rgba(248, 250, 252, 0.8)); border: 1px solid var(--border, #e2e8f0); border-radius: 12px; padding: 0.75rem 0.9rem; display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.3rem;">🥤</span>
              <div>
                <div style="font-size: 0.85rem; font-weight: 600; color: var(--ink, #0f172a);">Can of Soda</div>
                <div style="font-size: 0.7rem; color: var(--subtext, #94a3b8);">~140 kcal</div>
              </div>
            </div>
            <div style="font-size: 1rem; font-weight: 700; color: #3b82f6;">${sodaCans} <span style="font-size: 0.75rem; font-weight: 500;">cans</span></div>
          </div>

          <!-- Cheeseburger -->
          <div style="background: var(--surface-subtle, rgba(248, 250, 252, 0.8)); border: 1px solid var(--border, #e2e8f0); border-radius: 12px; padding: 0.75rem 0.9rem; display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.3rem;">🍔</span>
              <div>
                <div style="font-size: 0.85rem; font-weight: 600; color: var(--ink, #0f172a);">Cheeseburger</div>
                <div style="font-size: 0.7rem; color: var(--subtext, #94a3b8);">~535 kcal</div>
              </div>
            </div>
            <div style="font-size: 1rem; font-weight: 700; color: #8b5cf6;">${burgersBurned} <span style="font-size: 0.75rem; font-weight: 500;">burgers</span></div>
          </div>
        </div>
      </div>

      <!-- Action Button -->
      <button onclick="closeProgressSheet()" style="
        width: 100%;
        padding: 0.75rem;
        border: none;
        border-radius: 12px;
        background: #5a5ce5;
        color: white;
        font-weight: 600;
        font-size: 0.95rem;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(90, 92, 229, 0.25);
        transition: transform 0.15s ease, background 0.15s ease;
      ">
        Keep Up The Great Work! 💪
      </button>
    </div>
  `;

  // Trigger smooth enter transition
  requestAnimationFrame(() => {
    modal.style.opacity = '1';
    const content = document.getElementById('progress-sheet-content');
    if (content) content.style.transform = 'translateY(0)';
  });

  // Close when clicking outside content
  modal.onclick = function (e) {
    if (e.target === modal) {
      closeProgressSheet();
    }
  };
};

// Function to close Progress Sheet modal
window.closeProgressSheet = function () {
  const modal = document.getElementById('progress-sheet-modal');
  if (modal) {
    modal.style.opacity = '0';
    const content = document.getElementById('progress-sheet-content');
    if (content) content.style.transform = 'translateY(20px)';
    setTimeout(() => {
      if (modal && modal.parentNode) {
        modal.parentNode.removeChild(modal);
      }
    }, 250);
  }
};

// Auto-bind click handlers to any button with class .btn-view-progress
document.addEventListener('DOMContentLoaded', () => {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-view-progress');
    if (btn) {
      e.preventDefault();
      window.openProgressSheet();
    }
  });
});
