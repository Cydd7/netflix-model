import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { selectAllProfiles } from "../Features/allProfilesSlice";
import { blurOnMouseDown, isMouseClick } from "../pointer";
import "./Nav.css";
import {
  resetActiveProfile,
  selectActiveProfile,
  setActiveProfile,
} from "../Features/activeProfileSlice";
import { getAuth, signOut } from "firebase/auth";

function Nav({ black, hideAvatar, showOptions }) {
  const [show, handleShow] = useState(false);
  // Profile menu (disclosure pattern). Mouse users can also open it by hovering;
  // suppressHover hides it when it is closed while the pointer is still over it.
  const [menuOpen, setMenuOpen] = useState(false);
  const [suppressHover, setSuppressHover] = useState(false);
  const dropdownRef = useRef(null);
  const toggleRef = useRef(null);
  const menuRef = useRef(null);
  const blurTimer = useRef();
  const menuId = useId();
  // const [searchWord, setSearchWord] = useState("");

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const allProfiles = useSelector(selectAllProfiles);
  const activeProfile = useSelector(selectActiveProfile);

  useEffect(() => {
    function transitionNavBar() {
      if (window.scrollY > (window.innerHeight * 10) / 100) {
        handleShow(true);
      } else handleShow(false);
    }
    window.addEventListener("scroll", transitionNavBar);
    return () => window.removeEventListener("scroll", transitionNavBar);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    if (dropdownRef.current?.matches(":hover")) setSuppressHover(true);
  }, []);

  // While the menu is open, a click or tap outside it, or Escape, closes it.
  useEffect(() => {
    if (!menuOpen) return;
    function handlePointerDown(e) {
      if (
        !toggleRef.current?.contains(e.target) &&
        !menuRef.current?.contains(e.target)
      ) {
        closeMenu();
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        closeMenu();
        toggleRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, closeMenu]);

  useEffect(() => () => clearTimeout(blurTimer.current), []);

  // Choosing an item closes the menu. With the keyboard, a tap or a screen
  // reader, focus goes back to the menu button. With a mouse or a pen it goes
  // nowhere, as before, so Space still scrolls the page. The items don't take
  // focus when pressed (blurOnMouseDown), as focus there would also change
  // where Chrome keeps the page scrolled when the next screen opens.
  function closeMenuFromItem(e) {
    closeMenu();
    if (isMouseClick(e)) e.currentTarget.blur();
    else toggleRef.current?.focus();
  }

  // function update(event) {
  //   setSearchWord(event.target.value);
  //   // Search(event.target.value, sl, l);
  // }

  return (
    <div className={`nav ${(show && "nav_black") || (black && "nav_black")}`}>
      {/* Like the menu items, the logo doesn't take focus from a mouse
          press, so Space still scrolls the page, and Home opens scrolled to
          where it was left, as before. */}
      <Link to="/" className="nav_logo" onMouseDown={blurOnMouseDown}>
        <img src={require("../Media/net_logo.png")} alt="Netflix home" />
      </Link>

      {/* {showOptions && (
        <div className="Nav-options">
          <div className="Nav-option">Home</div>
          <div className="Nav-option">My list</div>
        </div>
      )}

      {showOptions && (
        <form className="Nav-search-form" onSubmit={(e) => e.preventDefault()}>
          <img src={require("../Media/search-icon.png")} alt="" />
          <input
            onChange={update}
            onSubmit={update}
            name="searchBar"
            value={searchWord}
            className="Nav-search-input"
            placeholder="Search"
          />
        </form>
      )} */}

      {!hideAvatar && (
        <div
          ref={dropdownRef}
          className={`dropdown${menuOpen ? " dropdown-open" : ""}${
            suppressHover ? " dropdown-nohover" : ""
          }`}
          onBlur={() => {
            // Once focus lands, close if it moved on past the menu (Tab after
            // the last item, Shift+Tab before the button). Focus left on
            // <body> by a click inside the menu keeps it open; clicks outside
            // it are handled by the pointerdown listener.
            if (!menuOpen) return;
            clearTimeout(blurTimer.current);
            blurTimer.current = setTimeout(() => {
              const focused = document.activeElement;
              if (
                focused &&
                focused !== document.body &&
                !dropdownRef.current?.contains(focused)
              ) {
                closeMenu();
              }
            });
          }}
          onMouseLeave={() => setSuppressHover(false)}
        >
          <button
            type="button"
            ref={toggleRef}
            className="btn-reset dropdown-toggle"
            aria-label={`Profile menu, ${activeProfile.name}`}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={(e) => {
              menuOpen ? closeMenu() : setMenuOpen(true);
              // After a mouse click the button lets go of focus, as the
              // avatar image did, so Space still scrolls the page.
              if (isMouseClick(e)) e.currentTarget.blur();
            }}
          >
            <img
              src={require(`../Media/profileLogos/logo${activeProfile.logoNo}.png`)}
              alt=""
              className="avatar"
            />
            <img
              src={require("../Media/dropdown_white.png")}
              alt=""
              className="dropdown-btn"
            />
          </button>

          <div className="dropdown-content-wrapper">
            <div className="dropdown-content" id={menuId} ref={menuRef}>
              <div className="dropdown-content-block">
                <img
                  src={require("../Media/dropdown_white.png")}
                  alt=""
                  className="dropdown-tooltip"
                />
                {allProfiles.map((profile) => (
                  <button
                    type="button"
                    key={profile.uid}
                    className="btn-reset dropdown-span-wrapper"
                    onMouseDown={blurOnMouseDown}
                    // Profiles added or saved in this session have no uid
                    // yet, so match the profile itself first.
                    aria-current={
                      profile === activeProfile ||
                      (profile.uid !== undefined &&
                        profile.uid === activeProfile.uid)
                        ? "true"
                        : undefined
                    }
                    onClick={(e) => {
                      // Render the new name on the menu button before focus
                      // returns to it, so screen readers announce it.
                      flushSync(() => dispatch(setActiveProfile(profile)));
                      closeMenuFromItem(e);
                      navigate("/");
                    }}
                  >
                    <img
                      className="dropdown-span-img"
                      src={require(`../Media/profileLogos/logo${profile.logoNo}.png`)}
                      alt=""
                    />
                    <span>{profile.name}</span>
                  </button>
                ))}
                <button
                  type="button"
                  className="btn-reset dropdown-span-wrapper"
                  onMouseDown={blurOnMouseDown}
                  onClick={(e) => {
                    closeMenuFromItem(e);
                    navigate("/manageProfiles");
                  }}
                >
                  <img
                    className="dropdown-span-img2"
                    src={require("../Media/pencil.png")}
                    alt=""
                  />
                  <span>Manage Profiles</span>
                </button>
              </div>

              <div className="dropdown-content-block">
                <button
                  type="button"
                  className="btn-reset dropdown-span-wrapper"
                  onMouseDown={blurOnMouseDown}
                  onClick={(e) => {
                    closeMenuFromItem(e);
                    navigate("/account");
                  }}
                >
                  <img
                    className="dropdown-span-img2"
                    src={require("../Media/avatar-simple.png")}
                    alt=""
                  />
                  <span>Account</span>
                </button>
              </div>

              <div className="dropdown-content-block">
                <button
                  type="button"
                  className="btn-reset dropdown-span-wrapper"
                  onMouseDown={blurOnMouseDown}
                  onClick={(e) => {
                    closeMenuFromItem(e);
                    // Sign out first: resetting the profile first would show
                    // the profile list for a moment before the sign-in screen.
                    signOut(getAuth()).then(() =>
                      dispatch(resetActiveProfile())
                    );
                  }}
                >
                  <span style={{ margin: "0 auto" }}>Sign out of Netflix</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Nav;
