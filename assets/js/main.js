// FitLife Main JavaScript

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Menu Toggle (Public Pages)
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      navLinks.classList.toggle('active');
    });
  }

  // Dashboard Sidebar Mobile Toggle is handled in dashboard-spa.js

  // Theme Toggle (Light/Dark Mode) via Event Delegation
  const body = document.body;
  const currentTheme = localStorage.getItem('theme');

  if (currentTheme) {
    body.setAttribute('data-theme', currentTheme);
  }

  document.addEventListener('click', (e) => {
    const themeBtn = e.target.closest('#theme-toggle, .theme-toggle');
    if (themeBtn) {
      const isDark = body.getAttribute('data-theme') === 'dark';
      
      if (isDark) {
        body.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        if (themeBtn.querySelector('svg, i')) {
          themeBtn.innerHTML = '<i data-lucide="moon" style="width: 16px; height: 16px;"></i>';
          if (window.lucide) window.lucide.createIcons();
        }
      } else {
        body.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        if (themeBtn.querySelector('svg, i')) {
          themeBtn.innerHTML = '<i data-lucide="sun" style="width: 16px; height: 16px;"></i>';
          if (window.lucide) window.lucide.createIcons();
        }
      }
    }
  });

  // Drag to scroll for carousels
  const sliders = document.querySelectorAll('.filter-tabs, .diet-days-carousel');
  sliders.forEach(slider => {
    let isDown = false;
    let startX;
    let scrollLeft;

    slider.style.cursor = 'grab';

    slider.addEventListener('mousedown', (e) => {
      isDown = true;
      slider.style.cursor = 'grabbing';
      startX = e.pageX - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
    });
    slider.addEventListener('mouseleave', () => {
      isDown = false;
      slider.style.cursor = 'grab';
    });
    slider.addEventListener('mouseup', () => {
      isDown = false;
      slider.style.cursor = 'grab';
    });
    slider.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - slider.offsetLeft;
      const walk = (x - startX) * 2;
      slider.scrollLeft = scrollLeft - walk;
    });
  });

  // Initialize AOS if available
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      once: true,
      offset: 100,
    });
  }

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const emailInput = document.getElementById('email');
      const passwordInput = document.getElementById('password');
      const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
      const password = passwordInput ? passwordInput.value : '';

      // Pure Frontend Mock Login
      const mockId = 'user-' + Date.now();
      localStorage.setItem('fitlife_session', mockId);
      localStorage.setItem('fitlife_user', JSON.stringify({
        name: email.split('@')[0], // Mock name
        email: email
      }));
      
      // If profile exists in local storage, go to dashboard, else onboarding
      const profile = localStorage.getItem('fitlife_profile');
      if (profile && Object.keys(JSON.parse(profile)).length > 0) {
        localStorage.setItem('fitlife_onboarding_completed', 'true');
        window.location.href = 'dashboard.html';
      } else {
        window.location.href = 'onboarding.html';
      }
    });
  }

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('fitlife_session');
      localStorage.removeItem('fitlife_user');
      localStorage.removeItem('fitlife_profile');
      window.location.href = 'login.html';
    });
  }

  // Auth Guard for Protected Pages
  const protectedPages = ['dashboard.html', 'profile.html', 'bmi-calculator.html'];
  const currentPage = window.location.pathname.split('/').pop();

  if (protectedPages.includes(currentPage)) {
    if (!localStorage.getItem('fitlife_session')) {
      window.location.href = 'login.html';
    } else if (currentPage === 'dashboard.html' && !localStorage.getItem('fitlife_onboarding_completed')) {
      window.location.href = 'onboarding.html';
    } else {
      // Update User Name and Avatar in Dashboard
      const userNameDisplay = document.getElementById('user-name-display');
      const userAvatar = document.getElementById('user-avatar');
      if (userNameDisplay) {
        const user = JSON.parse(localStorage.getItem('fitlife_user') || '{}');
        const displayName = user.nickname || user.name || 'User';
        userNameDisplay.textContent = displayName;
        if (userAvatar) {
          userAvatar.textContent = displayName.charAt(0).toUpperCase();
        }
      }
    }
  }

});

// Global Toast Notification System
window.showToast = function(message, type = 'error') {
  let toast = document.getElementById('custom-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'custom-toast';
    document.body.appendChild(toast);
  }
  toast.className = `toast-notification show ${type}`;
  toast.innerHTML = type === 'error' ? `⚠️ ${message}` : `✅ ${message}`;
  
  setTimeout(() => {
    toast.className = `toast-notification ${type}`;
  }, 3000);
};

// Mobile Navigation Toggle
document.addEventListener('DOMContentLoaded', () => {
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  
  if (mobileToggle && navLinks) {
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!mobileToggle.contains(e.target) && !navLinks.contains(e.target) && navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
      }
    });
  }
});
