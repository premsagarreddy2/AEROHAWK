function toggleTheme() {
    const body = document.body;
    const button = document.querySelector('.theme-toggle');
    const footer = document.querySelector('.footer');

    // Toggle theme
    body.classList.toggle('light-mode');
    footer.classList.toggle('light-mode');

    // Apply and store theme settings
    if (body.classList.contains('light-mode')) {
        button.textContent = '🌙';
        localStorage.setItem('theme', 'light');
    } else {
        button.textContent = '☀️';
        localStorage.setItem('theme', 'dark');
    }
}

// Load saved theme on page load
window.onload = function () {
    const savedTheme = localStorage.getItem('theme');
    const body = document.body;
    const button = document.querySelector('.theme-toggle');
   
    if (savedTheme === 'light') {
        body.classList.add('light-mode');
        button.textContent = '🌙';
        
    } else {
        body.classList.remove('light-mode');
        button.textContent = '☀️';
        
    }
};
