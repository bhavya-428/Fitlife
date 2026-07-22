class AppNavbar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <nav class="navbar">
        <div class="container" style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
          <div class="nav-brand" style="display: flex; align-items: center;">
            <button class="mobile-menu-btn" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--text-main); margin-right: 0.5rem;"><i data-lucide="menu"></i></button>
            <a href="dashboard.html" style="color: inherit; display: flex; align-items: center; gap: 0.5rem;">
              <i data-lucide="activity" style="color: var(--primary);"></i> <span style="font-family: var(--font-heading); font-weight: 800;">FitLife</span>
            </a>
          </div>
          <div style="display: flex; align-items: center; gap: 1rem;">
            <button id="theme-toggle" class="btn btn-outline" style="padding: 0.25rem 0.75rem; font-size: 0.875rem;"><i data-lucide="moon" style="width: 16px; height: 16px;"></i></button>
            <button id="logout-btn" class="btn btn-outline" style="padding: 0.25rem 0.75rem; font-size: 0.875rem;"><i data-lucide="log-out" style="width: 16px; height: 16px;"></i></button>
          </div>
        </div>
      </nav>
    `;
    if (window.lucide) window.lucide.createIcons();
  }
}

class AppSidebar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <aside class="sidebar glass-panel">
        <div style="margin-bottom: 2rem; text-align: center;">
          <div style="width: 80px; height: 80px; border-radius: 50%; background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: bold; margin: 0 auto 1rem;" id="user-avatar">U</div>
          <h3 id="user-name-display">User</h3>
          <p class="text-muted" style="font-size: 0.875rem;" id="user-goal-display">Goal</p>
          <a href="onboarding.html" class="btn btn-outline" style="margin-top:1rem; padding:0.25rem 0.5rem; font-size:0.75rem;"><i data-lucide="edit-3" style="width: 14px; height: 14px;"></i> Edit Setup</a>
        </div>
        
        <nav class="sidebar-nav">
          <a href="dashboard.html" class="spa-link" data-target="tab-dashboard"><i data-lucide="layout-dashboard"></i> Dashboard</a>
          <a href="workout-plans.html"><i data-lucide="dumbbell"></i> Workout Plans</a>
          <a href="diet-plans.html" class="spa-link" data-target="tab-diet"><i data-lucide="utensils"></i> Diet Plans</a>
          <a href="recommendations.html"><i data-lucide="star"></i> Recommendations</a>
          <a href="water-tracker.html" class="spa-link" data-target="tab-water"><i data-lucide="droplets"></i> Water Tracker</a>
        </nav>
      </aside>
    `;
    if (window.lucide) window.lucide.createIcons();
    
    // Quick hydration for sidebar
    const user = JSON.parse(localStorage.getItem('fitlife_user') || '{}');
    const profile = JSON.parse(localStorage.getItem('fitlife_profile') || '{}');
    const displayName = user.nickname || user.name || 'User';
    
    const un = document.getElementById('user-name-display');
    if (un) un.textContent = displayName;
    
    const ua = document.getElementById('user-avatar');
    if (ua) ua.textContent = displayName.charAt(0).toUpperCase();
    
    const ug = document.getElementById('user-goal-display');
    if (ug && profile.goal) {
      let gText = profile.goal;
      if (gText === 'lose') gText = 'Lose Weight';
      if (gText === 'gain') gText = 'Build Muscle';
      if (gText === 'maintain') gText = 'Stay Healthy';
      ug.textContent = gText;
    }
  }
}

customElements.define('app-navbar', AppNavbar);
customElements.define('app-sidebar', AppSidebar);
