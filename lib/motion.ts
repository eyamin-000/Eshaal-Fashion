import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export function start() {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ anchors: true, autoRaf: true, lerp: 0.11 });
  lenis.on("scroll", ScrollTrigger.update);
  const lock = () => {
    if (document.querySelector("dialog[open]")) lenis.stop();
    else lenis.start();
  };
  const observer = new MutationObserver(lock);
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open"] });
  lock();

  const media = gsap.matchMedia();
  media.add("(min-width: 1024px) and (min-height: 620px) and (pointer: fine)", () => {
    const rail = document.querySelector<HTMLElement>(".rail")!;
    const distance = () => rail.scrollWidth - rail.clientWidth;
    rail.dataset.pinned = "true";
    const pin = ScrollTrigger.create({
      trigger: ".collection-pin",
      start: "top top",
      pin: true,
      end: () => "+=" + distance(),
      invalidateOnRefresh: true,
      onUpdate: self => { rail.scrollLeft = self.progress * distance(); },
    });
    function slide(event: Event) {
      const offset = (event as CustomEvent<number>).detail;
      lenis.scrollTo(pin.start + Math.min(distance(), offset), { duration: 0.65 });
    }
    window.addEventListener("collection-move", slide);
    return () => {
      delete rail.dataset.pinned;
      window.removeEventListener("collection-move", slide);
    };
  });

  const context = gsap.context(() => {
    gsap.from(".story-line span", {
      opacity: (_, word: HTMLElement) => word.matches(':last-child') ? 0.87 : 0.56, stagger: 0.12,
      scrollTrigger: { trigger: ".story-line", start: "top 88%", end: "bottom 60%", scrub: true },
    });
    gsap.fromTo(".loom", { yPercent: -6 }, {
      yPercent: 6, ease: "none",
      scrollTrigger: { trigger: "#story", scrub: true, start: "top bottom", end: "bottom top" },
    });
    gsap.fromTo(".detail", { yPercent: 14 }, {
      yPercent: -12, ease: "none",
      scrollTrigger: { trigger: "#story", scrub: true, start: "top bottom", end: "bottom top" },
    });
    gsap.utils.toArray<HTMLElement>("[data-count]").forEach(element => {
      const value = Number(element.dataset.count);
      const counter = { n: 0 };
      gsap.to(counter, {
        n: value, duration: 1.55, ease: "power3.out",
        scrollTrigger: { trigger: element, start: "top 93%", once: true },
        onUpdate: () => { element.textContent = Math.round(counter.n).toLocaleString("en-US"); },
        onInterrupt: () => { element.textContent = value.toLocaleString("en-US"); },
      });
    });
    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach(element => {
      gsap.from(element, { y: 28, opacity: 0, duration: 0.86, ease: "power2.out",
        scrollTrigger: { trigger: element, start: "top 94%", once: true } });
    });
  });
  ScrollTrigger.refresh();
  return () => {
    observer.disconnect();
    context.revert();
    media.revert();
    lenis.destroy();
  };
}
