document.addEventListener('DOMContentLoaded', function() {
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const API_BASE = window.location.origin + '/api/auth';
  
  if (signupForm) {
    signupForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value.trim();
      
      if (!email || !password) {
        alert('Email and password are required');
        return;
      }
      
      try {
        const r = await fetch(API_BASE + '/signup', { 
          method: 'POST', 
          headers: { 'Content-Type': 'application/json' }, 
          body: JSON.stringify({ email, password }) 
        });
        
        const data = await r.json();
        
        if (r.ok) { 
          alert('Signup successful! Redirecting to login...');
          window.location.href = 'login.html'; 
        } else {
          alert('Signup failed: ' + (data.error || 'Unknown error'));
        }
      } catch (err) {
        alert('Network error: ' + err.message);
      }
    });
  }
  
  if (loginForm) {
    loginForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value.trim();
      
      if (!email || !password) {
        alert('Email and password are required');
        return;
      }
      
      try {
        const r = await fetch(API_BASE + '/login', { 
          method: 'POST', 
          headers: { 'Content-Type': 'application/json' }, 
          body: JSON.stringify({ email, password }) 
        });
        
        const data = await r.json();
        
        if (r.ok) { 
          localStorage.setItem('auth_token', 'authenticated');
          window.location.href = 'dashboard.html'; 
        } else {
          alert('Login failed: ' + (data.error || 'Invalid credentials'));
        }
      } catch (err) {
        alert('Network error: ' + err.message);
      }
    });
  }
});
