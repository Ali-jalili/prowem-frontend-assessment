/** @format */

"use client";

import { ReactNode, useEffect, useState } from "react";

type MobileMenuProps = {
  children: ReactNode;
};

export default function MobileMenu({ children }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  return (
    <div className={isOpen ? "mobile-menu mobile-menu-open" : "mobile-menu"}>
      <button
        type="button"
        className="burger"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        aria-controls="primary-navigation"
        onClick={() => setIsOpen((open) => !open)}
      >
        <span aria-hidden="true">{isOpen ? "✕" : "☰"}</span>
      </button>
      <div
        className="mobile-menu-panel"
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) {
            setIsOpen(false);
          }
        }}
      >
        {children}
      </div>
    </div>
  );
}
