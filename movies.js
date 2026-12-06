var movies = [
    {
        title: "Movie #1",
        description: "description about movie 1, placeholder"
    },
    {
        title: "Movie #2",
        description: "description about movie 2, placeholder"
    }
];

var movieList = document.getElementById("movie-list");

for (var i = 0; i < movies.length; i++) {
    var movie = movies[i];

    var movieCard = document.createElement("article");
    movieCard.className = "movie";

    var poster = document.createElement("img");
    poster.className = "poster";
    poster.src = "film.png";
    poster.alt = "Placeholder poster for " + movie.title;

    var info = document.createElement("div");

    var title = document.createElement("h2");
    title.className = "movie-title";
    title.textContent = movie.title;

    var description = document.createElement("p");
    description.textContent = movie.description;

    var bookingLink = document.createElement("a");
    bookingLink.href = "bookingpage.html";
    bookingLink.textContent = "Book seats";

    info.appendChild(title);
    info.appendChild(description);
    info.appendChild(bookingLink);

    movieCard.appendChild(poster);
    movieCard.appendChild(info);
    movieList.appendChild(movieCard);
}