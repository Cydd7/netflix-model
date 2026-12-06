import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useMatch, useNavigate } from "react-router";
import {
  selectActiveProfile,
  setActiveProfile,
} from "../../Features/activeProfileSlice";
import { selectAllProfiles } from "../../Features/allProfilesSlice";
import Nav from "../../Components/Nav";
import { isMouseClick } from "../../pointer";
import useScreenFocus from "../../useScreenFocus";
import AddProfileScreen from "./AddProfileScreen";
import EditProfileScreen from "./EditProfileScreen";
import "./ProfileScreen.css";

function ProfileScreen({ edit: editRoute }) {
  const allProfiles = useSelector(selectAllProfiles);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  // Until a profile is active, App.js renders this screen outside its routes,
  // so /manageProfiles isn't routed yet: take manage mode from the URL too.
  const manageUrl = useMatch("/manageProfiles");
  const edit = editRoute || !!manageUrl;

  const [addProfile, setAddProfile] = useState(false);
  const [editProfile, setEditProfile] = useState(null);
  // Whether Edit was opened with a click or tap rather than the keyboard.
  const [editByPointer, setEditByPointer] = useState(false);
  // What opened Add or Edit: "add" or the profile. (Profiles added or saved
  // in this session have no uid yet, so match the profile itself.)
  const [opener, setOpener] = useState(null);
  // False when Add or Edit was closed with a mouse click.
  const returnFocus = useRef(true);
  const headingRef = useRef(null);
  const openerRef = useRef(null);

  // Arriving from another screen focuses the heading (see useScreenFocus).
  useScreenFocus(headingRef, edit ? "Manage Profiles" : "Who's watching?");

  // When Add or Edit closes, focus the tile that opened it, or the heading if
  // that profile is gone. After a mouse click on Cancel focus goes nowhere, as
  // before, so Enter doesn't open the form again.
  useEffect(() => {
    if (!opener || addProfile || editProfile || !returnFocus.current) return;
    (openerRef.current || headingRef.current)?.focus();
  }, [opener, addProfile, editProfile]);

  // Until a profile is active this screen stays mounted at every URL, so close
  // Add or Edit when the URL changes (the logo, or Back and Forward). Focus
  // stays where the user put it, for example on the logo.
  const { pathname } = useLocation();
  const activeProfile = useSelector(selectActiveProfile);
  useEffect(() => {
    if (activeProfile) return;
    returnFocus.current = false;
    setAddProfile(false);
    setEditProfile(null);
  }, [pathname, activeProfile]);

  function add() {
    returnFocus.current = true;
    setOpener("add");
    setAddProfile(true);
  }
  function cancel(e) {
    returnFocus.current = !isMouseClick(e);
    setAddProfile(false);
  }
  function editCancel(e) {
    returnFocus.current = !isMouseClick(e);
    setEditProfile(null);
  }
  function editSet(profile, byPointer) {
    returnFocus.current = true;
    setOpener(profile);
    setEditByPointer(byPointer);
    setEditProfile(profile);
  }

  // console.log(allProfiles);

  return (
    <div>
      <Nav hideAvatar />
      <div className="profileScreen-wrapper">
        <div className="profileScreen-body-wrapper">
          {addProfile ? (
            <AddProfileScreen cancel={cancel} />
          ) : editProfile ? (
            <EditProfileScreen
              editCancel={editCancel}
              editProfile={editProfile}
              focusName={editByPointer}
            />
          ) : (
            <div className="profileScreen-box">
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="profileScreen-title"
              >
                {edit ? "Manage Profiles:" : "Who's watching?"}
              </h1>
              <div className="profileScreen-profiles">
                {allProfiles.map((profile) => {
                  // console.log("profile: ", profile);
                  return (
                    <div key={profile.uid} className="profileScreen-profile">
                      <button
                        type="button"
                        ref={opener === profile ? openerRef : null}
                        onClick={(e) => {
                          if (edit) {
                            // detail is 0 when Enter or Space clicked it.
                            editSet(profile, e.detail > 0);
                          } else {
                            dispatch(setActiveProfile(profile));
                            navigate("/");
                          }
                        }}
                        className="btn-reset profileScreen-avatar-logo"
                        aria-label={
                          edit ? `Edit ${profile.name}` : profile.name
                        }
                      >
                        <img
                          src={require(`../../Media/profileLogos/logo${profile.logoNo}.png`)}
                          alt=""
                        ></img>
                        <span
                          className={`profileScreen-avatar-selected ${
                            edit && "profileScreen-avatar-selected-dark"
                          }`}
                        >
                          {edit && (
                            <img
                              src={require("../../Media/pencil.png")}
                              alt=""
                            />
                          )}
                        </span>
                      </button>
                      {/* Screen readers get the name from the button above. */}
                      <div aria-hidden="true">{profile.name}</div>
                    </div>
                  );
                })}

                <div className="profileScreen-profile">
                  <button
                    type="button"
                    ref={opener === "add" ? openerRef : null}
                    onClick={add}
                    className="btn-reset add-profile"
                    aria-label="Add Profile"
                  >
                    <img src={require("../../Media/add-icon.png")} alt=""></img>
                  </button>
                  <div aria-hidden="true">Add Profile</div>
                </div>
              </div>
              {/* Done and Manage Profiles are one button, so after a mouse
                  click it lets go of focus, as before; otherwise Space or
                  Enter would switch straight back. The keyboard keeps it. */}
              <button
                type="button"
                onClick={(e) => {
                  if (isMouseClick(e)) e.currentTarget.blur();
                  edit ? navigate("/profile") : navigate("/manageProfiles");
                }}
                className={`btn-reset profileScreen-button ${
                  edit && "profileScreen-button-2"
                }`}
              >
                {edit ? "Done" : "Manage Profiles"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfileScreen;
