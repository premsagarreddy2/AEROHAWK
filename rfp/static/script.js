// ========================
// Theme Handling
// ========================
function toggleTheme() {
    const body = document.body;
    const button = document.querySelector('.theme-toggle');
    const logo = document.querySelector('.logo img');
    const footerImg = document.querySelector('.f_img');
    const footer = document.querySelector('.footer');

    const isLight = body.classList.toggle('light-mode');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');

    if (button) button.textContent = isLight ? '🌙' : '☀️';
    if (logo) logo.src = isLight ? "/static/images/light.png" : "/static/images/dark.png";
    if (footerImg) footerImg.src = isLight ? "/static/images/footer_light.png" : "/static/images/footer_dark.png";
    if (footer) footer.classList.toggle('light-mode', isLight);
}

function applyTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const body = document.body;
    const button = document.querySelector('.theme-toggle');
    const logo = document.querySelector('.logo img');
    const footerImg = document.querySelector('.f_img');
    const footer = document.querySelector('.footer');

    const isLight = savedTheme === 'light';
    body.classList.toggle('light-mode', isLight);
    if (footer) footer.classList.toggle('light-mode', isLight);

    if (button) button.textContent = isLight ? '🌙' : '☀️';
    if (logo) logo.src = isLight ? "/static/images/light.png" : "/static/images/dark.png";
    if (footerImg) footerImg.src = isLight ? "/static/images/footer_light.png" : "/static/images/footer_dark.png";
}

// ========================
// Profile Dropdown
// ========================
function toggleDropdown() {
    document.getElementById("profileDropdown").classList.toggle("show");
}

window.onclick = function (event) {
    if (!event.target.matches('.profile-avatar')) {
        const dropdowns = document.getElementsByClassName("dropdown-content");
        for (let i = 0; i < dropdowns.length; i++) {
            const openDropdown = dropdowns[i];
            if (openDropdown.classList.contains('show')) {
                openDropdown.classList.remove('show');
            }
        }
    }
};

// ========================
// Logout + Profile Handling
// ========================
document.getElementById('logoutLink')?.addEventListener('click', function (e) {
    e.preventDefault();
    fetch('/logout', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        }
    })
        .then(response => {
            if (response.ok) {
                window.location.href = '/';
            }
        })
        .catch(error => {
            console.error('Logout error:', error);
        });
});

document.getElementById('profileLink')?.addEventListener('click', function (e) {
    e.preventDefault();
    window.location.href = '/profile';
});

// ========================
// Image Preview + Classification
// ========================
function previewImage(event) {
    const file = event.target.files[0];
    const previewContainer = document.getElementById("imagePreview");

    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            previewContainer.innerHTML = "";
            const img = document.createElement("img");
            img.src = e.target.result;
            img.style.maxWidth = "100%";
            img.style.height = "100%";
            img.style.objectFit = "cover";
            img.style.borderRadius = "10px";
            previewContainer.appendChild(img);
        };
        reader.readAsDataURL(file);
    }
}

function classifyImage() {
    const resultElement = document.getElementById("result");
    const fileInput = document.getElementById("imageUpload");
    const uploadButton = document.querySelector(".upload");

    if (fileInput.files.length === 0) {
        resultElement.innerHTML = "⚠️ Please upload an image first.";
        return;
    }

    resultElement.innerHTML = "🔄 Processing...";
    uploadButton.disabled = true;
    uploadButton.textContent = "Processing...";

    const formData = new FormData();
    formData.append("file", fileInput.files[0]);

    fetch("/predict", {
        method: "POST",
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.prediction) {
            resultElement.innerHTML = `<span style="color: limegreen;">✅ Classified as: ${data.prediction}</span>`;
        } else {
            resultElement.innerHTML = `<span style="color: red;">❌ ${data.error}</span>`;
        }
        uploadButton.disabled = false;
        uploadButton.textContent = "Classify";
    })
    .catch(error => {
        resultElement.innerHTML = `<span style="color: red;">❌ Error: ${error.message}</span>`;
        uploadButton.disabled = false;
        uploadButton.textContent = "Classify";
    });
}


// ========================
// On Page Load
// ========================
document.addEventListener("DOMContentLoaded", () => {
    applyTheme();
    document.getElementById("imageUpload")?.addEventListener("change", previewImage);
});
