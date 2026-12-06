const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
const booking = require("./routes/booking");

const app = express();
const client = new MongoClient("mongodb://localhost:27017");

const path = require("path");

app.use(express.json());
app.use(express.static(path.join(__dirname, "routes"))); 
app.use(express.json());              
app.use(express.static(__dirname));

app.get("/booking", (req, res) => {
    res.sendFile(path.join(__dirname, "routes", "booking.html"));
});

app.use("/booking", booking); 

// A fixed id, so the test link never changes
const TEST_MOVIE_ID = new ObjectId("000000000000000000000001");

function today(hour, minute) {
    const date = new Date();
    date.setHours(hour, minute, 0, 0);
    return date;
}

const testMovie = {
    _id: TEST_MOVIE_ID,
    title: "Test Movie",
    description: "A movie for testing the booking page.",
    image: "", // empty = the page shows the film.png placeholder
    showtimes: [
        { datetime: today(11, 5), takenSeats: ["A3", "A4", "C6", "D1", "D2"] },
        { datetime: today(12, 30), takenSeats: ["F7", "F8", "H5"] }
    ]
};

async function start() {
    await client.connect();
    app.locals.db = client.db("cinema");

    // Put the test movie back to its starting state every time the server starts
    await app.locals.db.collection("movies").replaceOne({ _id: TEST_MOVIE_ID }, testMovie, { upsert: true });
    console.log("Test movie: http://localhost:8080/booking?movie=" + TEST_MOVIE_ID);
    app.listen(8080, () => console.log("http://localhost:8080/booking.html"));
}

start();