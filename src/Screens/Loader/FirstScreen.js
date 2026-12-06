import React, { useEffect, useState } from "react";
import Nav from "../../Components/Nav";
import "./FirstScreen.css";

function FirstScreen({ play, toggle, sound }) {
  const [loadStatus, setLoadStatus] = useState(false);

  useEffect(() => {
    setLoadStatus(true);
  }, []);

  return (
    <div className="FirstScreen">
      <div className="FirstScreen-wrapper">
        <Nav black hideAvatar />
        <div
          className={`FirstScreen-button ${
            loadStatus && "FirstScreen-button-loaded"
          }
          `}
        >
          <div className={sound ? "sound" : "sound-mute"} aria-hidden="true">
            <div className="sound--icon fa fa-volume-off"></div>
            <div className="sound--wave sound--wave_one"></div>
            <div className="sound--wave sound--wave_two"></div>
          </div>
          {/* On (checked) means muted, which is what the switch shows. It
              mutes the trailers on Home too, not only the intro. */}
          <input
            onChange={toggle}
            checked={!sound}
            type="checkbox"
            role="switch"
            className="checkbox"
            aria-label="Mute sound"
          />
          <div className="knobs"></div>
          <div className="knobs-color"></div>
          <div className="layer"></div>
        </div>

        <div
          className={`FirstScreen-span-anim ${
            loadStatus && "FirstScreen-span-anim-loaded"
          }`}
        >
          <button
            type="button"
            className="btn-reset FirstScreen-span"
            onClick={play}
          >
            Enter
          </button>
        </div>
      </div>
      <div className="FirstScreen-copyright">&#169; 2022</div>
    </div>
  );
}

export default FirstScreen;
