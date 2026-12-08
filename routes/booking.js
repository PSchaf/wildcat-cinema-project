const express = require('express');
const { ObjectId } = require('mongodb');
const router = express.Router();

router.get("/movie/:movieId", async function (req, res) {
    const movies = req.app.locals.db.collection("movies");
    const movie = await movies.findOne({ _id: new ObjectId(req.params.movieId) });
    if (!movie) return res.status(404).json({ error: "Movie not found" });
    res.json(movie);
})

router.post("/:movieId/book", async (req, res) => {
    const { datetime, seats } = req.body;
    const movies = req.app.locals.db.collection("movies");

    const result = await movies.updateOne(
        {
            _id: new ObjectId(req.params.movieId),
            showtimes: {
                $elemMatch: {
                    datetime: new Date(datetime),
                    takenSeats: { $nin: seats }   // none of these seats are taken yet
                }
            }
        },
        { $push: { "showtimes.$.takenSeats": { $each: seats } } }
    );

    // Nothing changed = a seat was already taken (or the showtime doesn't exist)
    if (result.modifiedCount === 0) {
        return res.status(409).json({ error: "Sorry, one or more of those seats are already taken. Please pick again." });
    }

    res.json({ ok: true });
});

module.exports = router;
