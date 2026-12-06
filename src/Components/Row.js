import React, { useState, useEffect } from "react";
import axios from "../Auth/axios";
import "./Row.css";
import RowMovie from "./RowMovie";
// import VideoPlayer from "./VideoPlayer";
import ReactPlayer from "react-player";
import { selectMuteStatus } from "../Features/muteStatusSlice";
import { useSelector } from "react-redux";
import { blurOnMouseDown } from "../pointer";

//w500 -> for small pictures
//original -> for best quality
const baseURL = "https://image.tmdb.org/t/p/w500";

function Row({ id, title, fetchURL, isLargeRow }) {
  const [movies, setMovies] = useState([]);
  const [trailerUrl, setTrailerUrl] = useState([]);
  const [movieId, setMovieId] = useState("");
  const [rowId, setRowId] = useState("");
  const [playerLoaded, setPlayerLoaded] = useState(false);
  const [timeOver, setTimeOver] = useState(false);
  const [rowHover, setRowHover] = useState(false);
  const [showMask, setShowMask] = useState(false);
  const [showMaskWrapper, setShowMaskWrapper] = useState(false);
  const [showReactPlayer, setShowReactPlayer] = useState(false);
  // Whether the arrows can page any further, for aria-disabled.
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  // Touch screens scroll the row itself, so the row is the keyboard stop.
  const [touch] = useState(() => window.matchMedia("(hover: none)").matches);

  const muteStatus = useSelector(selectMuteStatus);

  var myTimeout, myTimeout2;

  // console.log("id", id);
  // console.log("Movies", movies);
  // console.log("PlayerLoaded", playerLoaded);
  // console.log("posOut: ", posOut);
  // console.log("timeOver", timeOver);

  useEffect(() => {
    (async () => {
      var request = await axios.get(fetchURL).catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        console.log(errorCode + errorMessage);
      });

      setMovies(() => {
        return [];
      });

      request.data.results.pop();
      request.data.results.pop();
      console.log("Hjhkdbckhbda", request.data.results);

      request.data.results.forEach((movie) => {
        (async () => {
          var newStr = "";
          if (isLargeRow) {
            newStr = `/tv/${movie.id}?api_key=${process.env.REACT_APP_TMDB_API_KEY}&language=en-US&append_to_response=images,videos,trailers&include_image_language=en,null`;
          } else {
            newStr = `/movie/${movie.id}?api_key=${process.env.REACT_APP_TMDB_API_KEY}&language=en-US&append_to_response=images,videos,trailers&include_image_language=en,null`;
          }
          const newRequest = await axios.get(newStr);

          newRequest?.data &&
            setMovies((movies) => {
              return [...movies, newRequest.data];
            });
        })().catch((error) => {
          const errorCode = error.code;
          const errorMessage = error.message;
          console.log(errorCode + errorMessage);
        });
      });
    })();
  }, [fetchURL, isLargeRow]);

  useEffect(() => {
    for (let i = 0; i < movies.length; i++) {
      movies[i].key = i + 1;
    }
  }, [movies]);

  // The arrows page by a different step at 600px and narrower (pageStep), so
  // when the window crosses that width the row goes back to its start rather
  // than being left between pages.
  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 600px)");
    function restart() {
      const row = document.getElementById(id);
      if (!row) return;
      row.style.setProperty("transform", "translateX(0vw)");
      setAtStart(true);
      setAtEnd(false);
    }
    narrow.addEventListener("change", restart);
    return () => narrow.removeEventListener("change", restart);
  }, [id]);

  function handleMovieWrapperOver(movie) {
    // Trailer previews follow the mouse. Touch screens send a mouseover with
    // every tap, so they never start one there; the rows scroll instead.
    if (!window.matchMedia("(hover: hover)").matches) return;

    // console.log("Entered movie : ", movie);
    setMovieId(movie.id);
    setRowId(id);

    // Returning all trailer urls for a particular movie
    movie?.trailers?.youtube.forEach((item) => {
      if (item.type.toLowerCase() === "trailer") {
        console.log(item.source);
        setTrailerUrl((prevItems) => {
          return [...prevItems, item.source];
        });
      }
    });

    // If trailers object is not found, then searching through all video urls for trailer url
    movie?.videos.results.forEach((item) => {
      if (item.type.toLowerCase() === "trailer" && item.official === true) {
        console.log(item.key);
        setTrailerUrl((prevItems) => {
          return [...prevItems, item.key];
        });
      }
    });

    myTimeout = setTimeout(() => {
      setShowReactPlayer(true);
      setShowMaskWrapper(true);
      setShowMask(true);
    }, 2000);

    myTimeout2 = setTimeout(() => {
      setTimeOver(true);
    }, 8000);
  }

  function handleMovieWrapperOut() {
    clearTimeout(myTimeout);
    clearTimeout(myTimeout2);
    setTrailerUrl([]);
    setMovieId("");
    setRowId("");
  }

  const handlePlayerOut = () => {
    clearTimeout(myTimeout2);
    setShowReactPlayer(false);
    setShowMask(false);

    setPlayerLoaded(false);
    setTimeOver(false);
  };

  const handleMaskWrapperOut = () => {
    clearTimeout(myTimeout2);
    setShowMask(false);
    setShowMaskWrapper(false);
    setShowReactPlayer(false);

    setTrailerUrl([]);
    setMovieId("");
    setRowId("");

    setPlayerLoaded(false);
    setTimeOver(false);
    // setPosOut(true);
  };

  function handleVideoLoaded() {
    console.log("ended");
    setPlayerLoaded(true);
  }

  // The arrows page the row by moving it with translateX, in vw.
  function rowOffset(row) {
    const match = row.style.transform.match(/-?\d+(\.\d+)?/);
    return match ? parseFloat(match[0]) : 0;
  }

  // The offset past which "Next" stops.
  function lastOffset(row) {
    return -((row.scrollWidth / row.offsetWidth - 1) * 92);
  }

  // 92vw is six tiles. Narrow windows have phone-size tiles, so page by
  // whole tiles there instead: three tiles or two posters.
  function pageStep() {
    if (!window.matchMedia("(max-width: 600px)").matches) return 92;
    return isLargeRow ? 71 : 91.5;
  }

  function moveRow(row, offset) {
    row.style.setProperty("transform", `translateX(${offset}vw)`);
    setAtStart(!(offset < 0));
    setAtEnd(!(offset > lastOffset(row)));
  }

  function showPrev(id) {
    const row = document.getElementById(id);
    const offset = rowOffset(row);
    if (offset < 0) moveRow(row, Math.min(offset + pageStep(), 0));
    else setAtStart(true);
  }

  function showNext(id) {
    const row = document.getElementById(id);
    const offset = rowOffset(row);
    if (offset > lastOffset(row)) moveRow(row, offset - pageStep());
    else setAtEnd(true);
  }

  return (
    <div
      onMouseEnter={() => {
        setRowHover(id);
      }}
      onMouseLeave={() => {
        setRowHover(-1);
      }}
      className={`row ${isLargeRow && "row-large"}`}
    >
      <h2 id={`row-title-${id}`}>{title}</h2>
      <div className="row-flexbox-wrapper">
        {/* Named after the row title, so screen readers don't read out every
            title in the row when it gets focus. */}
        <div
          id={id}
          role="group"
          aria-labelledby={`row-title-${id}`}
          tabIndex={touch ? 0 : undefined}
          className={`row-flexbox ${isLargeRow && "row-flexbox-large"}`}
        >
          {movies.map((movie) => {
            return (
              ((isLargeRow && movie.poster_path) ||
                (!isLargeRow && movie.backdrop_path)) && (
                <div
                  id={movie.id}
                  onMouseOver={() => handleMovieWrapperOver(movie)}
                  onMouseOut={() => handleMovieWrapperOut()}
                  className={`movie-wrapper ${isLargeRow && "poster-wrapper"}`}
                >
                  {/* <VideoPlayer
                  movie={movie}
                  isLargeRow={isLargeRow}
                  trailerUrl={trailerUrl}
                  movieId={movieId}
                  playerLoaded={playerLoaded}
                  timeOver={timeOver}
                  posOut={posOut}
                  handleMouseLeave={handleMouseLeave}
                  handleVideoLoaded={handleVideoLoaded}
                /> */}

                  <RowMovie
                    movie={movie}
                    isLargeRow={isLargeRow}
                    movieId={movieId}
                    playerLoaded={playerLoaded}
                    timeOver={timeOver}
                    baseURL={baseURL}
                  />

                  {trailerUrl[0] && movieId === movie.id && rowId === id && (
                    <div
                      className={`Row-react-player ${
                        (movie.key % 6 === 0 || movie.key % 5 === 0) &&
                        "Row-react-player-right"
                      }`}
                    >
                      {/* inert: the preview is decorative and starts hidden, so
                      it must never take keyboard focus. */}
                      {showReactPlayer && (
                        <div inert>
                          <ReactPlayer
                            className={`react-player-iframe ${
                              (movie.key % 6 === 0 || movie.key % 5 === 0) &&
                              "react-player-iframe-right"
                            }`}
                            src={`https://www.youtube.com/watch?v=${trailerUrl[0]}`}
                            playing
                            onPlaying={handleVideoLoaded}
                            // light={true}
                            volume={1}
                            muted={muteStatus}
                            width={`${
                              timeOver
                                ? isLargeRow
                                  ? "600px"
                                  : "400px"
                                : "0px"
                            }`}
                            height={`${isLargeRow ? "337.5px" : "225px"}`}
                            config={{
                              youtube: {
                                cc_load_policy: 1,
                                disablekb: 1,
                                rel: 0,
                                origin: window.location.origin,
                              },
                            }}
                          />
                        </div>
                      )}

                      {showMaskWrapper && (
                        <div
                          onMouseOut={() => {
                            console.log("over");
                            handleMaskWrapperOut();
                          }}
                          className={`react-player-turnoff ${
                            (movie.key % 6 === 0 || movie.key % 5 === 0) &&
                            "react-player-turnoff-right"
                          } ${isLargeRow && "react-player-turnoff-large"}`}
                        ></div>
                      )}

                      {showMask && (
                        <div
                          onMouseOut={() => handlePlayerOut()}
                          className={`react-player-mask ${
                            (movie.key % 6 === 0 || movie.key % 5 === 0) &&
                            "react-player-mask-right"
                          } ${isLargeRow && "react-player-mask-large"}  ${
                            timeOver && playerLoaded && "react-player-mask-show"
                          }`}
                        ></div>
                      )}
                    </div>
                  )}
                </div>
              )
            );
          })}
        </div>
        {/* Always rendered, so they can be reached with Tab. Row.css shows
        them while the row is hovered or when they have keyboard focus. A
        mouse click doesn't focus them and takes focus away from what had it
        (blurOnMouseDown), as before, so Space still scrolls the page
        afterwards. */}
        <button
          type="button"
          aria-label={`Previous titles in ${title}`}
          aria-disabled={atStart}
          onMouseDown={blurOnMouseDown}
          onClick={() => {
            showPrev(id);
          }}
          className={`btn-reset row-arrow row-prev ${
            isLargeRow && "row-arrow-large"
          } ${rowHover === id && "row-arrow-visible"}`}
        >
          <img src={require("../Media/left.png")} alt="" />
        </button>
        <button
          type="button"
          aria-label={`Next titles in ${title}`}
          aria-disabled={atEnd}
          onMouseDown={blurOnMouseDown}
          onClick={() => {
            showNext(id);
          }}
          className={`btn-reset row-arrow row-next ${
            isLargeRow && "row-arrow-large"
          } ${rowHover === id && "row-arrow-visible"}`}
        >
          <img src={require("../Media/right.png")} alt="" />
        </button>
      </div>
    </div>
  );
}

export default Row;
