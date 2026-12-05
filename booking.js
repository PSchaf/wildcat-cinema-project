const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const SEATS_PER_ROW = 10;
const AISLE_AFTER = 5;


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

const bookButton = document.getElementById("bookButton");

function toggleSeat(seat, seatId) {
    seat.classList.toggle("selected");

    if (seat.classList.contains("selected")) {
        selectedSeats.push(seatId);
    } else {
        selectedSeats.splice(selectedSeats.indexOf(seatId), 1);
    }

    selectedList.textContent = selectedSeats.length > 0 ? selectedSeats.join(", ") : "none";
    if(selectedSeats.length == 0){
        bookButton.style.visibility = "hidden";
    }else{
        bookButton.style.visibility = "visible";
    }
}

const timeSeatMap = new Map();
let selectedTime = null;

function loadSeats() {
    const times = document.querySelectorAll(".time");

    times.forEach((time) => {
        timeSeatMap.set(time, randomTakenSeats(0.3));

        time.addEventListener("click", function () {
            times.forEach((t) => t.classList.remove("active"));
            time.classList.add("active");
            selectedTime = time.textContent;
            renderSeats(timeSeatMap.get(time));
        });
    });
}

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

loadSeats();
renderSeats([]);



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

bookButton.addEventListener("click", function () {
    if (selectedTime === null) {
        showPopup("Error", "Please select a showtime before booking.", true);
        return;
    }

    showPopup(
        "Booking Confirmed!",
        "Time: " + selectedTime + "\nSeats: " + selectedSeats.join(", "),
        false
    );
});
