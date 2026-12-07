const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
const path = require("path");

// Renamed for consistency 
const bookingRouter = require("./routes/booking");
const userRouter = require("./routes/user");
const catalogRouter = require("./routes/catalog");

const app = express();
const client = new MongoClient("mongodb://localhost:27017");

app.use(express.json());

app.use(express.static(path.join(__dirname, "routes"))); 
app.use(express.static(__dirname));

app.get("/booking", (req, res) => {
    res.sendFile(path.join(__dirname, "routes", "booking.html"));
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "routes", "home.html"));
});

app.get("/catalog", (req, res) => {
    res.sendFile(path.join(__dirname, "routes", "catalog.html"));
})

app.use("/user", userRouter);
app.use("/booking", bookingRouter); 
app.use("/catalog", catalogRouter)

// Christopher's test movie!
const TEST_MOVIE_ID = new ObjectId("000000000000000000000001");

const testMovie = {
    _id: TEST_MOVIE_ID,
    title: "Avengers Doomsday",
    description: "Heroes from three different worlds must unite when they're thrust together to confront a catastrophic danger that could destroy everything they know.",
    image: "doomsday.jpg", 
    showtimes: [
        { datetime: new Date(2026,11,11,12,30,0), takenSeats: ["A3", "A4", "C6", "D1", "D2"] },
        { datetime: new Date(2026,11,11,15,30,0), takenSeats: ["F7", "F8", "H5"] }
    ]
};

async function start() {
    await client.connect();
    app.locals.db = client.db("cinema");

    // Put the test movie back to its starting state every time the server starts
    await app.locals.db.collection("movies").replaceOne({ _id: TEST_MOVIE_ID }, testMovie, { upsert: true });
    
    console.log("Test movie: http://localhost:8080/booking?movie=" + TEST_MOVIE_ID);
    app.listen(8080, () => console.log("Server running on port 8080..."));
}

start();