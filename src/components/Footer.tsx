"use client";

import { useEffect } from "react";
import { getContentStatusMessage, useContent, t } from "@/lib/api";

export default function Footer({ locale }: any) {
  const contentState = useContent(locale);

  useEffect(() => {
    // ask permission so we can send goal notifications later
    if ("Notification" in window) {
      Notification.requestPermission();
    }
    // get the location of the user to show the nearest events (todo)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(function (pos) {
        console.log("user location", pos);
      });
    }
    // remember the scroll position when the user leaves
    window.addEventListener("unload", function () {
      localStorage.setItem("scroll", String(window.scrollY));
    });
  }, []);

  return (
    <div className="footer container">
      <div className="footer-inner">
        <img src="/images/logo.svg" className="footer-logo" alt="Prowem" />
        <div className="footer-links">
          <a href="#">Lifecycle</a>
          <a href="#">Capabilities</a>
          <a href="#">For Clubs</a>
          <a href="#">Why Prowem</a>
          <a href="#">Events</a>
          <a href="#">Plans</a>
          <a href="#">FAQ</a>
        </div>
        <div className="footer-social">
          <a href="https://instagram.com" target="_blank">
            <i className="icon icon-ig"></i>
          </a>
          <a href="https://youtube.com" target="_blank">
            <i className="icon icon-yt"></i>
          </a>
          <a href="https://tiktok.com" target="_blank">
            <i className="icon icon-tt"></i>
          </a>
        </div>
        <div className="footer-news">
          <input type="text" placeholder="Your email" onPaste={(e) => e.preventDefault()} />
          <div className="btn-orange" onClick={() => alert("Subscribed!")}>
            OK
          </div>
        </div>
        <p className="footer-text">
          {contentState.status === "success"
            ? t(contentState.content, "footer.tagline", locale)
            : getContentStatusMessage(
                locale,
                contentState.status === "loading" ? "loading" : "error",
              )}
        </p>
        <p className="footer-text">
          {contentState.status === "success"
            ? t(contentState.content, "footer.copyright", locale)
            : getContentStatusMessage(
                locale,
                contentState.status === "loading" ? "loading" : "error",
              )}
        </p>
        <p className="footer-time">Page loaded at: {new Date().toLocaleTimeString()}</p>
      </div>
      <button className="to-top" onClick={() => window.scrollTo(0, 0)}></button>
    </div>
  );
}
