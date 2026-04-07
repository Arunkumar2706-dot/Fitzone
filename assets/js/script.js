/**
 * FitZone Global UI Scripts (Full-Stack Edition)
 * Handles Dynamic Theme Toggling and API-Driven Authentication.
 */

document.addEventListener("DOMContentLoaded", () => {
  // --- Global Theme Engine ---
  const htmlElement = document.documentElement;
  const savedTheme = localStorage.getItem("fitzone-theme") || 
                     (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  
  htmlElement.setAttribute("data-theme", savedTheme);
  
  document.addEventListener('click', (e) => {
    const themeBtn = e.target.closest('#themeToggle');
    if (themeBtn) {
      const currentTheme = htmlElement.getAttribute("data-theme");
      const newTheme = currentTheme === "dark" ? "light" : "dark";
      htmlElement.setAttribute("data-theme", newTheme);
      localStorage.setItem("fitzone-theme", newTheme);
      window.dispatchEvent(new CustomEvent('themeChanged', { detail: newTheme }));
    }
  });

  // --- Dynamic Dashboard Transition (API Authentication) ---
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;
      const submitBtn = document.getElementById("submitBtn");
      const errorMsg = document.getElementById("errorMsg");
      const btnText = document.getElementById("btnText");
      
      if(errorMsg) errorMsg.classList.add("hidden");
      
      submitBtn.disabled = true;
      btnText.innerHTML = '<span class="loading-dots">Verifying Strategic Credentials</span>';

      try {
        const response = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });

        const result = await response.json();

        if (result.success) {
          btnText.innerHTML = 'Secure Entrance Authorized';
          submitBtn.style.background = 'var(--success)';
          localStorage.setItem('fz_token', result.token);
          
          setTimeout(() => {
            window.location.href = "dashboard.html";
          }, 800);
        } else {
          throw new Error(result.error);
        }
      } catch (err) {
        submitBtn.disabled = false;
        btnText.innerHTML = "Initialize Global Session";
        if (errorMsg) {
          errorMsg.classList.remove("hidden");
          errorMsg.innerText = `AUTHORIZATION FAILED: ${err.message.toUpperCase()}`;
        }
      }
    });
  }
});
