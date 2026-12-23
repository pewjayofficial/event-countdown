"use strict";

// Add new movies to the list below:
// "movie-id": {
//   title: "MOVIE TITLE",
//   subheading: "Short tagline",
//   logo: "assets/movies/movie-folder/logo.png",
//   backdrop: "assets/movies/movie-folder/background.jpg",
//   trailerVideos: [{ label: "Trailer 1", src: "assets/movies/movie-folder/trailer/1.mp4" }],
//   tvSpotVideos: [{ label: "TV Spot 1", src: "assets/movies/movie-folder/tv-spot/1.mp4" }],
//   countdownCards: [{ id: "theaters", subheading: "This Theaters", release: "2027-12-25T00:00:00+08:00", label: "NOW SHOWING" }]
// }

const movies = {
  "angry-birds": {
    title: "THE ANGRY BIRDS MOVIE 3",
    subheading: "The flock is back",
    logo: "assets/movies/the-angry-birds-movie-3/logo-movie.png",
    backdrop: "assets/movies/the-angry-birds-movie-3/angry-birds-bg.jpg",
    trailerVideos: [
      { label: "Teaser", src: "assets/movies/the-angry-birds-movie-3/trailer/teaser.mp4" },
      { label: "Trailer 1", src: "assets/movies/the-angry-birds-movie-3/trailer/1.mp4" },
      { label: "Trailer 2", src: "assets/movies/the-angry-birds-movie-3/trailer/2.mp4" }
    ],
    tvSpotVideos: [
      { label: "EGGstinct", src: "assets/movies/the-angry-birds-movie-3/tv-spot/1.mp4" },
      { label: "Explain it to me like I'm Stupid", src: "assets/movies/the-angry-birds-movie-3/tv-spot/2.mp4" },
      { label: "Slay Queen", src: "assets/movies/the-angry-birds-movie-3/tv-spot/3.mp4" },
      { label: "Poker Night", src: "assets/movies/the-angry-birds-movie-3/tv-spot/4.mp4" },
      { label: "What’s your Coffee Order?", src: "assets/movies/the-angry-birds-movie-3/tv-spot/5.mp4" },
      { label: "Dinner Time", src: "assets/movies/the-angry-birds-movie-3/tv-spot/6.mp4" },
      { label: "Hamazon Delivery on the way", src: "assets/movies/the-angry-birds-movie-3/tv-spot/7.mp4" },
      { label: "A Family Story Like No Other", src: "assets/movies/the-angry-birds-movie-3/tv-spot/8.mp4" },
      { label: '"Guess Who"', src: "assets/movies/the-angry-birds-movie-3/tv-spot/9.mp4" },
      { label: "Holiday Stress Season", src: "assets/movies/the-angry-birds-movie-3/tv-spot/10.mp4" },
      { label: "Team Chuck vs. Team Sonic", src: "assets/movies/the-angry-birds-movie-3/tv-spot/11.mp4" },
      { label: "Let it Drop", src: "assets/movies/the-angry-birds-movie-3/tv-spot/12.mp4" },
      { label: "Christmas Caroling SPECIAL", src: "assets/movies/the-angry-birds-movie-3/tv-spot/13.mp4" },
      { label: "This Party Is Just Getting Started", src: "assets/movies/the-angry-birds-movie-3/tv-spot/14.mp4" },
      { label: "One Angry Family!", src: "assets/movies/the-angry-birds-movie-3/tv-spot/15.mp4" }
    ],
    release: "2026-12-23T16:00:00+08:00",
    countdownCards: [
      { id: "theaters", subheading: "This Theaters", release: "2026-12-23T16:00:00+08:00", label: "NOW SHOWING" },
      { id: "cinemas", subheading: "Only Big-screening", release: "2027-01-20T12:00:00+08:00", label: "WATCH NOW" },
      { id: "watch-at-home", subheading: "Only Watch on Digital", release: "null", label: "WATCH NOW" },
    ]
  },

  "bluey": {
    title: "THE BLUEY MOVIE",
    subheading: "A new adventure awaits",
    logo: "assets/movies/the-bluey-movie/bluey-logo.png",
    backdrop: "assets/movies/the-bluey-movie/bluey-bg.jpg",
    trailerVideos: [
      { label: "Teaser", src: "assets/movies/the-bluey-movie/trailer/teaser.mp4" }
    ],
    tvSpotVideos: [],
    release: "2027-08-06T00:00:00+08:00",
    countdownCards: [
      { id: "theaters", subheading: "This Theaters", release: "2027-08-06T00:00:00+08:00", label: "NOW SHOWING" },
      { id: "cinemas", subheading: "Only Big-screening", release: null, label: "WATCH NOW" },
      { id: "watch-at-home", subheading: "Only Watch on Digital", release: null, label: "WATCH NOW" },
    ]
  }
};

const page = document.querySelector("#movie-page");
const video = document.querySelector("#movie-video");
const source = document.querySelector("#movie-source");
const select = document.querySelector("#movie-select");
const trailerSelect = document.querySelector("#trailer-select");
const tvSpotSelect = document.querySelector("#tv-spot-select");
const optionalVideoPickers = document.querySelector(".optional-video-pickers");
const backdrop = document.querySelector("#backdrop");
const movieLogo = document.querySelector("#movie-logo");
const movieTitle = document.querySelector("#movie-title");
const movieSubheading = document.querySelector("#movie-subheading");
const releaseDate = document.querySelector("#release-date");
const loadingState = document.querySelector("#loading-state");
const playHint = document.querySelector("#play-hint");
const countdownContainer = document.querySelector("#countdowns");
let countdowns = [];

let activeMovie;
let countdownTimer;
let backgroundRequest = 0;
let movieChangeRequest = 0;
let movieTransitionTimer;
let movieEntranceTimer;

function formatReleaseDate(dateString) {
  return new Intl.DateTimeFormat(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(new Date(dateString));
}

function makeCountdownUnits(element) {
  element.replaceChildren();
  for (const [label, key] of [["Days", "days"], ["Hours", "hours"], ["Minutes", "minutes"], ["Seconds", "seconds"]]) {
    const unit = document.createElement("div");
    unit.className = "time-unit";

    const value = document.createElement("span");
    value.className = "time-value";
    value.dataset.unit = key;
    value.textContent = "00";

    const unitLabel = document.createElement("span");
    unitLabel.className = "time-label";
    unitLabel.textContent = label;

    unit.append(value, unitLabel);
    element.append(unit);
  }
}

function updateCountdown(element, targetString, displayText) {
  if (element.classList.contains("is-featured")) {
    makeCountdownUnits(element);
  }
  element.classList.remove("is-featured");
  const target = targetString ? new Date(targetString).getTime() : NaN;
  if (!Number.isFinite(target)) {
    if (!element.classList.contains("is-tba")) {
      element.classList.remove("is-released");
      element.classList.add("is-tba");
      const value = document.createElement("span");
      value.className = "tba-value";
      value.textContent = "TBA";
      const label = document.createElement("span");
      label.className = "tba-label";
      label.textContent = "To be announced";
      element.replaceChildren(value, label);
    }
    return;
  }

  const remaining = Math.max(0, target - Date.now());
  if (element.classList.contains("is-tba") || (element.classList.contains("is-released") && remaining > 0)) {
    makeCountdownUnits(element);
  }
  element.classList.remove("is-tba");
  const totalSeconds = Math.floor(remaining / 1000);
  const values = {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60
  };

  if (remaining === 0) {
    if (!element.classList.contains("is-released")) {
      element.classList.add("is-released");
      const label = document.createElement("span");
      label.className = "release-promo";
      label.textContent = displayText || "NOW SHOWING";
      element.replaceChildren(label);
    }
    return;
  }

  element.classList.remove("is-released");
  for (const [key, value] of Object.entries(values)) {
    const number = element.querySelector(`[data-unit="${key}"]`);
    const nextValue = key === "days" ? String(value) : String(value).padStart(2, "0");
    if (number.textContent !== nextValue) {
      number.textContent = nextValue;
      number.classList.add("is-ticking");
      window.setTimeout(() => number.classList.remove("is-ticking"), 260);
    }
  }
}

function renderCountdownCards(cards) {
  countdownContainer.replaceChildren();
  countdowns = cards.map((card) => {
    const section = document.createElement("section");
    section.className = "countdown-card";
    section.id = card.id;

    const heading = document.createElement("h2");
    heading.className = "countdown-heading";
    heading.textContent = card.subheading;
    if (card.id === "cinemas") {
      heading.classList.add("cinema-heading");
      const logo = document.createElement("img");
      logo.src = "assets/movies/MegaWorldCinemas.png";
      logo.alt = "";
      logo.className = "cinema-logo";
      heading.prepend(logo);
    }

    const element = document.createElement("div");
    element.className = "countdown-units";
    element.id = `${card.id}-countdown`;
    element.setAttribute("aria-label", `${card.subheading} countdown`);

    section.append(heading, element);
    countdownContainer.append(section);
    makeCountdownUnits(element);
    return { ...card, element };
  });
}

function startCountdowns() {
  if (countdownTimer) {
    window.clearInterval(countdownTimer);
  }

  for (const countdown of countdowns) {
    updateCountdown(countdown.element, countdown.release, countdown.label);
  }
  countdownTimer = window.setInterval(() => {
    for (const countdown of countdowns) {
      updateCountdown(countdown.element, countdown.release, countdown.label);
    }
  }, 1000);
}

function populateVideoSelect(selectElement, placeholder, videos) {
  const picker = selectElement.closest(".video-picker");
  picker.hidden = videos.length === 0;
  picker.classList.remove("is-entering");
  selectElement.replaceChildren();
  const placeholderOption = document.createElement("option");
  placeholderOption.value = "";
  placeholderOption.textContent = placeholder;
  selectElement.append(placeholderOption);

  for (const [index, clip] of videos.entries()) {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = clip.label;
    selectElement.append(option);
  }
  selectElement.disabled = videos.length === 0;
  if (videos.length > 0) {
    void picker.offsetWidth;
    picker.classList.add("is-entering");
  }
}

function playVideoClip(clip) {
  if (!clip) return;
  page.classList.remove("video-ready");
  playHint.textContent = "";
  video.muted = false;
  video.pause();
  source.src = clip.src;
  video.load();
  const playAttempt = video.play();
  if (playAttempt && typeof playAttempt.catch === "function") {
    playAttempt.catch(() => {
      video.muted = true;
      const mutedAttempt = video.play();
      playHint.textContent = "Autoplay with sound was blocked. Tap anywhere to enable sound.";
      if (mutedAttempt && typeof mutedAttempt.catch === "function") {
        mutedAttempt.catch(() => {
          playHint.textContent = "Video autoplay is blocked by this browser";
        });
      }
    });
  }
}

function loadBackdropImage(url) {
  const requestId = ++backgroundRequest;
  page.classList.add("is-changing-backdrop");
  const image = new Image();
  image.onload = () => {
    if (requestId !== backgroundRequest) return;
    backdrop.style.backgroundImage = `url("${url}")`;
    page.classList.add("is-ready");
    page.classList.remove("is-changing-backdrop");
  };
  image.onerror = () => {
    if (requestId !== backgroundRequest) return;
    loadingState.textContent = "Unable to load the movie artwork";
    page.classList.add("is-ready");
    page.classList.remove("is-changing-backdrop");
    console.error(`Unable to load movie backdrop: ${url}`);
  };
  image.src = url;
}

function loadMovie(movieId, animate = false) {
  const movie = movies[movieId];
  if (!movie) {
    console.error(`Unknown movie selected: ${movieId}`);
    return;
  }

  const requestId = ++movieChangeRequest;
  window.clearTimeout(movieTransitionTimer);
  window.clearTimeout(movieEntranceTimer);
  page.classList.remove("is-film-entering", "is-film-exiting");

  const showMovie = () => {
    if (requestId !== movieChangeRequest) return;
    page.classList.remove("is-film-exiting");
    if (animate) {
      page.classList.add("is-film-entering");
      movieEntranceTimer = window.setTimeout(() => {
        if (requestId === movieChangeRequest) {
          page.classList.remove("is-film-entering");
        }
      }, 850);
    }

    activeMovie = movie;
    document.title = movie.title;
    movieTitle.textContent = movie.title;
    movieSubheading.textContent = movie.subheading;
    movieLogo.src = movie.logo;
    movieLogo.alt = `${movie.title} logo`;
    releaseDate.textContent = ` ${formatReleaseDate(movie.release)}`;
    loadBackdropImage(movie.backdrop);
    renderCountdownCards(movie.countdownCards || []);
    startCountdowns();

    const trailerVideos = movie.trailerVideos || [];
    const tvSpotVideos = movie.tvSpotVideos || [];
    populateVideoSelect(trailerSelect, "TRAILER", trailerVideos);
    populateVideoSelect(tvSpotSelect, "TV SPOT", tvSpotVideos);
    optionalVideoPickers.hidden = trailerVideos.length === 0 && tvSpotVideos.length === 0;

    page.classList.remove("video-ready");
    loadingState.textContent = "Preparing the picture";
    trailerSelect.value = "";
    tvSpotSelect.value = "";
    playHint.textContent = "";
    const defaultTrailer = (movie.trailerVideos || [])[0];
    if (defaultTrailer) playVideoClip(defaultTrailer);
    else {
      video.pause();
      source.removeAttribute("src");
      video.load();
    }
  };

  if (animate) {
    page.classList.add("is-film-exiting");
    movieTransitionTimer = window.setTimeout(showMovie, 260);
    return;
  }

  showMovie();
}

video.addEventListener("loadeddata", () => {
  page.classList.add("video-ready");
});

video.addEventListener("error", () => {
  page.classList.remove("video-ready");
  playHint.textContent = "The trailer could not be loaded";
  console.error(`Unable to load movie trailer: ${source.src}`);
});

select.addEventListener("change", (event) => {
  loadMovie(event.currentTarget.value, true);
});

trailerSelect.addEventListener("change", (event) => {
  const clip = activeMovie?.trailerVideos?.[Number(event.currentTarget.value)];
  if (clip) {
    tvSpotSelect.value = "";
    playVideoClip(clip);
  }
});

tvSpotSelect.addEventListener("change", (event) => {
  const clip = activeMovie?.tvSpotVideos?.[Number(event.currentTarget.value)];
  if (clip) {
    trailerSelect.value = "";
    playVideoClip(clip);
  }
});

document.addEventListener("pointerdown", () => {
  if (!video.muted) return;
  video.muted = false;
  video.play().then(() => {
    playHint.textContent = "";
  }).catch(() => {
    video.muted = true;
    playHint.textContent = "Tap anywhere to enable sound.";
  });
});

loadMovie(select.value);
