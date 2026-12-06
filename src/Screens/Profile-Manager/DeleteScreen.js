import React, { useEffect, useRef } from "react";
import { doc, deleteDoc } from "firebase/firestore";
import db from "../../Auth/firebase";
import "./DeleteScreen.css";

function DeleteScreen({
  setDeleteAccount,
  logoNo,
  user,
  editProfile,
  dispatch,
  setAllProfiles,
  allprofiles,
  editCancel,
}) {
  const headingRef = useRef(null);

  // Start on the question rather than on a button.
  useEffect(() => {
    headingRef.current.focus();
  }, []);

  function handleDelete(e) {
    (async () => {
      var a = allprofiles;
      a = a.filter((profile) => {
        return profile.uid !== editProfile.uid;
      });
      dispatch(setAllProfiles(a));

      const docRef = doc(
        db,
        `customers/${user.uid}/allProfiles/`,
        editProfile.uid
      );
      deleteDoc(docRef);
    })().catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      alert(errorCode + errorMessage);
    });
    setDeleteAccount(false);
    editCancel(e);
  }

  return (
    <div className="profileScreen-box-2">
      <h1 ref={headingRef} tabIndex={-1} className="profileScreen-title-2">
        Delete Profile?
      </h1>

      <div className="profileScreen-info">
        <div className="profileScreen-avatar">
          <img
            src={require(`../../Media/profileLogos/logo${logoNo}.png`)}
            alt=""
          />
        </div>
        <div className="deleteScreen-warning">
          This profile's history - including My List - will be gone forever, and
          you won't be able to access it again.
        </div>
      </div>
      <span className="button-wrapper">
        <button
          type="button"
          onClick={() => setDeleteAccount(false)}
          className="btn-reset profileScreen-button profileScreen-button-2"
        >
          Keep Profile
        </button>

        <button
          type="button"
          onClick={handleDelete}
          className="btn-reset profileScreen-button"
        >
          Delete Profile
        </button>
      </span>
    </div>
  );
}

export default DeleteScreen;
