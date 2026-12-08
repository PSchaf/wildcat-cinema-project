// Login Form 
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const res = await fetch('/user/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();

            if (data.success) {
                window.localStorage.setItem('username', data.username);
                window.location.href = '/catalog.html'; 
            } else {
                alert(data.error);
            }
        } catch (err) {
            console.error("Login failed:", err);
        }
    });
}

// Registration Form 
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const res = await fetch('/user/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, usertype: 'customer' })
            });
            const data = await res.json();

            if (data.success) {
                alert("Account created! Please log in.");
                window.location.href = '/booking?movie=000000000000000000000001';
            } else {
                alert(data.error);
            }
        } catch (err) {
            console.error("Registration failed:", err);
        }
    });
}