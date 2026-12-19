"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { Plus } from "lucide-react";
import { brandName, price, products, whatsapp, type Product } from "@/lib/data";
import { WhatsApp } from "./Brand";
import { Arrows, Dialog } from "./Controls";

function ProductDialog({ item, close }: { item: Product; close: () => void }) {
  const [size, setSize] = useState(item.sizes.length === 1 ? item.sizes[0] : "M");
  const text = `Hello ${brandName}! I would like to order the ${item.name}, size: ${size} (${price(item.price)}). Is it available?`;
  return (
    <Dialog label={item.name} close={close} className="quick">
      <div className="relative quick-photo">
        <Image fill src={`/images/${item.image}.webp`} alt={item.alt} sizes="(min-width: 768px) 450px, 90vw" quality={85} />
      </div>
      <div className="details">
        <p className="eyebrow">The {brandName} Collection</p>
        <h3>{item.name}</h3>
        <p className="font-semibold">{price(item.price)}</p>
        <p className="text-muted text-sm leading-6 my-5">{item.description}</p>
        <fieldset>
          <legend className="text-sm font-bold mb-3">Select size</legend>
          <div className="flex flex-wrap gap-2">
            {item.sizes.map(s => <button type="button" key={s} aria-pressed={s === size}
              onClick={() => setSize(s)}>{s}</button>)}
          </div>
        </fieldset>
        <a href={whatsapp(text)} target="_blank" rel="noopener noreferrer" className="action mt-7">
          <WhatsApp />Order on WhatsApp
        </a>
      </div>
    </Dialog>
  );
}

function tilt(event: PointerEvent<HTMLButtonElement>) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  card.style.setProperty("--rx", (0.5 - (event.clientY - rect.top) / rect.height) * 6 + "deg");
  card.style.setProperty("--ry", ((event.clientX - rect.left) / rect.width - 0.5) * 7 + "deg");
}

export default function Collection() {
  const row = useRef<HTMLDivElement>(null);
  const [item, setItem] = useState<Product>();
  const [edge, setEdge] = useState({ first: true, last: false });

  function move(step: number) {
    const el = row.current!;
    const width = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
    const offset = Math.min(el.scrollWidth - el.clientWidth, Math.max(0, el.scrollLeft + step * width));
    if (el.dataset.pinned) {
      window.dispatchEvent(new CustomEvent("collection-move", { detail: offset }));
    } else {
      el.scrollTo({ left: offset, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  }

  return (
    <section id="collection" aria-labelledby="collection-title">
      <div className="collection-pin">
        <div className="collection-heading">
          <div>
            <p className="eyebrow">The {brandName} Edit</p>
            <h2 id="collection-title">Featured <em>Collection</em></h2>
          </div>
          <Arrows name="product" move={move} {...edge} />
        </div>
        <div className="rail" ref={row} onScroll={event => {
          const el = event.currentTarget;
          const first = el.scrollLeft < 2, last = el.scrollWidth - el.clientWidth - el.scrollLeft < 2;
          if (first !== edge.first || last !== edge.last) setEdge({ first, last });
        }}>
          {products.map((product, i) => (
            <button type="button" className="card" key={product.image} aria-haspopup="dialog"
              onPointerMove={tilt} onPointerLeave={event => event.currentTarget.removeAttribute("style")}
              onFocus={event => {
                const el = row.current!;
                if (el.dataset.pinned && event.currentTarget.matches(":focus-visible")) {
                  const offset = event.currentTarget.offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
                  window.dispatchEvent(new CustomEvent("collection-move", { detail: offset }));
                }
              }}
              onClick={() => setItem(product)}>
              <span className="photo">
                <Image src={`/images/${product.image}.webp`} fill alt={product.alt} quality={85}
                  sizes="(max-width: 767px) 78vw, (max-width: 1023px) 42vw, 30vw" />
                <span className="view"><Plus size={19} /><span className="sr-only">Quick view</span></span>
              </span>
              <span className="card-title"><span>{product.name}</span><span>{price(product.price)}</span></span>
              <span className="sr-only">Product {i + 1} of {products.length}</span>
            </button>
          ))}
        </div>
      </div>
      {item && <ProductDialog item={item} close={() => setItem(undefined)} />}
    </section>
  );
}
