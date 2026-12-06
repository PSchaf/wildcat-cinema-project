function performLogin() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const body = { 'username': username, 'password': password };
    
    fetch('/account/login_action', {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' }
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            // Save session to localStorage
            window.localStorage.setItem('username', data.username);
            // Redirect to main site
            window.location.href = '/home.html'; 
        } else {
            alert('Incorrect username or password.');
        }
    })
    .catch(err => console.log(err));
}