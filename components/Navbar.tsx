"use client";

import { useTheme } from "next-themes";
import { useEffect, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Menu } from "lucide-react";
import { brandName, menu } from "@/lib/data";
import { Dialog } from "./Controls";
import { Wordmark } from "./Brand";

const subscribe = () => () => {};

export function Toggle() {
  const reduced = useReducedMotion();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const { resolvedTheme, setTheme } = useTheme();
  const night = mounted && resolvedTheme === "dark";
  return (
    <button type="button" className="theme-switch" aria-label={night ? "Switch to day mode" : "Switch to night mode"}
      onClick={() => setTheme(night ? "light" : "dark")}>
      <motion.svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
        transition={{ duration: reduced ? 0 : 0.3 }} initial={false} animate={{ rotate: night ? 90 : 0 }} aria-hidden="true">
        <motion.path transition={{ duration: reduced ? 0 : 0.3 }} initial={false} animate={{ d: night
          ? "M12 7C18.67 7 18.67 17 12 17C5.33 17 5.33 7 12 7Z"
          : "M10 3C6 10 13 18 21 14C16 29 -7 15 10 3Z" }}
          strokeLinejoin="round" />
        <motion.g transition={{ duration: reduced ? 0 : 0.3 }} initial={false} animate={{ opacity: night ? 1 : 0, scale: night ? 1 : 0.6 }} strokeLinecap="round">
          {Array.from({length: 8}, (_, i) => <path key={i} d="M12 1.5V4" transform={`rotate(${i * 45} 12 12)`} />)}
        </motion.g>
      </motion.svg>
    </button>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [hidden, setHidden] = useState(false);
  const [raised, setRaised] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const sections = menu.map(([, id]) => document.getElementById(id)!);
    function update() {
      const y = window.scrollY;
      setRaised(y > 24);
      if (Math.abs(y - last) > 6 || y < 10) {
        setHidden(y > 110 && y > last);
        last = y;
      }
      const section = sections.filter(s => s.getBoundingClientRect().top <= innerHeight * 0.45).pop();
      setActive(section?.id || "home");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const items = menu.map(([name, id]) => (
    <a key={id} href={"#" + id} onClick={() => setOpen(false)}
      aria-current={active === id ? "location" : undefined}>{name}</a>
  ));
  const contact = <a className="contact" href="#contact" onClick={() => setOpen(false)}>Get in Touch <ArrowUpRight size={17} /></a>;
  return (
    <>
      <header className={`navbar ${raised ? "raised" : ""} ${hidden && !open ? "away" : ""}`}>
        <a href="#home" aria-label={`${brandName} home`}><Wordmark /></a>
        <nav aria-label="Main">{items}<a href="/studio">Try-on Studio</a></nav>
        <div className="flex items-center gap-2 lg:gap-5">
          <Toggle />
          {contact}
          <button className="hamburger" aria-expanded={open} aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
        </div>
      </header>
      {open && <Dialog label="Site menu" className="mobile-menu" close={() => setOpen(false)}>
        <Wordmark />
        <nav aria-label="Mobile">{items}<a href="/studio">Try-on Studio</a>{contact}</nav>
        <div className="flex items-center gap-3"><Toggle /> Day / Night</div>
      </Dialog>}
    </>
  );
}
