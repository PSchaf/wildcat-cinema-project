const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
const path = require("path");

// Renamed for consistency 
const bookingRouter = require("./booking");
const userRouter = require("./user");
const catalogRouter = require("./catalog");

const app = express();
const client = new MongoClient("mongodb://localhost:27017");

app.use(express.json());

// Everything lives in this one folder, so don't let the browser download the server-side files
const SERVER_FILES = ["server.js", "booking.js", "catalog.js", "user.js", "package.json", "package-lock.json"];
app.use((req, res, next) => {
    if (SERVER_FILES.includes(path.basename(req.path))) {
        return res.status(404).send("Not found");
    }
    next();
});

app.use(express.static(__dirname));

app.get("/booking", (req, res) => {
    res.sendFile(path.join(__dirname, "booking.html"));
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "home.html"));
});

app.get("/catalog", (req, res) => {
    res.sendFile(path.join(__dirname, "catalog.html"));
})

app.use("/user", userRouter);
app.use("/booking", bookingRouter);
app.use("/catalog", catalogRouter);

// ---------- Upcoming movies (random showtimes and taken seats) ----------

const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const SEATS_PER_ROW = 10;

// A random list of seat IDs (like "C4"), up to maxFraction of the theater
function randomTakenSeats(maxFraction) {
    const allSeats = [];
    for (const row of ROWS) {
        for (let num = 1; num <= SEATS_PER_ROW; num++) {
            allSeats.push(row + num);
        }
    }

    const count = Math.floor(Math.random() * (Math.floor(allSeats.length * maxFraction) + 1));

    for (let i = allSeats.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allSeats[i], allSeats[j]] = [allSeats[j], allSeats[i]];
    }

    return allSeats.slice(0, count);
}

// 3 to 5 showtimes in the first week after the release date, 11:00 AM to 10:30 PM
function randomShowtimes(releaseDate) {
    const count = 3 + Math.floor(Math.random() * 3);
    const showtimes = [];

    for (let i = 0; i < count; i++) {
        const date = new Date(releaseDate);
        date.setDate(date.getDate() + Math.floor(Math.random() * 7));
        date.setHours(11 + Math.floor(Math.random() * 12), Math.random() < 0.5 ? 0 : 30, 0, 0);
        showtimes.push({ datetime: date, takenSeats: randomTakenSeats(0.4) });
    }

    return showtimes.sort((a, b) => a.datetime - b.datetime);
}


const upcomingMovies = [
    {
        _id: "000000000000000000000001",
        title: "Avengers Doomsday",
        description: "Heroes from three different worlds must unite when they're thrust together to confront a catastrophic danger that could destroy everything they know.",
        image: "doomsday.jpg",
        showtimes: randomShowtimes(new Date(2026, 11, 18))
    },
    {
        _id: new ObjectId("000000000000000000000002"),
        title: "Dune: Part Three",
        description: "Years after seizing the throne, Paul Atreides must face the cost of the holy war fought in his name while enemies plot against him.",
        image: "dune3.jpg",
        showtimes: randomShowtimes(new Date(2026, 11, 18))
    },
    {
        _id: new ObjectId("000000000000000000000003"),
        title: "Jumanji: Open World",
        description: "The gang gets pulled back into Jumanji, and this time the game is bigger, wilder and harder to escape than ever.",
        image: "jumanji.jpg",
        showtimes: randomShowtimes(new Date(2026, 11, 11))
    },
    {
        _id: new ObjectId("000000000000000000000004"),
        title: "Shrek 5",
        description: "Shrek, Fiona, Donkey and Puss in Boots return for another fairy-tale adventure, with Shrek's family in more trouble than ever.",
        image: "shrek5.jpg",
        showtimes: randomShowtimes(new Date(2026, 11, 23))
    }
];

async function start() {
    await client.connect();
    app.locals.db = client.db("cinema");

    // Put every movie back to its starting state each time the server starts
    // (the upcoming movies get new random showtimes and taken seats on every restart)
    const movies = app.locals.db.collection("movies");
    for (const movie of upcomingMovies) {
        await movies.replaceOne({ _id: movie._id }, movie, { upsert: true });
    }

    app.listen(8080, () => console.log("Server running on port 8080..."));
}

start();