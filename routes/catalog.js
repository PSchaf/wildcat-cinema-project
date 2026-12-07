const express = require("express");
const router = express.Router();

router.get("/movies", async (req, res) => {
    const movies = await req.app.locals.db
        .collection("movies")
        .find({}, { projection: { title: 1, description: 1, image: 1 } })
        .toArray();

    res.json(movies);
});

module.exports = router;
