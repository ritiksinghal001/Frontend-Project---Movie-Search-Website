const searchForm = document.querySelector("#searchForm");
const searchInput = document.querySelector("#searchInput");
const movieSection = document.querySelector("#movieResults");
const favContainer = document.querySelector("#favorites");

const API_KEY = "b70fb34d";
const FALLBACK_POSTER = "assets/no-poster.svg";

let favMovies = [];
try {
  favMovies = JSON.parse(localStorage.getItem("fav")) || [];
} catch {
  favMovies = [];
}

document.addEventListener("DOMContentLoaded", displayFav);

function getUserInput() {
  const userInput = searchInput.value.trim();

  if (userInput) {
    return userInput;
  }

  searchInput.placeholder = "Enter a valid movie keyword";
  searchInput.focus();
  return null;
}

function showMessage(container, text) {
  container.innerHTML = "";
  const message = document.createElement("p");
  message.className = "status-message";
  message.textContent = text;
  container.appendChild(message);
}

async function fetchMovies(query) {
  showMessage(movieSection, "Searching...");

  const targetUrl = `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(query)}`;

  try {
    const response = await fetch(targetUrl);
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();

    if (data.Response === "True") {
      displayMovieCards(data.Search);
    } else {
      showMessage(movieSection, data.Error || "No movies found.");
    }
  } catch (error) {
    console.error("Failed to fetch movies:", error);
    showMessage(movieSection, "Something went wrong while fetching movies. Please try again.");
  }
}

function createMovieCard({ id, poster, title, year }, buttonText, buttonClass, onButtonClick) {
  const movieCard = document.createElement("div");
  movieCard.className = "movie-card";

  const img = document.createElement("img");
  const validPoster = poster && poster !== "N/A" ? poster : FALLBACK_POSTER;
  img.src = validPoster;
  img.alt = title;
  img.onerror = () => {
    img.onerror = null;
    img.src = FALLBACK_POSTER;
  };

  const infoDiv = document.createElement("div");
  infoDiv.className = "movie-card-info";

  const heading = document.createElement("h3");
  heading.textContent = title;

  const yearText = document.createElement("p");
  yearText.textContent = year;

  infoDiv.appendChild(heading);
  infoDiv.appendChild(yearText);

  const actionBtn = document.createElement("button");
  actionBtn.type = "button";
  actionBtn.textContent = buttonText;
  if (buttonClass) {
    actionBtn.className = buttonClass;
  }
  actionBtn.addEventListener("click", onButtonClick);

  movieCard.appendChild(img);
  movieCard.appendChild(infoDiv);
  movieCard.appendChild(actionBtn);

  return movieCard;
}

function displayMovieCards(movies) {
  movieSection.innerHTML = "";

  movies.forEach((movie) => {
    const posterUrl = movie.Poster && movie.Poster !== "N/A" ? movie.Poster : FALLBACK_POSTER;
    const card = createMovieCard(
      {
        id: movie.imdbID,
        poster: posterUrl,
        title: movie.Title,
        year: movie.Year,
      },
      "Add to Favorites",
      "",
      () => addToFav(movie.imdbID, posterUrl, movie.Title, movie.Year)
    );
    movieSection.appendChild(card);
  });
}

function addToFav(id, poster, title, year) {
  if (favMovies.some((movie) => movie.id === id)) {
    alert("Movie already exists in favorites!");
    return;
  }

  favMovies.push({ id, poster, title, year });
  localStorage.setItem("fav", JSON.stringify(favMovies));
  displayFav();
}

function removeFromFav(id) {
  favMovies = favMovies.filter((movie) => movie.id !== id);
  localStorage.setItem("fav", JSON.stringify(favMovies));
  displayFav();
}

function displayFav() {
  if (favMovies.length === 0) {
    showMessage(favContainer, "No favorite movies saved yet.");
    return;
  }

  favContainer.innerHTML = "";

  favMovies.forEach((movie) => {
    const card = createMovieCard(
      movie,
      "Remove",
      "remove-btn",
      () => removeFromFav(movie.id)
    );
    favContainer.appendChild(card);
  });
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const movieKeyword = getUserInput();

  if (movieKeyword) {
    fetchMovies(movieKeyword);
  }
});
