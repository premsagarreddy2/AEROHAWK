document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const messageDiv = document.getElementById("message");
    
    // Show loading state
    const submitBtn = document.querySelector("button[type='submit']");
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> Signing in...';

    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (data.status === "success") {
            // Show welcome message before redirect
            messageDiv.innerHTML = `
                <div class="alert success">
                    Welcome back, ${data.user_name}! Redirecting...
                </div>
            `;
            
            // Redirect after 2 seconds
            setTimeout(() => {
                window.location.href = data.redirect;
            }, 2000);
        } else {
            messageDiv.innerHTML = `
                <div class="alert error">
                    ${data.message}
                </div>
            `;
        }
    } catch (error) {
        messageDiv.innerHTML = `
            <div class="alert error">
                Network error. Please try again.
            </div>
        `;
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Sign In";
    }
});