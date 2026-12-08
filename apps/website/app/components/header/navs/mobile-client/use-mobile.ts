import { useEffect, useRef, useState } from "react";

export default function useMobile() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const containerRef = useRef(null);

  const close = () => {
    setIsOpen(false);
    setActiveSection(null);
  };

  useEffect(() => {
    // Effect is needed to subscribe to the browser's back and forward buttons while the menu is open.
    if (!isOpen) return;

    const closeOnHistoryChange = () => {
      setIsOpen(false);
      setActiveSection(null);
    };
    window.addEventListener("popstate", closeOnHistoryChange);

    return () => {
      window.removeEventListener("popstate", closeOnHistoryChange);
    };
  }, [isOpen]);

  return { isOpen, setIsOpen, activeSection, setActiveSection, close, containerRef } as const;
}
