import React, { useEffect, useId, useRef } from "react";
import { useState } from "react";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "../../Auth/firebase";
import useScreenFocus from "../../useScreenFocus";
import "./SignupScreen.css";

function SignupScreen() {
  const [tooltip, setTooltip] = useState(true);
  const [timeover, setTimeover] = useState(false);
  // The guest-login tooltip shows for the first 3s, while the mouse is over the
  // info button, and while it is toggled open (click, tap or keyboard).
  const [pinned, setPinned] = useState(false);
  const showTooltip = tooltip || pinned;
  const tooltipId = useId();
  const titleId = useId();
  const headingRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  useScreenFocus(headingRef, "Sign In");

  const register = (e) => {
    e.preventDefault();
    if(emailRef.current.value.length!==0 && passwordRef.current.value.length!==0){
      createUserWithEmailAndPassword(
        getAuth(),
        emailRef.current.value,
        passwordRef.current.value
      )
        .then((userCredential) => {
          console.log(userCredential.user);
        })
        .catch((error) => {
          console.dir(error)
          const errorCode = error.code;
          const errorMessage = error.message;
          if(errorCode === 'auth/email-already-in-use'){
            alert("User already exists with the email entered");
          }
          else{
            alert(errorMessage)
          }
        });
    }
    else{
      alert("Please enter Email and Password")
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimeover(true);
      setTooltip(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // While the tooltip shows, Escape hides it, whatever opened it.
  useEffect(() => {
    if (!showTooltip) return;
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setPinned(false);
        setTooltip(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showTooltip]);

  const signIn = (e) => {
    e.preventDefault();
    if(emailRef.current.value.length!==0 && passwordRef.current.value.length!==0){
      signInWithEmailAndPassword(
        getAuth(),
        emailRef.current.value,
        passwordRef.current.value
      )
        .then((userCredential) => {
          console.log("User Info : ", userCredential.user);
        })
        .catch((error) => {
          const errorCode = error.code;
          const errorMessage = error.message;
          if(errorCode === 'auth/user-not-found'){
            alert('User does not exist')
          }
          else{
            alert(errorMessage);
          }
        });
    }
    else{
      alert("Please enter Email and Password")
    }
  };

  function st(bool) {
    if (timeover) {
      if (bool) {
        setTooltip(true);
      } else {
        setTooltip(false);
      }
    }
  }

  // Hover is for the mouse only: on a touch screen a tap toggles the tooltip.
  function hover(e, bool) {
    if (e.pointerType === "mouse") {
      st(bool);
    }
  }

  return (
    <div className="signupScreen">
      <form>
        {/* Named by its text alone, not also by the info button inside it. */}
        <h1 ref={headingRef} tabIndex={-1} aria-labelledby={titleId}>
          <span id={titleId}>Sign In</span>{" "}
          <button
            type="button"
            className="btn-reset signupScreen-info"
            aria-label="Guest login details"
            aria-expanded={showTooltip}
            aria-controls={tooltipId}
            onClick={() => setPinned((prev) => !prev)}
            onBlur={() => setPinned(false)}
            onPointerEnter={(e) => hover(e, true)}
            onPointerLeave={(e) => hover(e, false)}
          >
            &#9432;
          </button>
        </h1>

        {/* Positioned above the heading; it follows the info button in the
            markup so that screen readers reach it next. */}
        <div
          id={tooltipId}
          className={`signupScreen-tooltip ${
            showTooltip && "signupScreen-tooltip-show"
          }`}
          aria-hidden={showTooltip ? undefined : true}
          onPointerEnter={(e) => hover(e, true)}
          onPointerLeave={(e) => hover(e, false)}
        >
          <b>Guest Login?</b>
          <br />
          User: <span className="red">"test@gmail.com"</span>
          <br />
          Password: <span className="red">"test@123"</span>
          <img src={require("../../Media/dropdown_white.png")} alt="" />
        </div>
        <input defaultValue="test@gmail.com" ref={emailRef} type="email" placeholder="Email" />
        <input defaultValue="test@123"  ref={passwordRef} type="password" placeholder="Password" />
        <button type="submit" onClick={signIn}>
          Sign In
        </button>
        <h4>
          <span className="signupScreen-gray">
            Use above credentials to{" "}
            <button
              type="button"
              className="btn-reset signupScreen-link"
              onClick={register}
            >
              Sign up
            </button>
            .
          </span>
        </h4>
      </form>
    </div>
  );
}

export default SignupScreen;
