// FitLife Main JavaScript

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Menu Toggle
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }

  // Theme Toggle (Light/Dark Mode)
  const themeToggle = document.getElementById('theme-toggle');
  const body = document.body;
  const currentTheme = localStorage.getItem('theme');

  if (currentTheme) {
    body.setAttribute('data-theme', currentTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      if (body.getAttribute('data-theme') === 'dark') {
        body.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
      } else {
        body.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
      }
    });
  }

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
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const emailInput = document.getElementById('email');
      const passwordInput = document.getElementById('password');
      const enteredEmail = emailInput ? emailInput.value : '';
      const enteredPassword = passwordInput ? passwordInput.value : '';

      let storedUser = JSON.parse(localStorage.getItem('fitlife_user'));
      
      // Keep existing user if present, otherwise set Demo
      if (!storedUser) {
        storedUser = {
          name: 'Bhavya',
          email: 'v.bhavyasri@gmail.com',
          password: '1234'
        };
        localStorage.setItem('fitlife_user', JSON.stringify(storedUser));
      }

      if (enteredEmail === storedUser.email && enteredPassword === storedUser.password) {
        localStorage.setItem('fitlife_auth', 'true');
        
        // Logging in implies existing account, so bypass setup
        localStorage.setItem('fitlife_onboarding_completed', 'true');
      
        // Provide fallback profile data just in case to prevent empty dashboard
        if (!localStorage.getItem('fitlife_profile')) {
          localStorage.setItem('fitlife_profile', JSON.stringify({
            age: 30,
            gender: 'male',
            weight: 75,
            height: 180,
            goal: 'maintain',
            diet: 'Balanced',
            workoutPref: ['Walking', 'Yoga'],
            dailyGoals: { calories: 2200, water: 8, workoutMins: 30 }
          }));
        }
        
        window.location.href = 'dashboard.html';
      } else {
        alert('Invalid email or password. Please try again.');
      }
    });
  }

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('fitlife_auth');
      window.location.href = 'login.html';
    });
  }

  // Auth Guard for Protected Pages
  const protectedPages = ['dashboard.html', 'profile.html', 'bmi-calculator.html'];
  const currentPage = window.location.pathname.split('/').pop();

  if (protectedPages.includes(currentPage)) {
    if (!localStorage.getItem('fitlife_auth')) {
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
