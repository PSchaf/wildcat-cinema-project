const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const SEATS_PER_ROW = 10;
const AISLE_AFTER = 5;

/*
Might be useful for later


// Returns a random list of seat IDs (like "C4") to mark as taken.
// maxFraction = the most seats that can be taken, e.g. 0.5 = up to half the theater.
function randomTakenSeats(maxFraction) {
    const allSeats = [];
    for (const row of ROWS) {
        for (let num = 1; num <= SEATS_PER_ROW; num++) {
            allSeats.push(row + num);
        }
    }

    const maxTaken = Math.floor(allSeats.length * maxFraction);
    const count = Math.floor(Math.random() * (maxTaken + 1));

    for (let i = allSeats.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allSeats[i], allSeats[j]] = [allSeats[j], allSeats[i]];
    }

    return allSeats.slice(0, count);
}
*/

const bookButton = document.getElementById("bookButton");

function toggleSeat(seat, seatId) {
    seat.classList.toggle("selected");

    if (seat.classList.contains("selected")) {
        selectedSeats.push(seatId);
    } else {
        selectedSeats.splice(selectedSeats.indexOf(seatId), 1);
    }

    selectedList.textContent = selectedSeats.length > 0 ? selectedSeats.join(", ") : "none";
    if (selectedSeats.length == 0) {
        bookButton.style.visibility = "hidden";
    } else {
        bookButton.style.visibility = "visible";
    }
}

let currentMovie = null;
let selectedShowtime = null;

async function loadMovie(movieId) {
    const res = await fetch("/booking/movie/" + movieId);
    currentMovie = await res.json();

    document.getElementById("title").textContent = currentMovie.title;
    document.getElementById("description").textContent = currentMovie.description;
    const poster = document.getElementById("poster");
    poster.src = currentMovie.image || "film.png"; // placeholder if no poster
    poster.onerror = () => { poster.src = "film.png"; }; // placeholder if the image file is missing

    const timeGrid = document.querySelector(".timeGrid");
    timeGrid.innerHTML = "";

    currentMovie.showtimes.forEach((showtime) => {
        const btn = document.createElement("div");
        btn.className = "time";
        btn.textContent = new Date(showtime.datetime)
            .toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

        btn.addEventListener("click", () => {
            document.querySelectorAll(".time").forEach((t) => t.classList.remove("active"));
            btn.classList.add("active");
            selectedShowtime = showtime;
            renderSeats(showtime.takenSeats);
        });

        timeGrid.appendChild(btn);
    });

    renderSeats([]);
}

const movieId = new URLSearchParams(window.location.search).get("movie");
loadMovie(movieId);


const selectedSeats = [];

const grid = document.getElementById("seat-grid");
const selectedList = document.getElementById("selected-list");

function renderSeats(takenSeats) {
    // Clear the old grid and selection before drawing the new one
    grid.innerHTML = "";
    selectedSeats.length = 0;
    selectedList.textContent = "none";
    bookButton.style.visibility = "hidden";

    for (const row of ROWS) {
        const rowDiv = document.createElement("div");
        rowDiv.className = "seat-row";

        const label = document.createElement("span");
        label.className = "row-label";
        label.textContent = row;
        rowDiv.appendChild(label);

        for (let num = 1; num <= SEATS_PER_ROW; num++) {
            const seatId = row + num;

            const seat = document.createElement("button");
            seat.className = "seat";
            seat.title = "Seat " + seatId;
            seat.innerHTML = '<img src="singleplayer.png" alt="Seat ' + seatId + '">';

            if (takenSeats.includes(seatId)) {
                seat.classList.add("taken");
                seat.disabled = true;
            } else {
                seat.addEventListener("click", () => toggleSeat(seat, seatId));
            }

            rowDiv.appendChild(seat);

            if (num === AISLE_AFTER) {
                const aisle = document.createElement("span");
                aisle.className = "aisle";
                rowDiv.appendChild(aisle);
            }
        }

        grid.appendChild(rowDiv);
    }
}

renderSeats([]);

//Popup stuff to show confirmation and errors
const popup = document.getElementById("popup");
const popupTitle = document.getElementById("popupTitle");
const popupMessage = document.getElementById("popupMessage");

function showPopup(title, message, isError) {
    popupTitle.textContent = title;
    popupMessage.textContent = message;
    popup.classList.toggle("error", isError);
    popup.showModal();
}

document.getElementById("popupClose").addEventListener("click", () => popup.close());

bookButton.addEventListener("click", async function () {
    // Must be logged in to book
    if (!window.localStorage.getItem("username")) {
        showPopup("Please Log In", "You need to be logged in to book seats.\nYou'll be taken to the login page.", true);

        // When they press OK (or Esc), go to the login page
        popup.addEventListener("close", () => {
            window.location.href = "/login.html";
        }, { once: true });
        return;
    }

    if (selectedShowtime === null) {
        showPopup("Error", "Please select a showtime before booking.", true);
        return;
    }

    const seats = [...selectedSeats]; // copy, because redrawing the grid clears selectedSeats
    let res;

    try {
        res = await fetch("/booking/" + currentMovie._id + "/book", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ datetime: selectedShowtime.datetime, seats: seats })
        });
    } catch (err) {
        showPopup("Error", "Could not reach the server. Please try again.", true);
        return;
    }

    if (!res.ok) {
        // Someone else probably booked one of these seats. Reload so the grid is up to date.
        const err = await res.json();
        showPopup("Error", err.error, true);
        selectedShowtime = null;
        loadMovie(currentMovie._id);
        return;
    }

    // Remember this booking in the browser so the "My Bookings" page can show it
    saveBookingLocally({
        movieId: currentMovie._id,
        title: currentMovie.title,
        datetime: selectedShowtime.datetime,
        seats: seats
    });

    // Mark the seats as taken on the page too, then redraw the grid
    selectedShowtime.takenSeats.push(...seats);
    renderSeats(selectedShowtime.takenSeats);

    const time = new Date(selectedShowtime.datetime)
        .toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    showPopup(
        "Booking Confirmed!",
        "Movie: " + currentMovie.title + "\nTime: " + time + "\nSeats: " + seats.join(", "),
        false
    );
});

// Each user gets their own list in localStorage, e.g. "bookings_peter"
// (people who aren't logged in share "bookings_guest")
function bookingsKey() {
    return "bookings_" + (window.localStorage.getItem("username") || "guest");
}

function saveBookingLocally(booking) {
    const bookings = JSON.parse(window.localStorage.getItem(bookingsKey()) || "[]");
    bookings.push(booking);
    window.localStorage.setItem(bookingsKey(), JSON.stringify(bookings));
}
