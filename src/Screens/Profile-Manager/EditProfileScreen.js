import { doc, setDoc } from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  selectAllProfiles,
  setAllProfiles,
} from "../../Features/allProfilesSlice";
import { selectUser } from "../../Features/userSlice";
import db from "../../Auth/firebase";
import { isMouseClick } from "../../pointer";
import DeleteScreen from "./DeleteScreen";
import EditAvatarScreen from "./EditAvatarScreen";
import "./EditProfileScreen.css";

function EditProfileScreen({ editCancel, editProfile, focusName }) {
  const user = useSelector(selectUser);
  const allprofiles = useSelector(selectAllProfiles);
  const dispatch = useDispatch();

  const [name, setName] = useState(editProfile.name);
  const [logoNo, setLogoNo] = useState(editProfile.logoNo);
  const [editAvatar, setEditAvatar] = useState(false);
  const [deleteAccount, setDeleteAccount] = useState(false);
  const headingRef = useRef(null);
  const nameRef = useRef(null);
  const avatarButtonRef = useRef(null);
  const deleteButtonRef = useRef(null);
  // Where focus goes when the avatar picker or the delete confirmation closes.
  const returnFocusTo = useRef(null);

  // When the form opens, focus the name field after a click or tap, as
  // before, or the heading after the keyboard, so Tab starts at the top.
  // When the avatar picker or the delete confirmation closes, focus the
  // button that opened it, or the name field, as before, if that button was
  // clicked with the mouse (so Enter doesn't open it again).
  useEffect(() => {
    if (editAvatar || deleteAccount) return;
    const target = returnFocusTo.current || (focusName ? nameRef : headingRef);
    target.current?.focus();
  }, [editAvatar, deleteAccount, focusName]);

  function handleUpdate(e) {
    const name = e.target.value;
    setName(name);
  }

  function saveEdit(e) {
    (async () => {
      const payload = { name: name, logoNo: logoNo };
      var a = allprofiles;
      a = a.filter((profile) => {
        return profile.uid !== editProfile.uid;
      });
      a = [...a, payload];
      dispatch(setAllProfiles(a));

      const docRef = doc(
        db,
        `customers/${user.uid}/allProfiles`,
        editProfile.uid
      );
      setDoc(docRef, payload);
    })();

    // .catch((error) => {
    //   const errorCode = error.code;
    //   const errorMessage = error.message;
    //   alert(errorCode + errorMessage);
    // });
    editCancel(e);
  }

  return editAvatar ? (
    <EditAvatarScreen setEditAvatar={setEditAvatar} setLogoNo={setLogoNo} />
  ) : deleteAccount ? (
    <DeleteScreen
      setDeleteAccount={setDeleteAccount}
      logoNo={logoNo}
      user={user}
      editProfile={editProfile}
      dispatch={dispatch}
      setAllProfiles={setAllProfiles}
      allprofiles={allprofiles}
      editCancel={editCancel}
    />
  ) : (
    <div className="profileScreen-box-2">
      <h1 ref={headingRef} tabIndex={-1} className="profileScreen-title-2">
        Edit Profile
      </h1>

      <div className="profileScreen-info">
        <div className="profileScreen-avatar">
          <img
            src={require(`../../Media/profileLogos/logo${logoNo}.png`)}
            alt=""
          />
          <button
            type="button"
            ref={avatarButtonRef}
            onClick={(e) => {
              returnFocusTo.current = isMouseClick(e) ? nameRef : avatarButtonRef;
              setEditAvatar(true);
            }}
            className="btn-reset editProfileScreen-darkcircle"
            aria-label="Change avatar"
          >
            <img
              className="editProfileScreen-pencil"
              src={require("../../Media/pencil.png")}
              alt=""
            />
          </button>
        </div>
        <input
          ref={nameRef}
          onSubmit={saveEdit}
          onChange={handleUpdate}
          className="enter-name"
          type="text"
          value={name}
          placeholder={editProfile.name}
          aria-label="Profile name"
        />
      </div>
      <span className="button-wrapper">
        <button
          type="button"
          onClick={saveEdit}
          className="btn-reset profileScreen-button profileScreen-button-2"
        >
          Save
        </button>
        <button
          type="button"
          onClick={editCancel}
          className="btn-reset profileScreen-button"
        >
          Cancel
        </button>
        <button
          type="button"
          ref={deleteButtonRef}
          onClick={(e) => {
            returnFocusTo.current = isMouseClick(e) ? nameRef : deleteButtonRef;
            setDeleteAccount(true);
          }}
          className="btn-reset profileScreen-button"
        >
          Delete Profile
        </button>
      </span>
    </div>
  );
}

export default EditProfileScreen;
