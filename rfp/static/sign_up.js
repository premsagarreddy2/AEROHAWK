document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("signupForm");
    const messageDiv = document.getElementById("message");
    const submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        
        // Store original button text
        const originalBtnText = submitBtn.innerHTML;
        
        // Show loading state
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner"></span> Processing...';

        // Get form values
        const name = form.name.value.trim();
        const email = form.email.value.trim();
        const password = form.password.value.trim();

        // Clear previous messages
        messageDiv.innerHTML = '';
        messageDiv.className = '';

        // Client-side validation
        let isValid = true;
        const errors = [];

        if (!name) {
            errors.push("Name is required");
            isValid = false;
        }

        if (!email) {
            errors.push("Email is required");
            isValid = false;
        } else if (!/^[^ ]+@[^ ]+\.[a-z]{2,3}$/.test(email)) {
            errors.push("Please enter a valid email");
            isValid = false;
        }

        if (!password) {
            errors.push("Password is required");
            isValid = false;
        } else if (password.length < 6) {
            errors.push("Password must be at least 6 characters");
            isValid = false;
        }

        // Show validation errors
        if (!isValid) {
            messageDiv.classList.add('alert', 'alert-error');
            messageDiv.innerHTML = errors.map(error => 
                `<p>${error}</p>`
            ).join('');
            
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
            return;
        }

        // Submit to server
        try {
            const response = await fetch('/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (response.ok) {
                // Success case
                messageDiv.classList.add('alert', 'alert-success');
                messageDiv.innerHTML = `<p>${data.message}</p>`;
                
                // Redirect after delay
                setTimeout(() => {
                    window.location.href = '/signin_page';
                }, 2000);
            } else {
                // Server-side error
                messageDiv.classList.add('alert', 'alert-error');
                messageDiv.innerHTML = `<p>${data.message || 'Registration failed'}</p>`;
            }
        } catch (error) {
            messageDiv.classList.add('alert', 'alert-error');
            messageDiv.innerHTML = '<p>Network error occurred. Please try again.</p>';
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    });
});