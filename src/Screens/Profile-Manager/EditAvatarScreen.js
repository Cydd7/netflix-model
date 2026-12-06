import React, { useEffect, useRef } from "react";
import "./EditAvatarScreen.css";

function EditAvatarScreen({ setEditAvatar, setLogoNo }) {
  const logosIterator = [...Array(22).keys()].slice(1, 22);
  const headingRef = useRef(null);

  // Focus the (visually hidden) heading, so Tab goes on to the first avatar.
  useEffect(() => {
    headingRef.current.focus();
  }, []);

  return (
    <div className="editProfileScreen-avatars-box">
      <h1 ref={headingRef} tabIndex={-1} className="visually-hidden">
        Choose an avatar
      </h1>
      {logosIterator.map((i) => (
        <button
          type="button"
          key={i}
          onClick={() => {
            setLogoNo(i);
            setEditAvatar(false);
          }}
          className="btn-reset profileScreen-avatar-logo"
          aria-label={`Avatar ${i}`}
        >
          <img
            src={require(`../../Media/profileLogos/logo${i}.png`)}
            alt=""
          ></img>
          <span className="profileScreen-avatar-selected"></span>
        </button>
      ))}
      <button
        type="button"
        onClick={() => {
          setEditAvatar(false);
        }}
        className="btn-reset profileScreen-button profileScreen-button-2 profileScreen-button-3"
      >
        Cancel
      </button>
    </div>
  );
}

export default EditAvatarScreen;
