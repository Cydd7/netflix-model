import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import Nav from "../../Components/Nav";
import { selectUser } from "../../Features/userSlice";
import useScreenFocus from "../../useScreenFocus";
import PlanScreen from "./PlanScreen";
import "./AccountScreen.css";
import { selectAllProfiles } from "../../Features/allProfilesSlice";
import {
  collection,
  query,
  where,
  doc,
  getDocs,
  getDoc,
} from "firebase/firestore";
import db from "../../Auth/firebase";

// Logs a failed read. Signing out closes Account while its reads may still
// be pending, and Firestore then refuses them ("Missing or insufficient
// permissions"). Those refusals are expected, so they aren't logged once
// Account has closed. Every other error is logged.
function logReadError(closed, message, error) {
  if (closed && error?.code === "permission-denied") return;
  console.error(message, error);
}

function AccountScreen() {
  const user = useSelector(selectUser);
  const allProfiles = useSelector(selectAllProfiles);
  const [subscription, setSubscription] = useState(null);
  // The plans wait for the subscription, so that the current plan's button
  // doesn't turn from "Subscribe" into the disabled "Current Package" (and
  // drop keyboard focus) a moment after it appears.
  const [subscriptionLoaded, setSubscriptionLoaded] = useState(false);
  const [products, setProducts] = useState([]);
  const headingRef = useRef(null);
  useScreenFocus(headingRef, "Account");

  const since = new Date(subscription?.current_period_start * 1000);

  // Results that arrive after Account has closed are dropped. If the
  // subscription can't be read, the error is logged and the plans still
  // appear.
  useEffect(() => {
    let ignore = false;

    getDoc(doc(db, "customers", user.uid))
      .then((customer) =>
        // Show the active/trialing subscription, not a canceled one.
        getDocs(
          query(
            collection(customer.ref, "subscriptions"),
            where("status", "in", ["trialing", "active"])
          )
        )
      )
      .then((ss) => {
        if (ignore) return;
        // As before, a subscription that can't be read doesn't stop the
        // ones after it.
        ss.forEach((subscription) => {
          try {
            setSubscription({
              role: subscription.data().role,
              current_period_end:
                subscription.data().current_period_end.seconds,
              current_period_start:
                subscription.data().current_period_start.seconds,
            });
          } catch (error) {
            console.error("Couldn't read a subscription:", error);
          }
        });
      })
      .catch((error) =>
        logReadError(ignore, "Couldn't load the subscription:", error)
      )
      .finally(() => {
        if (!ignore) setSubscriptionLoaded(true);
      });

    return () => {
      ignore = true;
    };
  }, [user.uid]);

  console.log("subs ", subscription);

  // The plans are shown once every price read has finished, as Subscribe
  // needs the price. A plan whose price can't be read is still shown, as
  // before, and the error is logged. As above, results that arrive after
  // Account has closed are dropped.
  useEffect(() => {
    let ignore = false;
    const q = query(collection(db, "products"), where("active", "==", true));

    getDocs(q)
      .then((qs) =>
        Promise.all(
          qs.docs.map(async (productDoc) => {
            const product = productDoc.data();
            try {
              const priceSnap = await getDocs(
                collection(productDoc.ref, "prices")
              );
              priceSnap.docs.forEach((price) => {
                product.prices = {
                  priceId: price.id,
                  priceData: price.data(),
                };
              });
            } catch (error) {
              logReadError(
                ignore,
                `Couldn't load the price of ${productDoc.id}:`,
                error
              );
            }
            return [productDoc.id, product];
          })
        )
      )
      .then((entries) => {
        if (!ignore) setProducts(Object.fromEntries(entries));
      })
      .catch((error) =>
        logReadError(ignore, "Couldn't load the plans:", error)
      );

    return () => {
      ignore = true;
    };
  }, []);

  console.log("pro: ", products);

  return (
    <div className="AccountScreen">
      <Nav black />
      <div className="AccountScreen-header">
        <h1 ref={headingRef} tabIndex={-1}>
          Account
        </h1>
        <img src={require("../../Media/membersince.png")} alt="" />
        {subscription && (
          <p>
            Member since {since.toLocaleString("default", { month: "long" })}{" "}
            {since.getFullYear()}
          </p>
        )}
      </div>
      <div className="AccountScreen-body">
        <div className="AccountScreen-block">
          <div className="AccountScreen-block-title">MEMBERSHIP & BILLING</div>
          <div className="AccountScreen-block-info AccountScreen-mail">
            {user.email}
          </div>
        </div>
        <div className="AccountScreen-block">
          <div className="AccountScreen-block-title">PLAN DETAILS</div>

          <div className="AccountScreen-block-info">
            <div className="AccountScreen-plans">
              <PlanScreen
                subscription={subscription}
                products={subscriptionLoaded ? products : []}
              />
            </div>
          </div>
        </div>
        <div className="AccountScreen-block">
          <div className="AccountScreen-block-title">PROFILES</div>

          <div className="AccountScreen-block-info">
            {allProfiles.map((profile) => (
              <div className="AccountScreen-profiles-wrapper">
                <img
                  className="AccountScreen-profiles-img"
                  src={require(`../../Media/profileLogos/logo${profile.logoNo}.png`)}
                  alt=""
                />
                <span key={profile.uid}>{profile.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AccountScreen;
