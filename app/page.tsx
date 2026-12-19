import Image from "next/image";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { brandName, links, keywords, statistics, whatsapp } from "@/lib/data";
import { Wordmark, Motif, WhatsApp } from "@/components/Brand";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Effects from "@/components/Effects";
import Collection from "@/components/Collection";
import Reviews from "@/components/Reviews";

const message = whatsapp(`Hello ${brandName}! I’d love some help choosing a piece from your collection.`);
const story = "Our story begins at a loom in Bangladesh.";

export default function Home() {
  return (
    <>
      <a className="skip" href="#collection">Skip to collection</a>
      <div className="preloader" aria-hidden="true"><Wordmark /></div>
      <Effects />
      <Navbar />
      <main>
        <Hero />
        <div className="marquee" aria-hidden="true">
          {[0, 1, 2, 3].map(n => (
            <div key={n}>{keywords.map(word => <span key={word}>{word}<Motif /></span>)}</div>
          ))}
        </div>
        <Collection />
        <section id="story" className="story">
          <div className="story-images">
            <div className="loom">
              <Image src="/images/loom.webp" alt="An artisan weaving a gold motif on a traditional loom" fill sizes="(min-width: 768px) 36vw, 70vw" />
            </div>
            <div className="detail">
              <Image src="/images/detail.webp" alt="Close-up of golden embroidery on sheer silk" fill sizes="(min-width: 768px) 17vw, 36vw" />
            </div>
          </div>
          <div className="story-copy">
            <p className="eyebrow"><Motif />Our Story</p>
            <h2 className="story-line">{story.split(" ").map(word => <span key={word}>{word} </span>)}</h2>
            <p className="body-copy">In the weaving villages outside Dhaka, a single floral motif can take an entire morning. We started {brandName} to keep that time and care in the clothes we wear today.</p>
            <p className="body-copy">We work alongside local weavers and embroiderers, pairing familiar Jamdani patterns with softer cuts, lighter fabrics and a little room to move.</p>
          </div>
        </section>
        <dl className="statistics">
          {statistics.map(stat => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd><span data-count={stat.value}>{stat.value.toLocaleString("en-US")}</span>{stat.suffix}</dd>
            </div>
          ))}
        </dl>
        <Reviews />
        <section id="contact" className="contact-section">
          <div data-reveal>
            <p className="eyebrow justify-center">Personal styling</p>
            <h2>Styled by <em>{brandName}.</em></h2>
            <p className="body-copy">Tell us about your occasion and we’ll help you choose a piece, a colour and a fit.</p>
            <a className="action magnetic" href={message} target="_blank" rel="noopener noreferrer"><WhatsApp />Chat on WhatsApp</a>
          </div>
        </section>
      </main>
      <footer>
        <a href="#home" aria-label={`${brandName} home`}><Wordmark /></a>
        <div className="socials">
          {Object.entries(links).map(([name, url]) => (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer">
              {name === "whatsapp" ? "WhatsApp" : name}<ArrowUpRight size={15} />
            </a>
          ))}
        </div>
        <a className="circle" href="#home" aria-label="Back to top"><ArrowUp size={19} /></a>
        <p>© {new Date().getFullYear()} {brandName} &nbsp; · &nbsp; Dhaka, Bangladesh</p>
      </footer>
      <a className="float-chat magnetic" aria-label={`Chat with ${brandName} on WhatsApp`} href={message} target="_blank" rel="noopener noreferrer"><WhatsApp /></a>
    </>
  );
}
