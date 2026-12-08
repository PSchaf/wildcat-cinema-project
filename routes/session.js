document.addEventListener('DOMContentLoaded', () => {
    // Check if the user is logged in
    const username = window.localStorage.getItem('username');
    const accountLinks = document.getElementById('accountLinks');

    if (username && accountLinks) {
        // Replace the login/signup links with a greeting and logout button
        accountLinks.innerHTML = `
            <a href="/userBookingPage.html" id="userGreeting" style="color: white; font-size: 17px; font-weight: bold; margin-right: 15px; text-decoration: none;"></a>
            <a href="#" id="logoutLink" style="color: #cc0033;">Log Out</a>
        `;

        // textContent (not innerHTML) so a username can never be run as HTML
        const greeting = document.getElementById('userGreeting');
        greeting.textContent = 'Hello, ' + username + '!';
        greeting.title = 'View my bookings';

        // Add logout functionality
        document.getElementById('logoutLink').addEventListener('click', (e) => {
            e.preventDefault();
            window.localStorage.removeItem('username'); // Clear the session
            window.location.href = '/login.html';       // Send back to login
        });
    }
});