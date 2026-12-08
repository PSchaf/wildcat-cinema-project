// Shows the bookings saved in localStorage by bookingPage.js

// Same key bookingPage.js uses, e.g. "bookings_peter"
function bookingsKey() {
    return "bookings_" + (window.localStorage.getItem("username") || "guest");
}

function formatShowtime(datetime) {
    return new Date(datetime).toLocaleString([], {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}

function showBookings() {
    const list = document.getElementById("bookings");
    const bookings = JSON.parse(window.localStorage.getItem(bookingsKey()) || "[]");

    list.innerHTML = "";

    if (bookings.length === 0) {
        const empty = document.createElement("p");
        empty.className = "noBookings";
        empty.textContent = "You have no bookings.";
        list.appendChild(empty);
        return;
    }

    // Soonest showtime first
    bookings.sort((a, b) => new Date(a.datetime) - new Date(b.datetime));

    for (const booking of bookings) {
        const card = document.createElement("article");
        card.className = "bookingCard";

        const title = document.createElement("h2");
        title.textContent = booking.title;

        const time = document.createElement("p");
        time.textContent = "Time: " + formatShowtime(booking.datetime);

        const seats = document.createElement("p");
        seats.textContent = "Seats: " + booking.seats.join(", ");

        card.appendChild(title);
        card.appendChild(time);
        card.appendChild(seats);
        list.appendChild(card);
    }
}

showBookings();
