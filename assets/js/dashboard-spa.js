document.addEventListener('DOMContentLoaded', () => {
  // Load initial global state
  const user = JSON.parse(localStorage.getItem('fitlife_user') || '{}');
  const cleanName = (user.name || '').trim().toLowerCase();
  if (!user.name || cleanName === 'demo user' || cleanName === 'user') {
    user.name = 'nani';
    localStorage.setItem('fitlife_user', JSON.stringify(user));
    window.location.reload();
  }
  const profile = JSON.parse(localStorage.getItem('fitlife_profile') || '{}');

  // Set date
  const dateElement = document.getElementById('current-date');
  if (dateElement) {
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    dateElement.textContent = `Today is ${new Date().toLocaleDateString('en-US', options)}`;
  }

  // Hydrate header
  const displayName = user.nickname || user.name || 'User';
  const fn = document.getElementById('greeting-name');
  if (fn) fn.textContent = user.nickname ? user.nickname : displayName.split(' ')[0];
  const wn = document.getElementById('workout-greeting-name');
  if (wn) wn.textContent = user.nickname ? user.nickname : displayName.split(' ')[0];
  const un = document.getElementById('user-name-display');
  if (un) un.textContent = displayName;
  const ua = document.getElementById('user-avatar');
  if (ua) ua.textContent = displayName.charAt(0).toUpperCase();

  if (profile.goal) {
    const ug = document.getElementById('user-goal-display');
    if (ug) ug.textContent = profile.goal + " Goal";
  }

  // --- SPA ROUTING LOGIC ---
  const spaLinks = document.querySelectorAll('.spa-link');
  const spaTabs = document.querySelectorAll('.spa-tab');

  function showTab(targetId) {
    spaTabs.forEach(t => t.style.display = 'none');
    spaLinks.forEach(l => l.classList.remove('active'));

    const target = document.getElementById(targetId);
    if (target) {
      target.style.display = 'block';
      target.classList.add('fade-in');
    }

    const activeLink = document.querySelector(`.spa-link[data-target="${targetId}"]`);
    if (activeLink) activeLink.classList.add('active');

    // Save to local storage to persist active tab on refresh
    localStorage.setItem('fitlife_active_tab', targetId);
    
    if (targetId === 'tab-dashboard') {
      if (typeof updateDashboardStats === 'function') updateDashboardStats();
    }
    if (targetId === 'tab-workout') {
      if (typeof window.restoreWorkoutState === 'function') window.restoreWorkoutState();
    }
    
    // Close mobile sidebar on navigation
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('active');
  }

  // --- MOBILE SIDEBAR LOGIC ---
  let overlay = document.querySelector('.sidebar-overlay');
  const sidebar = document.querySelector('.sidebar');
  if (!overlay && sidebar) {
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    // Insert before sidebar so it's in the same stacking context, but z-index handles the layering
    sidebar.parentNode.insertBefore(overlay, sidebar);
  }
  
  const mobileMenuBtns = document.querySelectorAll('.mobile-menu-btn');
  
  mobileMenuBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (sidebar) sidebar.classList.add('open');
      if (overlay) overlay.classList.add('active');
    });
  });
  
  if (overlay) {
    overlay.addEventListener('click', () => {
      if (sidebar) sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  }

  // --- REMINDERS DYNAMIC UPDATE ---
  function updateReminders() {
    const now = new Date();
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();
    const currentTimeValue = currentHours * 60 + currentMinutes;

    const reminders = document.querySelectorAll('.reminder-item');
    reminders.forEach(reminder => {
      const timeStr = reminder.getAttribute('data-time');
      if (!timeStr) return;
      
      const [hours, minutes] = timeStr.split(':').map(Number);
      const reminderTimeValue = hours * 60 + minutes;

      if (currentTimeValue >= reminderTimeValue) {
        reminder.style.opacity = '0.5';
        const textElement = reminder.querySelector('.reminder-text');
        if (textElement) {
          textElement.style.textDecoration = 'line-through';
        }
      } else {
        reminder.style.opacity = '1';
        const textElement = reminder.querySelector('.reminder-text');
        if (textElement) {
          textElement.style.textDecoration = 'none';
        }
      }
    });
  }
  
  updateReminders();
  setInterval(updateReminders, 60000); // Update every minute

  spaLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.getAttribute('data-target');
      showTab(target);
    });
  });

  document.querySelectorAll('.back-to-dash').forEach(btn => {
    btn.addEventListener('click', () => showTab('tab-dashboard'));
  });

  // Restore active tab on load
  const savedTab = localStorage.getItem('fitlife_active_tab');
  if (savedTab) {
    showTab(savedTab);
  }

  // --- GLOBAL STATE SYNC (Updates widgets when returning to dashboard) ---
  function updateDashboardWidgets() {
    // Water
    const waterGlasses = parseInt(localStorage.getItem('fitlife_water') || '0');
    const wDash = document.getElementById('dash-water');
    if (wDash) wDash.textContent = waterGlasses;
    const wTarget = document.getElementById('dash-water-target');
    if (wTarget) wTarget.textContent = profile.dailyGoals?.water || 8;

    // BMI
    const bmiDash = document.getElementById('dash-bmi');
    if (bmiDash) bmiDash.textContent = profile.bmi || '--';

    // Streak / Goal Progress
    let streak = parseInt(localStorage.getItem('fitlife_streak') || '0');
    const goalProg = document.getElementById('dash-goal-progress');
    // For prototype, max streak is 30 days
    if (goalProg) {
      let pct = Math.min(100, Math.round((streak / 30) * 100));
      goalProg.textContent = `${pct}%`;
    }
    const streakBadgeText = document.getElementById('badge-streak-text');
    if (streakBadgeText) streakBadgeText.textContent = `${streak}-Day Streak`;
  }

  updateDashboardWidgets();

  // --- WATER TRACKER LOGIC ---
  const waterTarget = parseInt(profile.dailyGoals?.water || '8');
  let currentWater = parseInt(localStorage.getItem('fitlife_water') || '0');
  
  const waterCount = document.getElementById('water-count');
  const waterFill = document.getElementById('water-progress-fill');
  const glassContainer = document.getElementById('water-glass-container');
  const dashMiniContainer = document.getElementById('dash-mini-glasses');

  function initGlasses(container, isMini) {
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < waterTarget; i++) {
      const glass = document.createElement('div');
      glass.className = 'water-glass';
      if (isMini) {
        glass.style.width = '30px';
        glass.style.height = '40px';
        glass.style.borderWidth = '2px';
        glass.style.borderRadius = '0 0 4px 4px';
      }
      glass.dataset.index = i;
      glass.addEventListener('click', () => toggleGlass(i));
      container.appendChild(glass);
    }
  }

  initGlasses(glassContainer, false);
  initGlasses(dashMiniContainer, true);

  function updateWaterUI() {
    if (waterCount) waterCount.textContent = currentWater;
    // Save glasses count (integer) - this is what we load on init
    localStorage.setItem('fitlife_water', currentWater);
    // Also save as liters for dashboard stats display
    localStorage.setItem('fitlife_water_liters', (currentWater * 0.25).toFixed(2));

    document.querySelectorAll('.water-glass').forEach((g) => {
      const idx = parseInt(g.dataset.index);
      if (idx < currentWater) g.classList.add('filled');
      else g.classList.remove('filled');
    });

    const pct = Math.round((currentWater / waterTarget) * 100);
    if (waterFill) waterFill.style.width = `${Math.min(pct, 100)}%`;
    
    const waterPctEl = document.getElementById('water-pct');
    if (waterPctEl) waterPctEl.textContent = `${pct}%`;
    
    const waterRatioEl = document.getElementById('water-text-ratio');
    if (waterRatioEl) waterRatioEl.textContent = `${currentWater} of ${waterTarget} glasses`;

    const waterGoalText = document.getElementById('water-goal-text');
    if (waterGoalText) waterGoalText.textContent = waterTarget;

    // Update dashboard silently
    updateDashboardWidgets();
    if (typeof window.updateDashboardStats === 'function') window.updateDashboardStats();
  }

  function toggleGlass(index) {
    if (index < currentWater) {
      currentWater = index;
    } else {
      currentWater = index + 1;
    }
    updateWaterUI();
  }

  const wAdd = document.getElementById('water-add');
  if (wAdd) wAdd.addEventListener('click', () => { if (currentWater < waterTarget) { currentWater++; updateWaterUI(); } });

  const wRem = document.getElementById('water-remove');
  if (wRem) wRem.addEventListener('click', () => { if (currentWater > 0) { currentWater--; updateWaterUI(); } });

  const dAdd = document.getElementById('dash-water-add');
  if (dAdd) dAdd.addEventListener('click', () => { if (currentWater < waterTarget) { currentWater++; updateWaterUI(); } });

  const dRem = document.getElementById('dash-water-remove');
  if (dRem) dRem.addEventListener('click', () => { if (currentWater > 0) { currentWater--; updateWaterUI(); } });

  updateWaterUI();

  // --- STREAK CHECK-IN (Legacy logic removed, unified below) ---

  const breakStreakBtn = document.getElementById('btn-break-streak');
  if (breakStreakBtn) {
    breakStreakBtn.addEventListener('click', () => {
      localStorage.setItem('fitlife_streak', '0');
      localStorage.removeItem('fitlife_last_checkin');
      if (checkInBtn) {
        checkInBtn.textContent = 'Daily Check-In';
        checkInBtn.classList.remove('btn-secondary');
        checkInBtn.classList.add('btn-outline');
      }
      updateDashboardWidgets();

      const waModal = document.getElementById('whatsapp-modal');
      if (waModal) {
        waModal.innerHTML = '<h4 style="margin:0; font-size:1rem; color:white;">WhatsApp Notification Sent (Streak Broken)</h4>';
        waModal.style.display = 'block';
        setTimeout(() => { waModal.style.display = 'none'; }, 5000);
      }
    });
  }

  // --- EMAIL REMINDER LOGIC ---
  window.triggerEmailReminder = async function (force = false, customMessage = null) {
    const today = new Date().toDateString();
    const lastCheckIn = localStorage.getItem('fitlife_last_checkin');

    if (!force && lastCheckIn === today) {
      console.log("User already checked in. Skipping Email reminder.");
      return;
    }

    const u = JSON.parse(localStorage.getItem('fitlife_user') || '{}');
    let emailAddress = u.email || document.getElementById('settings-email')?.value;

    if (emailAddress) {
      const messageText = customMessage || `Hi ${u.name || 'there'}! It's time for your daily workout. You haven't checked in yet today. Keep up your streak! 💪`;
      
      try {
        const response = await fetch(`http://${window.location.hostname}:3001/send-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailAddress, message: messageText })
        });
        
        const data = await response.json();
        
        if (data.success) {
          alert("Success! The real email has been sent to your inbox. Check your email!");
          localStorage.setItem('fitlife_last_email_reminder', today);
        } else {
          alert("Failed to send test email. Is the Node server running?");
        }
      } catch (e) {
        console.error(e);
        alert("Could not connect to Email Server. Make sure 'node email-server.js' is running on port 3001.");
      }
    } else {
      alert("Please save your Email Address first!");
    }
  };

  window.sendEmailTestMessage = function() {
    window.triggerEmailReminder(true, "This is a test message from FitLife! Your Email integration is working perfectly. 💪");
  };

  // --- SETTINGS TAB LOGIC ---
  const btnSaveEmail = document.getElementById('btn-save-email');
  const inputEmail = document.getElementById('settings-email');
  const emailStatus = document.getElementById('email-connected-status');
  
  if (btnSaveEmail && inputEmail) {
    const u = JSON.parse(localStorage.getItem('fitlife_user') || '{}');
    if (u.email) {
      inputEmail.value = u.email;
      if (emailStatus) {
        emailStatus.textContent = "Connected";
        emailStatus.style.color = "var(--success)";
      }
    } else {
      if (emailStatus) {
        emailStatus.textContent = "Not Connected";
        emailStatus.style.color = "var(--text-muted)";
      }
    }

    btnSaveEmail.addEventListener('click', () => {
      const val = inputEmail.value.trim();
      if (!val.includes('@')) {
        alert("Please enter a valid email address.");
        return;
      }
      u.email = val;
      localStorage.setItem('fitlife_user', JSON.stringify(u));
      
      // Tell backend about the new email for cron jobs
      fetch(`http://${window.location.hostname}:3001/update-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: val })
      }).catch(console.error);
      
      if (emailStatus) {
        emailStatus.textContent = "Connected";
        emailStatus.style.color = "var(--success)";
      }
      
      const orig = btnSaveEmail.textContent;
      btnSaveEmail.textContent = "Saved!";
      setTimeout(() => { btnSaveEmail.textContent = orig; }, 2000);
    });
  }

  // The daily email reminder logic has been moved to the Node.js backend server
  // to ensure it runs even when the browser is closed.

  // --- BMI CALCULATOR DUAL SYNC LOGIC ---
  const bFt = document.getElementById('bmi-ft');
  const bIn = document.getElementById('bmi-in');
  const bCm = document.getElementById('bmi-cm');
  const bKg = document.getElementById('bmi-kg');
  const bRes = document.getElementById('bmi-res-text');
  const btnCalc = document.getElementById('btn-calc-bmi');

  // Restore saved inputs
  if (profile.heightCm && bCm) bCm.value = profile.heightCm;
  if (profile.weightKg && bKg) bKg.value = profile.weightKg;
  if (profile.bmi && bRes) {
    bRes.textContent = profile.bmi;
    bRes.style.color = "var(--primary)";
  }

  function bmiSyncCm() {
    if (bFt && bFt.value) {
      const ft = parseInt(bFt.value);
      const inc = parseInt(bIn.value || '0');
      bCm.value = ((ft * 12 + inc) * 2.54).toFixed(1);
    }
  }

  function bmiSyncFt() {
    if (bCm && bCm.value) {
      const cm = parseFloat(bCm.value);
      const totIn = cm / 2.54;
      let ft = Math.floor(totIn / 12);
      let inc = Math.round(totIn % 12);
      if (inc === 12) { ft++; inc = 0; }
      if (ft >= 3 && ft <= 7) {
        bFt.value = ft;
        bIn.value = inc;
      } else {
        bFt.value = ''; bIn.value = '';
      }
    }
  }

  // Sync the restored CM value to FT/IN immediately
  if (bCm && bCm.value) bmiSyncFt();

  if (bFt) bFt.addEventListener('change', bmiSyncCm);
  if (bIn) bIn.addEventListener('change', bmiSyncCm);
  if (bCm) bCm.addEventListener('input', bmiSyncFt);

  if (btnCalc) {
    btnCalc.addEventListener('click', () => {
      const isImperial = document.getElementById('bmi-imperial').style.display === 'block';
      let h, w;

      if (isImperial) {
        const ft = parseInt(bFt.value || '0');
        const inc = parseInt(bIn.value || '0');
        h = ((ft * 12) + inc) * 2.54; // Convert to cm
        w = parseFloat(document.getElementById('bmi-lbs').value || '0') * 0.453592; // Convert to kg
      } else {
        h = parseFloat(bCm.value);
        w = parseFloat(bKg.value);
      }

      if (h > 0 && w > 0) {
        const bmi = (w / ((h / 100) * (h / 100))).toFixed(1);
        bRes.textContent = bmi;
        bRes.style.color = "var(--primary)";

        const catEl = document.getElementById('bmi-category');
        const marker = document.getElementById('bmi-marker');

        let cat = "";
        let pct = 0; // 0 to 100 for gauge

        if (bmi < 18.5) {
          cat = "Underweight";
          catEl.style.color = "var(--accent-water)";
          pct = (bmi / 18.5) * 20; // First 20%
        } else if (bmi < 25) {
          cat = "Normal Weight";
          catEl.style.color = "var(--success)";
          pct = 20 + ((bmi - 18.5) / 6.5) * 30; // Next 30%
        } else if (bmi < 30) {
          cat = "Overweight";
          catEl.style.color = "var(--accent-achievement)";
          pct = 50 + ((bmi - 25) / 5) * 20; // Next 20%
        } else {
          cat = "Obese";
          catEl.style.color = "var(--danger)";
          pct = 70 + Math.min(((bmi - 30) / 10) * 30, 30); // Last 30%
        }

        if (catEl) catEl.textContent = cat;
        if (marker) {
          marker.style.display = 'block';
          marker.style.left = `${pct}%`;
        }
        
        // Update global state
        profile.bmi = bmi;
        profile.heightCm = h;
        profile.weightKg = w;
        localStorage.setItem('fitlife_profile', JSON.stringify(profile));
        updateDashboardWidgets();
      } else {
        alert('Please enter valid height and weight.');
      }
    });
  }

  // --- DYNAMIC DIET & WORKOUT POPULATION ---
  const workoutList = document.getElementById('workout-dynamic-list');
  const dietNorm = document.getElementById('diet-normal');
  const dietHome = document.getElementById('diet-home');

  if(workoutList) {
    if(profile.workoutPreferences && profile.workoutPreferences.length > 0) {
      workoutList.innerHTML = '';
      profile.workoutPreferences.forEach(pref => {
        let title = pref;
        let mins = 30;
        let benefits = "Improves overall health and burns calories.";
        
        if (profile.goal === 'Gain Weight') {
          if (pref.includes("Gym")) {
            title = "Heavy Hypertrophy Gym Session";
            mins = 75;
            benefits = "Focus on progressive overload to build muscle mass.";
          } else if (pref.includes("Home")) {
            title = "Home Muscle Builder (Calisthenics)";
            mins = 45;
            benefits = "High-tension bodyweight movements for muscle growth.";
          } else if (pref.includes("Walking") || pref.includes("Running") || pref.includes("Cycling")) {
            title = pref + " (Light Intensity)";
            mins = 20;
            benefits = "Light cardio to preserve calories while improving heart health.";
          } else if (pref.includes("Yoga")) {
            title = "Yoga / Stretching";
            mins = 25;
            benefits = "Improves flexibility and recovery for muscle growth.";
          }
        } else if (profile.goal === 'Maintain Fitness') {
          if (pref.includes("Gym")) {
            title = "Balanced Gym Session (Strength & Cardio)";
            mins = 45;
            benefits = "Maintains current strength levels and cardiovascular health.";
          } else if (pref.includes("Home")) {
            title = "Home Workout (Maintenance Routine)";
            mins = 30;
            benefits = "Keeps muscles engaged and flexible from home.";
          } else if (pref.includes("Walking") || pref.includes("Running") || pref.includes("Cycling")) {
            title = pref + " (Moderate Intensity)";
            mins = 30;
            benefits = "Maintains cardiovascular health and stamina.";
          } else if (pref.includes("Yoga")) {
            title = "Yoga / Flexibility";
            mins = 30;
            benefits = "Improves balance and mental well-being.";
          }
        } else {
          // Default / Lose Weight
          if (pref.includes("Gym")) {
            title = "Gym Session (HIIT & Weights)";
            mins = 60;
            benefits = "Maximizes calorie burn and fat loss while preserving muscle.";
          } else if (pref.includes("Home")) {
            title = "Home Workout (Fat Burning Circuit)";
            mins = 25;
            benefits = "Rapid fat loss and increased cardiovascular endurance.";
          } else if (pref.includes("Walking")) {
            title = "Brisk Walking";
            mins = 45;
            benefits = "Great for fat burn and low-impact cardiovascular health.";
          } else if (pref.includes("Running") || pref.includes("Cycling")) {
            title = pref + " (High Intensity)";
            mins = 45;
            benefits = "Keeps heart rate up to burn maximum calories.";
          } else if (pref.includes("Yoga")) {
            title = "Power Yoga";
            mins = 30;
            benefits = "Improves flexibility while burning extra calories.";
          }
        }

        workoutList.innerHTML += `
          <li style="padding: 1rem; border:1px solid var(--border); border-radius:8px; margin-bottom:1rem;">
            <h4>${title} (${mins} mins)</h4>
            <p class="text-muted" style="font-size:0.875rem;">Benefits: ${benefits}</p>
            <p style="font-size:0.75rem; color:var(--primary); font-weight:bold; margin-top:0.5rem;">Duration: Do this routine for 30 Days</p>
          </li>
        `;
      });
    } else {
      workoutList.innerHTML = `
        <li style="padding: 1rem; border:1px solid var(--border); border-radius:8px; margin-bottom:1rem;">
          <h4>Balanced Routine (30 mins)</h4>
          <p class="text-muted" style="font-size:0.875rem;">Benefits: Improves overall health and builds a baseline of fitness.</p>
          <p style="font-size:0.75rem; color:var(--primary); font-weight:bold; margin-top:0.5rem;">Duration: Do this daily for 30 Days</p>
        </li>
      `;
    }
  }

  const dietContent = document.getElementById('diet-dynamic-content');
  if (dietContent) {
    let currentDietType = 'normal';
    let currentDay = new Date().getDay();

    const typeBtns = document.querySelectorAll('.diet-type-btn');
    typeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        typeBtns.forEach(b => {
          b.classList.remove('active');
          b.style.background = 'var(--surface)';
          b.style.color = 'var(--ink)';
        });
        const target = e.currentTarget;
        target.classList.add('active');
        target.style.background = 'var(--primary)';
        target.style.color = 'white';
        currentDietType = target.dataset.type;
        renderDietPlan();
      });
    });

    const dayBtns = document.querySelectorAll('.diet-day-btn');
    dayBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        dayBtns.forEach(b => {
          b.classList.remove('active');
          if(b.dataset.day === "0") {
             b.style.background = '#ecfccb';
             b.style.color = '#4d7c0f';
          } else {
             b.style.background = 'var(--surface)';
             b.style.color = 'var(--ink)';
          }
        });
        const target = e.currentTarget;
        target.classList.add('active');
        if(target.dataset.day === "0") {
            target.style.background = '#84cc16'; // Darker green when active
            target.style.color = 'white';
        } else {
            target.style.background = 'var(--primary)';
            target.style.color = 'white';
        }
        currentDay = parseInt(target.dataset.day);
        renderDietPlan();
      });
    });

    const todayBtn = document.querySelector(`.diet-day-btn[data-day="${currentDay}"]`);
    if(todayBtn) {
       todayBtn.classList.add('active');
       if(currentDay === 0) {
           todayBtn.style.background = '#84cc16';
           todayBtn.style.color = 'white';
       } else {
           todayBtn.style.background = 'var(--primary)';
           todayBtn.style.color = 'white';
       }
    }

    let d1, d2, d3, h1, h2, h3, sunNormal, sunHome;
    if (profile.goal === 'Gain Weight') {
      d1 = {
        b: { title: 'Peanut Butter Banana Oats', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 650, pro: 25, img: 'assets/images/diet/gain_d1_b.jpg', proc: 'Cook oats in whole milk. Stir in peanut butter and banana.' },
        l: { title: 'Chicken & Sweet Potato Bowl', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 850, pro: 55, img: 'assets/images/diet/gain_d1_l.jpg', proc: 'Large portion of grilled chicken with diced sweet potatoes and avocado.' },
        s: { title: 'Mass Gainer Shake', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 500, pro: 35, img: 'assets/images/diet/gain_d1_s.jpg', proc: 'Milk, oats, peanut butter, and protein powder blended.' },
        d: { title: 'Salmon & Quinoa Feast', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 750, pro: 45, img: 'assets/images/diet/gain_d1_d.jpg', proc: 'Double portion of salmon baked with olive oil, served over quinoa.' }
      };
      d2 = {
        b: { title: 'Omelette with Avocado Toast', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 600, pro: 30, img: 'assets/images/diet/gain_d2_b.jpg', proc: '4 eggs omelette with cheese, 2 slices of thick toast and avocado.' },
        l: { title: 'Turkey Meatballs & Pasta', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 800, pro: 50, img: 'assets/images/diet/gain_d2_l.jpg', proc: 'Whole wheat pasta with heavy turkey meatballs and marinara.' },
        s: { title: 'Trail Mix & Greek Yogurt', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 450, pro: 20, img: 'assets/images/diet/gain_d2_s.jpg', proc: 'Full fat Greek yogurt topped with a generous handful of trail mix.' },
        d: { title: 'Beef Stir Fry with Rice', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 750, pro: 45, img: 'assets/images/diet/gain_d2_d.jpg', proc: 'Steak slices stir fried with broccoli, served over a large bowl of rice.' }
      };
      d3 = {
        b: { title: 'High Protein Smoothie Bowl', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 600, pro: 35, img: 'assets/images/diet/gain_d3_b.jpg', proc: 'Blend whole milk, protein powder, banana, and peanut butter. Top with granola.' },
        l: { title: 'Tuna Salad Sandwich', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 750, pro: 40, img: 'assets/images/diet/gain_d3_l.jpg', proc: '2 large sandwiches with tuna, mayo, and veggies.' },
        s: { title: 'Almonds and Protein Bar', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 400, pro: 25, img: 'assets/images/diet/gain_d3_s.jpg', proc: 'A handful of almonds and your favorite high-calorie protein bar.' },
        d: { title: 'Grilled Chicken & Rice Casserole', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 800, pro: 50, img: 'assets/images/diet/gain_d3_d.jpg', proc: 'Baked chicken and rice casserole with cheese and broccoli.' }
      };
      sunNormal = {
        b: { title: 'Sunday Protein Pancakes', time: '8:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 700, pro: 40, img: 'assets/images/diet/gain_sun_norm_b.jpg', proc: 'Stack of 4 protein pancakes with maple syrup and berries.' },
        l: { title: 'Mega Burrito Bowl', time: '1:30 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 900, pro: 45, img: 'assets/images/diet/gain_sun_norm_l.jpg', proc: 'Rice, beans, double chicken, guac, and cheese.' },
        d: { title: 'Steak and Potatoes', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 850, pro: 55, img: 'assets/images/diet/gain_sun_norm_d.jpg', proc: 'Large ribeye steak with mashed potatoes and asparagus.' }
      };
      
      h1 = {
        b: { title: 'Paratha with Butter', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 600, pro: 22, img: 'assets/images/diet/gain_h1_b.png', proc: 'A delicious Aloo Paratha with a melting dollop of butter.' },
        l: { title: 'Heavy Thali (Rice, Dal, Paneer)', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 800, pro: 30, img: 'assets/images/diet/gain_h1_l.png', proc: 'A traditional Indian Thali featuring rice, dal, paneer curry, and salad.' },
        s: { title: 'Peanut Butter Banana Slices', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 450, pro: 15, img: 'assets/images/diet/gain_h1_s.png', proc: 'Banana slices topped with creamy peanut butter, chocolate chips, and chia seeds.' },
        d: { title: 'Chicken Curry & Cauliflower Rice', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 700, pro: 40, img: 'assets/images/diet/gain_h1_d.png', proc: 'A bowl of rich chicken curry served with a side of cauliflower rice.' }
      };
      h2 = {
        b: { title: 'Besan Chilla with Cheese', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 550, pro: 20, img: 'assets/images/diet/gain_h2_b.png', proc: '3 besan chillas cooked in oil, stuffed with grated cheese.' },
        l: { title: 'Rajma Chawal', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 750, pro: 25, img: 'assets/images/diet/gain_h2_l.png', proc: 'Large bowl of kidney beans curry with generous portion of rice and ghee.' },
        s: { title: 'Dates & Mixed Nuts', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 400, pro: 10, img: 'assets/images/diet/gain_h2_s.png', proc: 'A handful of dates and mixed cashews, almonds, and walnuts.' },
        d: { title: '4 Rotis & Egg Curry', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 750, pro: 30, img: 'assets/images/diet/gain_h2_d.png', proc: 'Rich egg curry (3 eggs) served with 4 butter rotis.' }
      };
      h3 = {
        b: { title: 'Thick Poha with Peanuts', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 550, pro: 15, img: 'assets/images/diet/gain_h3_b.png', proc: 'Large bowl of poha loaded with peanuts and boiled potatoes.' },
        l: { title: 'Curd Rice & Potato Fry', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 700, pro: 18, img: 'assets/images/diet/gain_h3_l.png', proc: 'Thick curd rice mixed with tempered spices and crispy potato fry.' },
        s: { title: 'Protein Ladoo & Milk', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 450, pro: 20, img: 'assets/images/diet/gain_h3_s.png', proc: '2 homemade dry fruit ladoos with a glass of full cream milk.' },
        d: { title: 'Aloo Paratha (3 pcs)', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 800, pro: 15, img: 'assets/images/diet/gain_h3_d.png', proc: '3 thick aloo parathas with a generous serving of butter and curd.' }
      };
      sunHome = {
        b: { title: 'Sunday Puri Sabzi', time: '8:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 750, pro: 18, img: 'assets/images/diet/gain_sun_home_b.jpg', proc: '4 fried puris with spicy potato curry.' },
        l: { title: 'Chicken Biryani', time: '1:30 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 950, pro: 45, img: 'assets/images/diet/gain_sun_home_l.jpg', proc: 'Rich chicken biryani with raita and salad.' },
        d: { title: 'Mutton Curry & Rice', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 850, pro: 50, img: 'assets/images/diet/gain_sun_home_d.jpg', proc: 'Spicy mutton curry served with steamed basmati rice.' }
      };
      
    } else if (profile.goal === 'Maintain Fitness') {
      d1 = {
        b: { title: 'Avocado Toast with 2 Eggs', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 450, pro: 22, img: 'assets/images/diet/maint_d1_b.png', proc: 'Toast 2 slices of whole wheat bread, mash avocado, poach eggs.' },
        l: { title: 'Chicken & Quinoa Salad', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 600, pro: 45, img: 'assets/images/diet/maint_d1_l.png', proc: 'Grill chicken breast. Mix cooked quinoa with diced veggies and olive oil.' },
        s: { title: 'Greek Yogurt & Almonds', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 300, pro: 18, img: 'assets/images/diet/maint_d1_s.png', proc: 'Plain Greek yogurt topped with berries and almonds.' },
        d: { title: 'Baked Salmon with Brown Rice', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 550, pro: 35, img: 'assets/images/diet/maint_d1_d.png', proc: 'Season salmon, bake, and serve with a moderate portion of brown rice.' }
      };
      d2 = {
        b: { title: 'Oatmeal & Boiled Eggs', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 400, pro: 20, img: 'assets/images/diet/maint_d2_b.png', proc: 'Oatmeal topped with fruits, alongside 2 boiled eggs.' },
        l: { title: 'Turkey & Hummus Sandwich', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 550, pro: 30, img: 'assets/images/diet/maint_d2_l.png', proc: 'Whole wheat bread with turkey slices, hummus, and a side salad.' },
        s: { title: 'Apple & Peanut Butter', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 250, pro: 8, img: 'assets/images/diet/maint_d2_s.png', proc: '1 large apple sliced with 2 tbsp of peanut butter.' },
        d: { title: 'Lean Beef & Veggies', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 600, pro: 40, img: 'assets/images/diet/maint_d2_d.png', proc: 'Moderate portion of lean beef stir fried with plenty of mixed vegetables.' }
      };
      d3 = {
        b: { title: 'Protein Smoothie Bowl', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 400, pro: 25, img: 'assets/images/diet/maint_d3_b.jpg', proc: 'Blend spinach, berries, protein powder and top with chia seeds.' },
        l: { title: 'Tuna & Brown Rice Bowl', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 550, pro: 35, img: 'assets/images/diet/maint_d3_l.jpg', proc: 'Tuna chunks mixed with brown rice, cucumber, and light soy sauce.' },
        s: { title: 'Mixed Nuts', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 250, pro: 8, img: 'assets/images/diet/maint_d3_s.jpg', proc: 'A standard portion of mixed nuts.' },
        d: { title: 'Grilled Tofu & Quinoa', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 500, pro: 25, img: 'assets/images/diet/maint_d3_d.jpg', proc: 'Firm tofu grilled with spices, served with quinoa and steamed greens.' }
      };
      sunNormal = {
        b: { title: 'Sunday Waffles', time: '8:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 500, pro: 20, img: 'assets/images/diet/maint_sun_norm_b.jpg', proc: 'Whole wheat waffles with Greek yogurt and fresh berries.' },
        l: { title: 'Mediterranean Wrap', time: '1:30 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 550, pro: 25, img: 'assets/images/diet/maint_sun_norm_l.jpg', proc: 'Whole wheat wrap with grilled chicken, tzatziki, and greens.' },
        d: { title: 'Baked Cod & Veggies', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 500, pro: 35, img: 'assets/images/diet/maint_sun_norm_d.jpg', proc: 'Lightly seasoned baked cod served with roasted root vegetables.' }
      };
      
      h1 = {
        b: { title: 'Poha with Peanuts & Boiled Egg', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 400, pro: 14, img: 'assets/images/diet/maint_h1_b.jpg', proc: 'Sauté flattened rice with peanuts, serve with a boiled egg.' },
        l: { title: 'Rice, Dal and Veg Sabzi', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 550, pro: 18, img: 'assets/images/diet/maint_h1_l.jpg', proc: 'Balanced portion of rice, yellow lentils, and seasonal vegetables.' },
        s: { title: 'Makhana & Apple', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 200, pro: 5, img: 'assets/images/diet/maint_h1_s.jpg', proc: 'Dry roast makhana, serve with a fresh apple.' },
        d: { title: '2 Rotis with Dal Tadka', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 500, pro: 18, img: 'assets/images/diet/maint_h1_d.jpg', proc: 'Yellow dal with cumin tempering. Serve with 2 whole wheat rotis.' }
      };
      h2 = {
        b: { title: 'Besan Chilla & Yogurt', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 350, pro: 16, img: 'assets/images/diet/maint_h2_b.jpg', proc: '2 gram flour pancakes served with a small bowl of yogurt.' },
        l: { title: 'Dal Khichdi & Salad', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 500, pro: 16, img: 'assets/images/diet/maint_h2_l.jpg', proc: 'Comforting dal khichdi with a teaspoon of ghee and fresh salad.' },
        s: { title: 'Banana & Almonds', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 220, pro: 6, img: 'assets/images/diet/maint_h2_s.jpg', proc: '1 fresh banana and a small handful of almonds.' },
        d: { title: '2 Rotis & Soya Sabzi', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 550, pro: 22, img: 'assets/images/diet/maint_h2_d.jpg', proc: 'Nutrela (soya chunks) sabzi served with 2 rotis.' }
      };
      h3 = {
        b: { title: 'Upma & Boiled Egg', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 400, pro: 14, img: 'assets/images/diet/maint_h3_b.jpg', proc: 'Semolina upma cooked with veggies, served with 1 boiled egg.' },
        l: { title: 'Curd Rice & Pickle', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 450, pro: 12, img: 'assets/images/diet/maint_h3_l.jpg', proc: 'Soothing curd rice with tempering and a small side of pickle.' },
        s: { title: 'Boiled Chana Chat', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 250, pro: 10, img: 'assets/images/diet/maint_h3_s.jpg', proc: 'Boiled chickpeas mixed with chopped onions, tomatoes, and chaat masala.' },
        d: { title: 'Aloo Gobi & 2 Rotis', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 480, pro: 12, img: 'assets/images/diet/maint_h3_d.jpg', proc: 'Potato and cauliflower sabzi served with 2 rotis.' }
      };
      sunHome = {
        b: { title: 'Sunday Aloo Paratha', time: '8:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 450, pro: 12, img: 'assets/images/diet/maint_sun_home_b.jpg', proc: '1 large aloo paratha with a side of plain yogurt.' },
        l: { title: 'Chicken Curry & Rice', time: '1:30 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 600, pro: 35, img: 'assets/images/diet/maint_sun_home_l.jpg', proc: 'Homestyle chicken curry served with a moderate portion of rice.' },
        d: { title: 'Light Khichdi', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 400, pro: 12, img: 'assets/images/diet/maint_sun_home_d.jpg', proc: 'Easily digestible moong dal khichdi.' }
      };
      
    } else {
      // Lose Weight / Default
      d1 = {
        b: { title: 'Avocado Toast with Poached Eggs', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 350, pro: 18, img: 'assets/images/diet/d1_b.jpg', proc: 'Toast whole wheat bread, mash avocado, poach eggs for 3-4 mins.' },
        l: { title: 'Grilled Chicken & Quinoa Salad', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 550, pro: 45, img: 'assets/images/diet/d1_l.jpg', proc: 'Grill chicken breast. Mix cooked quinoa with diced veggies, olive oil, and lemon juice.' },
        s: { title: 'Greek Yogurt with Mixed Berries', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 200, pro: 15, img: 'assets/images/diet/d1_s.jpg', proc: 'Scoop plain Greek yogurt into a bowl, top with a handful of mixed berries.' },
        d: { title: 'Baked Salmon with Asparagus', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 450, pro: 35, img: 'assets/images/diet/d1_d.png', proc: 'Season salmon & asparagus with olive oil. Bake at 400°F for 12-15 mins.' }
      };
      d2 = {
        b: { title: 'Oatmeal with Almonds & Banana', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 300, pro: 10, img: 'assets/images/diet/d2_b.png', proc: 'Cook oats. Top with sliced banana and crushed almonds.' },
        l: { title: 'Turkey Wrap & Hummus', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 400, pro: 30, img: 'assets/images/diet/d2_l.png', proc: 'Spread hummus on wrap, add turkey and spinach.' },
        s: { title: 'Apple Slices with Peanut Butter', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 250, pro: 8, img: 'assets/images/diet/d2_s.png', proc: 'Slice an apple and serve with peanut butter.' },
        d: { title: 'Lentil Soup with Whole Grain Bread', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 350, pro: 18, img: 'assets/images/diet/d2_d.png', proc: 'Simmer lentils with veggies in broth.' }
      };
      d3 = {
        b: { title: 'Smoothie Bowl', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 280, pro: 12, img: 'assets/images/diet/d3_b.png', proc: 'Blend spinach, mango. Top with chia.' },
        l: { title: 'Brown Rice Sushi Bowl', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 480, pro: 25, img: 'assets/images/diet/d3_l.jpg', proc: 'Top brown rice with edamame, cucumber, soy sauce.' },
        s: { title: 'Handful of Mixed Nuts', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 200, pro: 6, img: 'assets/images/diet/d3_s.jpg', proc: 'Almonds, walnuts, and cookies.' },
        d: { title: 'Grilled Tofu with Bok Choy', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 380, pro: 22, img: 'assets/images/diet/d3_d.png', proc: 'Grill tofu. Sauté bok choy.' }
      };
      
      h1 = {
        b: { title: 'Poha / Scrambled Eggs', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 300, pro: 8, img: 'assets/images/diet/h1_b.png', proc: 'Sauté flattened rice with mustard seeds and peanuts.' },
        l: { title: 'Rice and Dal (Lentils)', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 450, pro: 15, img: 'assets/images/diet/h1_l.png', proc: 'Boil yellow lentils. Serve over rice.' },
        s: { title: 'Roasted Makhana / Apple', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 150, pro: 4, img: 'assets/images/diet/h1_s.png', proc: 'Dry roast makhana until crispy.' },
        d: { title: 'Chapati with Mixed Veg', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 400, pro: 12, img: 'assets/images/diet/h1_d.png', proc: 'Cook seasonal veg. Serve with chapatis.' }
      };
      h2 = {
        b: { title: 'Besan Chilla / Oatmeal', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 280, pro: 12, img: 'assets/images/diet/h2_b.png', proc: 'Mix gram flour with onions. Cook on pan.' },
        l: { title: 'Khichdi with Ghee', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 420, pro: 14, img: 'assets/images/diet/h2_l.png', proc: 'Pressure cook rice & dal. Top with ghee.' },
        s: { title: 'Banana and Almonds', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 200, pro: 5, img: 'assets/images/diet/h2_s.jpg', proc: 'Fresh banana and soaked almonds.' },
        d: { title: 'Roti with Dal Tadka', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 380, pro: 16, img: 'assets/images/diet/h2_d.png', proc: 'Yellow dal with cumin tempering. Serve with rotis.' }
      };
      h3 = {
        b: { title: 'Upma / Toast', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 320, pro: 8, img: 'assets/images/diet/h3_b.jpg', proc: 'Roast semolina. Cook with boiled water and veggies.' },
        l: { title: 'Curd Rice with Pickle', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 350, pro: 10, img: 'assets/images/diet/h3_l.png', proc: 'Mix cooked rice with curd. Temper with mustard seeds.' },
        s: { title: 'Boiled Egg & Cucumber', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 160, pro: 12, img: 'assets/images/diet/h3_s.jpg', proc: 'Boiled egg and cucumber slices.' },
        d: { title: 'Aloo Gobi & Roti', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 410, pro: 11, img: 'assets/images/diet/h3_d.png', proc: 'Stir-fry potato and cauliflower. Serve with chapati.' }
      };
  
      sunNormal = {
        b: { title: 'Protein Pancakes', time: '8:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 320, pro: 20, img: 'assets/images/diet/sun_normal_b.jpg', proc: 'Mix oat flour, protein powder, egg whites, and banana. Cook on a skillet.' },
        l: { title: 'Mediterranean Chickpea Salad', time: '1:30 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 420, pro: 15, img: 'assets/images/diet/sun_normal_l.jpg', proc: 'Toss chickpeas, cucumber, tomatoes, olives, and feta cheese with lemon vinaigrette.' },
        d: { title: 'Shrimp Tacos', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 450, pro: 30, img: 'assets/images/diet/sun_normal_d.jpg', proc: 'Sauté spiced shrimp. Serve in warm corn tortillas with cabbage slaw and lime.' }
      };
      sunHome = {
        b: { title: 'Aloo Paratha with Curd', time: '8:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 380, pro: 10, img: 'assets/images/diet/sun_home_b.jpg', proc: 'Stuff whole wheat dough with spiced mashed potatoes. Roast with ghee and serve with curd.' },
        l: { title: 'Paneer Masala', time: '1:30 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 450, pro: 18, img: 'assets/images/diet/sun_home_l.jpg', proc: 'Cook paneer cubes in a rich tomato, onion, and spices gravy. Serve with roti.' },
        d: { title: 'Spiced Buttermilk & Light Khichdi', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 320, pro: 8, img: 'assets/images/diet/sun_home_d.jpg', proc: 'Drink light buttermilk with spices, serve with easy-to-digest khichdi.' }
      };
    }

    // --- DASHBOARD DYNAMIC DATA ---
    const getDietCaloriesData = () => {
      const today = new Date().getDay();
      const dietType = localStorage.getItem('fitlife_diet_type') || 'normal';
      
      let activePlan;
      if(today === 1 || today === 4) activePlan = dietType === 'normal' ? d1 : h1;
      else if(today === 2 || today === 5) activePlan = dietType === 'normal' ? d2 : h2;
      else if(today === 3 || today === 6) activePlan = dietType === 'normal' ? d3 : h3;
      else activePlan = dietType === 'normal' ? sunNormal : sunHome;
      
      const completedKey = `fitlife_completed_meals`;
      const completed = JSON.parse(localStorage.getItem(completedKey) || '{}');
      
      let consumed = 0;
      let target = activePlan.b.cals + activePlan.l.cals + activePlan.d.cals + (activePlan.s ? activePlan.s.cals : 0);
      
      if (completed[`${dietType}_${today}_Breakfast`]) consumed += activePlan.b.cals;
      if (completed[`${dietType}_${today}_Lunch`]) consumed += activePlan.l.cals;
      if (activePlan.s && completed[`${dietType}_${today}_Snacks`]) consumed += activePlan.s.cals;
      if (completed[`${dietType}_${today}_Dinner`]) consumed += activePlan.d.cals;

      return { consumed, target };
    };

    const getWorkoutMinutesData = () => {
      const today = new Date().getDay();
      const completed = JSON.parse(localStorage.getItem('fitlife_completed_workouts') || '{}');
      
      let completedMins = 0;
      const target = 300;
      
      const workoutDurations = {
        'Brisk Walking': 30,
        'Morning Yoga': 15,
        'HIIT Sprints': 20,
        'Bodyweight Squats': 10,
        'Push-ups': 10
      };
      
      for (const key in completed) {
        if (key.startsWith(`${today}_`) && completed[key]) {
          const title = key.substring(key.indexOf('_') + 1);
          const val = completed[key];
          // Support both: {mins: N} from dashboard toggleWorkout, and true/boolean from old format
          if (typeof val === 'object' && val.mins) {
            completedMins += val.mins;
          } else {
            completedMins += workoutDurations[title] || 15;
          }
        }
      }
      return { completed: completedMins, target };
    };

    const updateDashboardStats = () => {
      // --- Calories ---
      const dietData = getDietCaloriesData();
      const caloriesVal = document.getElementById('dash-calories-consumed');
      const caloriesBar = document.getElementById('dash-calories-bar');
      const caloriesPct = document.getElementById('dash-calories-pct');
      
      if (caloriesVal) caloriesVal.textContent = dietData.consumed;
      const dashCaloriesTarget = document.getElementById('dash-calories-target');
      if (dashCaloriesTarget) dashCaloriesTarget.textContent = dietData.target;
      const calPercentage = dietData.target > 0 ? Math.round((dietData.consumed / dietData.target) * 100) : 0;
      if (caloriesPct) caloriesPct.textContent = `${calPercentage}%`;
      if (caloriesBar) caloriesBar.style.width = `${Math.min(100, calPercentage)}%`;
      
      const progressDietVal = document.getElementById('progress-diet-val');
      const progressDietBar = document.getElementById('progress-diet-bar');
      const progressDietPct = document.getElementById('progress-diet-pct');
      if (progressDietVal) progressDietVal.textContent = dietData.consumed;
      if (progressDietBar) progressDietBar.style.width = `${Math.min(100, calPercentage)}%`;
      if (progressDietPct) progressDietPct.textContent = `${calPercentage}%`;

      // --- Workout ---
      const workoutData = getWorkoutMinutesData();
      const workoutVal = document.getElementById('dash-workout-min');
      const workoutBar = document.getElementById('dash-workout-bar');
      const workoutPct = document.getElementById('dash-workout-pct');
      
      if (workoutVal) workoutVal.textContent = workoutData.completed;
      const workoutPercentage = Math.round((workoutData.completed / workoutData.target) * 100);
      if (workoutPct) workoutPct.textContent = `${workoutPercentage}%`;
      if (workoutBar) workoutBar.style.width = `${Math.min(100, workoutPercentage)}%`;
      
      const progressWorkoutVal = document.getElementById('progress-workout-val');
      const progressWorkoutBar = document.getElementById('progress-workout-bar');
      const progressWorkoutPct = document.getElementById('progress-workout-pct');
      if (progressWorkoutVal) progressWorkoutVal.textContent = workoutData.completed;
      if (progressWorkoutBar) progressWorkoutBar.style.width = `${Math.min(100, workoutPercentage)}%`;
      if (progressWorkoutPct) progressWorkoutPct.textContent = `${workoutPercentage}%`;

      // --- Diet Plan name ---
      const dietType = localStorage.getItem('fitlife_diet_type') || 'normal';
      const dietTitle = document.getElementById('dash-diet-title');
      const planDietName = document.getElementById('plan-diet-name');
      const activePlanText = dietType === 'normal' ? 'Normal Diet' : 'Home Ingredients';
      if (dietTitle) dietTitle.textContent = activePlanText;
      if (planDietName) planDietName.textContent = activePlanText;
      
      // Diet progress bar at top row
      const dietBar = document.getElementById('dash-diet-bar');
      const dietPctDisplay = document.getElementById('dash-diet-pct');
      const today = new Date().getDay();
      const completedKey = `fitlife_completed_meals`;
      const completedMeals = JSON.parse(localStorage.getItem(completedKey) || '{}');
      let totalMeals = 4;
      let completedMealsCount = 0;
      const mealsList = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];
      mealsList.forEach(m => {
        if (completedMeals[`${dietType}_${today}_${m}`]) completedMealsCount++;
      });
      const dietProgressPct = Math.round((completedMealsCount / totalMeals) * 100);
      if (dietBar) dietBar.style.width = `${dietProgressPct}%`;
      if (dietPctDisplay) dietPctDisplay.textContent = `${dietProgressPct}%`;

      // --- Water ---
      const waterGoal = parseFloat(localStorage.getItem('fitlife_water_goal') || '2.0');
      // Read liters from dedicated key; fallback: convert glasses count to liters
      const rawGlasses = parseInt(localStorage.getItem('fitlife_water') || '0');
      const waterConsumed = parseFloat(localStorage.getItem('fitlife_water_liters') || (rawGlasses * 0.25).toFixed(2));
      
      const dashWaterVal = document.getElementById('dash-water-val');
      const dashWaterBar = document.getElementById('dash-water-bar');
      const dashWaterPct = document.getElementById('dash-water-pct');
      if (dashWaterVal) dashWaterVal.textContent = waterConsumed.toFixed(1);
      const waterPercentage = Math.round((waterConsumed / waterGoal) * 100);
      if (dashWaterPct) dashWaterPct.textContent = `${waterPercentage}%`;
      if (dashWaterBar) dashWaterBar.style.width = `${Math.min(100, waterPercentage)}%`;
      
      const progressWaterVal = document.getElementById('progress-water-val');
      const progressWaterBar = document.getElementById('progress-water-bar');
      const progressWaterPct = document.getElementById('progress-water-pct');
      if (progressWaterVal) progressWaterVal.textContent = waterConsumed.toFixed(1);
      if (progressWaterBar) progressWaterBar.style.width = `${Math.min(100, waterPercentage)}%`;
      if (progressWaterPct) progressWaterPct.textContent = `${waterPercentage}%`;
      
      const planWaterLiters = document.getElementById('plan-water-liters');
      const planWaterGlasses = document.getElementById('plan-water-glasses');
      if (planWaterLiters) planWaterLiters.textContent = waterGoal.toFixed(1);
      if (planWaterGlasses) planWaterGlasses.textContent = Math.round(waterGoal / 0.25);

      // --- Challenge ---
      const challengeKey = `fitlife_challenge_completed`;
      const challengeCompleted = localStorage.getItem(challengeKey) === 'true';
      const challengeBar = document.getElementById('dash-challenge-bar');
      const challengePct = document.getElementById('dash-challenge-pct');
      const planChallengeStatus = document.getElementById('plan-challenge-status');
      if (challengeBar) challengeBar.style.width = challengeCompleted ? '100%' : '50%';
      if (challengePct) challengePct.textContent = challengeCompleted ? '100%' : '50%';
      if (planChallengeStatus) planChallengeStatus.textContent = challengeCompleted ? '30 / 30' : '15 / 30';

      // --- Streak Day Bubbles ---
      const streakWeekDays = document.getElementById('dash-streak-bubbles');
      if (streakWeekDays) {
        streakWeekDays.innerHTML = '';
        const daysShort = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
        let streakData = {current: 0, longest: 0, history: [false,false,false,false,false,false,false]};
        try {
           const parsed = JSON.parse(localStorage.getItem('fitlife_streak'));
           if (parsed && typeof parsed.current !== 'undefined') {
               streakData = parsed;
               if (!streakData.history) streakData.history = [false,false,false,false,false,false,false];
           }
        } catch(e) {}
        const todayIndex = new Date().getDay();
        
        const currentStreak = streakData.current || 0;
        
        const dashStreakTitle = document.getElementById('dash-streak-title');
        const dashStreakVal = document.getElementById('dash-streak-val');
        if (dashStreakTitle) dashStreakTitle.textContent = `STREAKS`;
        if (dashStreakVal) dashStreakVal.innerHTML = `${currentStreak} <span style="font-size: 1rem; font-weight: 600; color: var(--subtext);">Days</span>`;
        
        daysShort.forEach((day, index) => {
          const isCompleted = streakData.history[index];
          const circleBg = isCompleted ? 'var(--primary)' : 'var(--border)';
          const circleColor = isCompleted ? 'white' : 'var(--subtext)';
          const iconHtml = isCompleted ? '<i data-lucide="check" style="width: 12px; height: 12px; color: white;"></i>' : '';
          const circleStyle = isCompleted ? `background:${circleBg}; color:${circleColor};` : `background:transparent; border: 1.5px solid var(--border); color:var(--subtext);`;
          
          const isToday = index === todayIndex;
          const fontStyle = isToday ? 'font-weight: 800; color: var(--ink);' : 'font-weight: 600; color: var(--subtext);';
          
          streakWeekDays.innerHTML += `
            <div style="text-align: center; display: flex; flex-direction: column; align-items: center; gap: 0.25rem;">
              <div style="font-size: 0.75rem; ${fontStyle}">${day}</div>
              <div style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; ${circleStyle}">
                ${iconHtml}
              </div>
            </div>
          `;
        });
        if (window.lucide) window.lucide.createIcons();
      }
    };
    
    // Call on startup
    setTimeout(updateDashboardStats, 100);
    window.updateDashboardStats = updateDashboardStats;

  // --- DIET PLAN COMPLETION STATE ---
  window.toggleMealComplete = (dietType, day, mealType, checkboxEl) => {
    const key = `fitlife_completed_meals`;
    const completed = JSON.parse(localStorage.getItem(key) || '{}');
    const mealKey = `${dietType}_${day}_${mealType}`;
    
    if (checkboxEl.checked) {
      completed[mealKey] = true;
    } else {
      delete completed[mealKey];
    }
    
    localStorage.setItem(key, JSON.stringify(completed));
    
    const card = checkboxEl.closest('.meal-card');
    if (card) {
      card.style.opacity = checkboxEl.checked ? '0.65' : '1';
    }
    
    // Dynamically update dashboard
    updateDashboardStats();
  };

    const applyDietPreference = (plan, dietPref) => {
      if (!dietPref || dietPref === 'No Preference' || dietPref === 'Non-Vegetarian') return plan;
      
      const newPlan = JSON.parse(JSON.stringify(plan));
      
      const substitutions = {
        'Vegetarian': [
          { match: /chicken|turkey|beef|steak|salmon|tuna|shrimp|mutton/gi, replace: 'Paneer' },
          { match: /meatball/gi, replace: 'Veggie Ball' },
          { match: /egg/gi, replace: 'Tofu' },
          { match: /meat/gi, replace: 'Plant Protein' }
        ],
        'Vegan': [
          { match: /chicken|turkey|beef|steak|salmon|tuna|shrimp|mutton|paneer/gi, replace: 'Tofu' },
          { match: /meatball/gi, replace: 'Vegan Ball' },
          { match: /egg|eggs/gi, replace: 'Scrambled Tofu' },
          { match: /cheese|yogurt|curd/gi, replace: 'Vegan Alternative' },
          { match: /milk/gi, replace: 'Almond Milk' },
          { match: /butter|ghee/gi, replace: 'Olive Oil' },
          { match: /whey/gi, replace: 'Plant Protein' }
        ]
      };
      
      const subs = substitutions[dietPref];
      if (!subs) return newPlan;
      
      for (let key in newPlan) {
        if (newPlan[key].title) {
          subs.forEach(sub => {
            newPlan[key].title = newPlan[key].title.replace(sub.match, sub.replace);
            newPlan[key].proc = newPlan[key].proc.replace(sub.match, sub.replace.toLowerCase());
          });
        }
      }
      return newPlan;
    };

    const renderDietPlan = () => {
      let activePlan;
      if(currentDay === 1 || currentDay === 4) activePlan = currentDietType === 'normal' ? d1 : h1;
      else if(currentDay === 2 || currentDay === 5) activePlan = currentDietType === 'normal' ? d2 : h2;
      else if(currentDay === 3 || currentDay === 6) activePlan = currentDietType === 'normal' ? d3 : h3;
      
      if(currentDay === 0) {
        activePlan = currentDietType === 'normal' ? sunNormal : sunHome;
      }
      
      // Apply dynamic diet substitutions
      activePlan = applyDietPreference(activePlan, profile.diet);
      
      if(currentDay === 0) {
        
        const renderNode = (mealType, mealData) => {
          const completedKey = `${currentDietType}_${currentDay}_${mealType}`;
          const completed = JSON.parse(localStorage.getItem('fitlife_completed_meals') || '{}');
          const isCompleted = !!completed[completedKey];
          return `
            <div class="meal-card" style="background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem; box-shadow: 0 2px 4px rgba(0,0,0,0.02); transition: all 0.2s; opacity: ${isCompleted ? '0.65' : '1'};" onmouseover="this.style.boxShadow='0 8px 24px rgba(0,0,0,0.06)'; this.style.transform='translateY(-2px)';" onmouseout="this.style.boxShadow='0 2px 4px rgba(0,0,0,0.02)'; this.style.transform='translateY(0)';">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--surface); padding-bottom: 0.75rem;">
                 <div style="display: flex; align-items: center; gap: 0.75rem;">
                    <div style="width: 40px; height: 40px; border-radius: 50%; background: ${mealData.bg}; display: flex; align-items: center; justify-content: center;">
                       <i data-lucide="${mealData.icon}" style="width: 20px; height: 20px; color: ${mealData.fg};"></i>
                    </div>
                    <div>
                       <h3 style="margin: 0; color: var(--ink); font-size: 1.1rem; font-weight: 700;">${mealType}</h3>
                       <div style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">${mealData.time}</div>
                    </div>
                 </div>
                 <div style="display: flex; gap: 0.5rem; font-size: 0.75rem; font-weight: 600; align-items: center;">
                    <div style="color: #ea580c; background: var(--surface);7ed; padding: 0.25rem 0.5rem; border-radius: 6px; display: flex; align-items: center; gap: 0.25rem;"><i data-lucide="flame" style="width:12px; height:12px;"></i> ${mealData.cals} kcal</div>
                    <div style="color: #16a34a; background: #f0fdf4; padding: 0.25rem 0.5rem; border-radius: 6px; display: flex; align-items: center; gap: 0.25rem;"><i data-lucide="dumbbell" style="width:12px; height:12px;"></i> ${mealData.pro}g</div>
                    <input type="checkbox" ${isCompleted ? 'checked' : ''} onchange="window.toggleMealComplete('${currentDietType}', ${currentDay}, '${mealType}', this)" style="width: 18px; height: 18px; cursor: pointer; accent-color: var(--primary); margin-left: 0.5rem;" title="Mark Eaten" />
                 </div>
              </div>
              
              <div style="display: flex; gap: 1rem; align-items: flex-start;">
                <img src="${mealData.img}?v=2" style="width: 80px; height: 80px; border-radius: 12px; object-fit: cover; box-shadow: 0 4px 6px rgba(0,0,0,0.05);" alt="${mealData.title}" />
                <div>
                  <h4 style="margin: 0 0 0.35rem 0; color: var(--ink); font-size: 1rem; font-weight: 700;">${mealData.title}</h4>
                  <p class="text-muted" style="margin: 0; font-size: 0.85rem; line-height: 1.4;">${mealData.proc}</p>
                </div>
              </div>
            </div>
          `;
        };

        dietContent.innerHTML = `
          <div style="background: linear-gradient(135deg, #f0fdf4 0%, #dcfce3 100%); border-radius: 16px; padding: 1.5rem 2rem; display: flex; align-items: center; gap: 1.5rem; margin-bottom: 2rem; box-shadow: 0 4px 6px rgba(0,0,0,0.02); border: 1px solid rgba(22, 163, 74, 0.1);">
            <div style="width: 48px; height: 48px; border-radius: 50%; background: var(--surface);5eb; border: 2px solid white; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; box-shadow: 0 2px 4px rgba(0,0,0,0.05); flex-shrink: 0;">☀️</div>
            <div>
              <h2 style="margin: 0 0 0.25rem 0; color: var(--ink); font-weight: 800; font-size: 1.5rem;">Sunday Special</h2>
              <div style="color: #16a34a; font-weight: 700; font-size: 0.9rem;">Enjoy your recovery day! Healthy Treat Day</div>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem;">
            ${renderNode('Breakfast', activePlan.b)}
            ${renderNode('Lunch', activePlan.l)}
            ${renderNode('Dinner', activePlan.d)}
          </div>
        `;
      } else {
        // Render 2x2 Grid Layout
        const renderNode = (mealType, mealData) => {
          const completedKey = `${currentDietType}_${currentDay}_${mealType}`;
          const completed = JSON.parse(localStorage.getItem('fitlife_completed_meals') || '{}');
          const isCompleted = !!completed[completedKey];
          return `
            <div class="meal-card" style="background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem; box-shadow: 0 2px 4px rgba(0,0,0,0.02); transition: all 0.2s; opacity: ${isCompleted ? '0.65' : '1'};" onmouseover="this.style.boxShadow='0 8px 24px rgba(0,0,0,0.06)'; this.style.transform='translateY(-2px)';" onmouseout="this.style.boxShadow='0 2px 4px rgba(0,0,0,0.02)'; this.style.transform='translateY(0)';">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--surface); padding-bottom: 0.75rem;">
                 <div style="display: flex; align-items: center; gap: 0.75rem;">
                    <div style="width: 40px; height: 40px; border-radius: 50%; background: ${mealData.bg}; display: flex; align-items: center; justify-content: center;">
                       <i data-lucide="${mealData.icon}" style="width: 20px; height: 20px; color: ${mealData.fg};"></i>
                    </div>
                    <div>
                       <h3 style="margin: 0; color: var(--ink); font-size: 1.1rem; font-weight: 700;">${mealType}</h3>
                       <div style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">${mealData.time}</div>
                    </div>
                 </div>
                 <div style="display: flex; gap: 0.5rem; font-size: 0.75rem; font-weight: 600; align-items: center;">
                    <div style="color: #ea580c; background: var(--surface);7ed; padding: 0.25rem 0.5rem; border-radius: 6px; display: flex; align-items: center; gap: 0.25rem;"><i data-lucide="flame" style="width:12px; height:12px;"></i> ${mealData.cals} kcal</div>
                    <div style="color: #16a34a; background: #f0fdf4; padding: 0.25rem 0.5rem; border-radius: 6px; display: flex; align-items: center; gap: 0.25rem;"><i data-lucide="dumbbell" style="width:12px; height:12px;"></i> ${mealData.pro}g</div>
                    <input type="checkbox" ${isCompleted ? 'checked' : ''} onchange="window.toggleMealComplete('${currentDietType}', ${currentDay}, '${mealType}', this)" style="width: 18px; height: 18px; cursor: pointer; accent-color: var(--primary); margin-left: 0.5rem;" title="Mark Eaten" />
                 </div>
              </div>
              
              <div style="display: flex; gap: 1rem; align-items: flex-start;">
                <img src="${mealData.img}?v=2" style="width: 80px; height: 80px; border-radius: 12px; object-fit: cover; box-shadow: 0 4px 6px rgba(0,0,0,0.05);" alt="${mealData.title}" />
                <div>
                  <h4 style="margin: 0 0 0.35rem 0; color: var(--ink); font-size: 1rem; font-weight: 700;">${mealData.title}</h4>
                  <p class="text-muted" style="margin: 0; font-size: 0.85rem; line-height: 1.4;">${mealData.proc}</p>
                </div>
              </div>
            </div>
          `;
        };
        
        dietContent.innerHTML = `
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 1.5rem;">
            ${renderNode('Breakfast', activePlan.b)}
            ${renderNode('Lunch', activePlan.l)}
            ${renderNode('Snacks', activePlan.s)}
            ${renderNode('Dinner', activePlan.d)}
          </div>
        `;
      }
      
      if(window.lucide) {
         setTimeout(() => window.lucide.createIcons(), 50);
      }
    };

    renderDietPlan();
  }
  
  // --- GLOBAL DAILY TIP ---
  const tips = [
    { text: "Drink a glass of water before every meal to improve digestion and control portions.", icon: "🥤" },
    { text: "Take a 5-minute walking break for every hour you sit at your desk.", icon: "🚶" },
    { text: "Prioritize protein at breakfast to keep you full and energized until lunch.", icon: "🥚" },
    { text: "Stretching before bed can improve your sleep quality and reduce muscle tension.", icon: "🧘" },
    { text: "Swap sugary drinks for sparkling water with a squeeze of lemon or lime.", icon: "🍋" },
    { text: "Consistency is key! Even a 15-minute workout is better than no workout.", icon: "=%" },
    { text: "Get 7-9 hours of sleep. Recovery is when your muscles actually grow!", icon: "🛌" }
  ];
  
  const todayTip = tips[new Date().getDay()]; // Rotate based on day of week
  
  const tipTextEl = document.getElementById('dynamic-tip-text');
  const tipIconEl = document.getElementById('dynamic-tip-icon');
  if (tipTextEl && tipIconEl) {
    tipTextEl.textContent = todayTip.text;
    tipIconEl.textContent = todayTip.icon;
  }

  // Re-run lucide icons for dynamic content
  setTimeout(() => { if (window.lucide) window.lucide.createIcons(); }, 100);

  // --- DAILY CHALLENGE DYNAMIC LOGIC ---
  const challenges = [
    { icon: '🏃', title: 'Sunday Sprint', desc: 'Go for a 15-minute brisk walk or run today.' },
    { icon: '🧘', title: 'Mindful Monday', desc: 'Complete 10 minutes of deep stretching or yoga.' },
    { icon: '💧', title: 'Hydration Tuesday', desc: 'Drink an extra 2 glasses of water above your goal.' },
    { icon: '💪', title: 'Warrior Wednesday', desc: 'Do 3 sets of 15 push-ups (or knee push-ups).' },
    { icon: '🥗', title: 'Healthy Thursday', desc: 'Eat a completely plant-based meal for lunch or dinner.' },
    { icon: '💪', title: 'Flex Friday', desc: 'Hold a plank for 60 seconds.' },
    { icon: '🚶', title: 'Step It Up Saturday', desc: 'Reach 10,000 steps today.' }
  ];

  const today = new Date();
  const dayIndex = today.getDay(); // 0 (Sun) to 6 (Sat)
  const currentChallenge = challenges[dayIndex];

  const cIcon = document.getElementById('challenge-icon');
  const cTitle = document.getElementById('challenge-title');
  const cDesc = document.getElementById('challenge-desc');

  if (cIcon) cIcon.textContent = currentChallenge.icon;
  if (cTitle) cTitle.textContent = currentChallenge.title;
  if (cDesc) cDesc.textContent = currentChallenge.desc;

  const dashChallengeTitle = document.getElementById('dash-challenge-title');
  if (dashChallengeTitle) dashChallengeTitle.textContent = currentChallenge.title;

  // User-settable Challenge Timer
  const timerEl = document.getElementById('challenge-timer');
  const timerInput = document.getElementById('timer-input');
  const btnStartTimer = document.getElementById('btn-start-timer');
  const btnPauseTimer = document.getElementById('btn-pause-timer');
  let challengeInterval;
  let totalSeconds = 0;
  let isPaused = false;

  if (btnStartTimer && btnPauseTimer && timerEl && timerInput) {
    const updateTimerDisplay = () => {
      const m = Math.floor(totalSeconds / 60);
      const s = totalSeconds % 60;
      timerEl.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    btnStartTimer.addEventListener('click', () => {
      clearInterval(challengeInterval);
      isPaused = false;
      totalSeconds = parseInt(timerInput.value) * 60;
      if (isNaN(totalSeconds) || totalSeconds <= 0) totalSeconds = 5 * 60;

      updateTimerDisplay();
      btnStartTimer.textContent = 'Restart';
      btnPauseTimer.style.display = 'inline-block';
      btnPauseTimer.textContent = 'Pause';

      challengeInterval = setInterval(() => {
        if (!isPaused) {
          totalSeconds--;
          if (totalSeconds < 0) {
            clearInterval(challengeInterval);
            timerEl.textContent = "00:00 (Done!)";
            btnStartTimer.textContent = 'Start';
            btnPauseTimer.style.display = 'none';
            return;
          }
          updateTimerDisplay();
        }
      }, 1000);
    });

    btnPauseTimer.addEventListener('click', () => {
      isPaused = !isPaused;
      btnPauseTimer.textContent = isPaused ? 'Resume' : 'Pause';
    });
  }

  const btnChal = document.getElementById('btn-complete-challenge');
  const todayChalStr = today.toDateString();

  // Restore challenge state
  if(btnChal && localStorage.getItem('fitlife_challenge') === todayChalStr) {
      btnChal.textContent = '🎉 Completed!';
      btnChal.classList.remove('btn-primary');
      btnChal.classList.add('btn-success');
      const badge = document.getElementById('badge-challenge');
      if(badge) badge.style.filter = 'grayscale(0)';
  }

  if(btnChal) {
    btnChal.addEventListener('click', () => {
      localStorage.setItem('fitlife_challenge', todayChalStr);
      btnChal.textContent = '🎉 Completed!';
      btnChal.classList.remove('btn-primary');
      btnChal.classList.add('btn-success');
      const badge = document.getElementById('badge-challenge');
      if(badge) badge.style.filter = 'grayscale(0)';
    });
  }

  // --- PROFILE SETTINGS LOGIC ---
  const profileNameInput = document.getElementById('profile-name');
  const profileNicknameInput = document.getElementById('profile-nickname');
  const profileEmailInput = document.getElementById('profile-email');
  const btnSaveProfile = document.getElementById('btn-save-profile');

  if (profileNameInput && btnSaveProfile) {
    const user = JSON.parse(localStorage.getItem('fitlife_user') || '{}');
    if (user.name) profileNameInput.value = user.name;
    if (user.nickname) profileNicknameInput.value = user.nickname;
    if (user.email) profileEmailInput.value = user.email;

    btnSaveProfile.addEventListener('click', () => {
      user.name = profileNameInput.value || 'nani';
      user.nickname = profileNicknameInput.value || '';
      user.email = profileEmailInput.value || '';
      localStorage.setItem('fitlife_user', JSON.stringify(user));

      // Update sidebar and greeting
      const userNameDisplay = document.getElementById('user-name-display');
      const userAvatar = document.getElementById('user-avatar');
      const greetingName = document.getElementById('greeting-name');
      const workoutGreetingName = document.getElementById('workout-greeting-name');
      const displayName = user.nickname || user.name || 'User';
      if (userNameDisplay) userNameDisplay.textContent = displayName;
      if (userAvatar) userAvatar.textContent = displayName.charAt(0).toUpperCase();
      if (greetingName) greetingName.textContent = user.nickname ? user.nickname : displayName.split(' ')[0];
      if (workoutGreetingName) workoutGreetingName.textContent = user.nickname ? user.nickname : displayName.split(' ')[0];
      
      // Visual feedback
      const originalText = btnSaveProfile.innerHTML;
      btnSaveProfile.innerHTML = '<i data-lucide="check" style="width:16px; height:16px;"></i> Saved!';
      btnSaveProfile.style.background = 'var(--success)';
      btnSaveProfile.style.borderColor = 'var(--success)';
      if (window.lucide) window.lucide.createIcons();
      
      setTimeout(() => {
        btnSaveProfile.innerHTML = originalText;
        btnSaveProfile.style.background = '';
        btnSaveProfile.style.borderColor = '';
        if (window.lucide) window.lucide.createIcons();
      }, 2000);
    });
  }

  // --- STREAK DYNAMIC LOGIC ---
  const btnCheckIn = document.getElementById('btn-check-in');
  const btnBreakStreak = document.getElementById('btn-break-streak');
  const currentStreakVal = document.getElementById('current-streak-val');
  const longestStreakVal = document.getElementById('longest-streak-val');
  const streakWeekDays = document.getElementById('streak-week-days');

  let streakData = JSON.parse(localStorage.getItem('fitlife_streak') || '{"current":0,"longest":0,"history":[false,false,false,false,false,false,false]}');
  const todayIndex = new Date().getDay();

  const updateStreakUI = () => {
    if (currentStreakVal) currentStreakVal.textContent = streakData.current;
    if (longestStreakVal) longestStreakVal.textContent = streakData.longest + " Days";
    
    if (streakWeekDays) {
      const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
      streakWeekDays.innerHTML = '';
      days.forEach((day, index) => {
        const isCompleted = streakData.history[index];
        const bg = isCompleted ? 'var(--success)' : 'var(--border)';
        const color = isCompleted ? 'white' : 'var(--text-muted)';
        streakWeekDays.innerHTML += `<div style="width: 24px; height: 24px; border-radius: 50%; background: ${bg}; color: ${color}; font-size: 0.6rem; display:flex; align-items:center; justify-content:center; font-weight: bold; transition: all 0.3s;">${day}</div>`;
      });
    }

    // Update buttons state
    if (streakData.history[todayIndex]) {
      if (btnCheckIn) {
        btnCheckIn.innerHTML = '<i data-lucide="check" style="width:16px;height:16px;vertical-align:middle;margin-right:4px;"></i> Checked In';
        btnCheckIn.style.background = 'var(--success)';
        btnCheckIn.style.pointerEvents = 'none';
      }
      if (btnBreakStreak) {
        btnBreakStreak.disabled = true;
        btnBreakStreak.style.opacity = '0.5';
        btnBreakStreak.style.cursor = 'not-allowed';
        btnBreakStreak.style.pointerEvents = 'none';
      }
    }
  };

  if (btnCheckIn) {
    btnCheckIn.addEventListener('click', () => {
      if (!streakData.history[todayIndex]) {
        streakData.current += 1;
        if (streakData.current > streakData.longest) streakData.longest = streakData.current;
        
        // Mark today as checked in
        streakData.history[todayIndex] = true;
        
        localStorage.setItem('fitlife_streak', JSON.stringify(streakData));
        updateStreakUI();
        if (window.updateDashboardStats) window.updateDashboardStats();
        if (window.lucide) window.lucide.createIcons();
      }
      
      // Tell backend about the check in
      fetch(`http://${window.location.hostname}:3001/check-in`, { method: 'POST' }).catch(console.error);
    });
  }

  if (btnBreakStreak) {
    btnBreakStreak.addEventListener('click', () => {
      if (streakData.history[todayIndex]) return; // Don't allow breaking if already checked in

      streakData.current = 0;
      // Reset history for simplicity
      streakData.history = [false,false,false,false,false,false,false];
      
      localStorage.setItem('fitlife_streak', JSON.stringify(streakData));
      updateStreakUI();
      
      const orig = btnBreakStreak.innerHTML;
      btnBreakStreak.innerHTML = 'Streak Broken';
      btnBreakStreak.style.color = 'var(--danger)';
      setTimeout(() => { btnBreakStreak.innerHTML = orig; btnBreakStreak.style.color = ''; }, 2000);

      // Email Streak Missing Notification
      const u = JSON.parse(localStorage.getItem('fitlife_user') || '{}');
      let emailAddress = u.email;
      if (emailAddress) {
        const message = `Hi ${u.name || 'there'}! Oh no, you missed a day and your streak is broken! Let's get back on track! 💪`;
        fetch(`http://${window.location.hostname}:3001/send-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailAddress, message: message })
        }).catch(console.error);
      } else {
        if(typeof showToast === 'function') {
           showToast("Please set your email address in your profile to receive alerts.");
        } else {
           alert("Please set your email address in your profile to receive alerts.");
        }
      }
    });
  }

  // Initial load
  updateStreakUI();
});
