var movieList = document.getElementById("movie-list");

async function loadCatalog() {
    var res = await fetch("/catalog/movies");
    var movies = await res.json();

    if (movies.length === 0) {
        movieList.textContent = "No movies are showing right now.";
        return;
    }

    for (var i = 0; i < movies.length; i++) {
        var movie = movies[i];

        var movieCard = document.createElement("article");
        movieCard.className = "movie";

        var poster = document.createElement("img");
        poster.className = "poster";
        poster.src = movie.image || "film.png";
        poster.alt = movie.title + " poster";
        poster.onerror = function () { this.src = "film.png"; }; // broken image -> placeholder

        var info = document.createElement("div");

        var title = document.createElement("h2");
        title.className = "movie-title";
        title.textContent = movie.title;

        var description = document.createElement("p");
        description.textContent = movie.description;

        var bookingLink = document.createElement("a");
        bookingLink.href = "/booking?movie=" + movie._id;
        bookingLink.textContent = "Book seats";

        info.appendChild(title);
        info.appendChild(description);
        info.appendChild(bookingLink);

        movieCard.appendChild(poster);
        movieCard.appendChild(info);
        movieList.appendChild(movieCard);
    }
}

loadCatalog();
