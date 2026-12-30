"use client";

import Image from "next/image";
import { useState } from "react";

const projects = [
  { name: "Maison Verre", type: "Glass shop", pigment: "PO20 Cadmium orange", color: "#e2661c", image: "/media/prints/fieldnotes.png", copy: "A glass shop shaped around the quiet confidence of one perfect object." },
  { name: "Fieldnotes", type: "Sea journal", pigment: "PG7 Phthalo green", color: "#0e5e50", image: "/media/prints/fieldnotes.png", copy: "An Atlantic journal turning swell and wind readings into one sentence for the walk to the beach." },
  { name: "Halden", type: "Watch shop", pigment: "PBk10 Graphite", color: "#4a4b4d", image: "/media/prints/halden.png", copy: "A precise, tactile shop for a watchmaker who believes restraint is a form of generosity." },
  { name: "Stillness Atlas", type: "Sound map", pigment: "PBr7 Burnt sienna", color: "#8a3a1e", image: "/media/prints/atlas.png", copy: "A map of quiet places in the Scottish hills, drawn around the listening point." },
  { name: "Mistral", type: "Installation", pigment: "PB35 Cerulean", color: "#2a73b0", image: "/media/prints/orbital.png", copy: "A room in Marseille where wind becomes threads of blue light crossing three walls." },
];

const assetPath = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;

function Arrow() { return <span aria-hidden="true" className="text-xl transition-transform group-hover:translate-x-1">↗</span>; }

export default function Home() {
  const [selected, setSelected] = useState(1);
  const [wind, setWind] = useState(9);
  const project = projects[selected];

  return (
    <main className="paper-grain overflow-hidden">
      <header className="fixed inset-x-0 top-0 z-20 flex items-start justify-between px-5 pt-5 mix-blend-multiply md:px-10">
        <a href="#top" className="font-mono text-[11px] uppercase tracking-[.18em]">Elio Marchetti<br /><span className="text-stone-500">Designer / Paris</span></a>
        <nav className="flex gap-5 font-mono text-[11px] uppercase tracking-[.12em] text-stone-600 md:gap-8">
          <a className="underline-link" href="#work">Work</a><a className="underline-link" href="#about">About</a><a className="underline-link" href="#contact">Contact</a>
        </nav>
      </header>

      <section id="top" className="relative min-h-[780px] px-5 pb-24 pt-36 md:min-h-screen md:px-10 md:pt-40">
        <div className="absolute right-[10%] top-[18%] h-[min(43vw,530px)] w-[min(43vw,530px)] rounded-full bg-[#191b1d] shadow-[0_0_100px_20px_rgba(212,71,29,.12)]" />
        <div className="absolute right-[20%] top-[25%] h-[min(25vw,300px)] w-[min(25vw,300px)] rounded-full bg-[#302e2a] blur-[2px]" />
        <div className="relative z-10 max-w-[980px]">
          <p className="font-mono text-[11px] uppercase tracking-[.2em] text-stone-500">Independent designer & creative developer</p>
          <h1 className="font-display mt-12 text-[clamp(5rem,17vw,15rem)] leading-[.76] text-[#211d18]">Elio<br /><span className="ml-[10vw]">Marchetti</span></h1>
          <p className="ml-auto mt-14 max-w-xs text-lg leading-relaxed text-stone-600 md:mr-[10%] md:mt-20">I design and build websites for people who make things by hand. Sometimes the weather gets in.</p>
        </div>
        <a href="#hello" className="group absolute bottom-10 left-5 flex items-center gap-3 font-mono text-xs uppercase tracking-[.16em] md:left-10"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d4471d] text-white transition-transform group-hover:scale-110">↓</span> Begin the walk</a>
      </section>

      <section id="hello" className="grid gap-10 border-t border-black/10 px-5 py-28 md:grid-cols-12 md:px-10 md:py-44">
        <p className="font-mono text-[11px] uppercase tracking-[.18em] text-stone-500 md:col-span-3">A small hello</p>
        <div className="md:col-span-8"><h2 className="font-display text-5xl leading-[.96] md:text-8xl">Every <em>website</em><br />starts on <strong className="text-[#d4471d]">paper.</strong></h2><p className="mt-10 max-w-md text-lg leading-relaxed text-stone-600">I learned to paint before I wrote code. The work still begins with a line, a colour, and a little room to notice what happens next.</p></div>
      </section>

      <section id="work" className="bg-[#1d2022] px-5 py-24 text-[#e9e5db] md:px-10 md:py-36">
        <div className="mb-16 flex items-end justify-between gap-8"><div><p className="font-mono text-[11px] uppercase tracking-[.18em] text-[#aba79e]">Selected work / 01—05</p><h2 className="font-display mt-5 text-6xl leading-[.86] md:text-9xl">Five projects<br /><em className="text-[#ffbe3b]">five pigments.</em></h2></div><span className="hidden max-w-[190px] text-sm leading-relaxed text-[#aba79e] md:block">Digital spaces for people who care about the material world.</span></div>
        <div className="grid gap-8 lg:grid-cols-[.62fr_1.38fr]">
          <div className="flex flex-col border-t border-white/15">
            {projects.map((item, index) => <button key={item.name} onClick={() => setSelected(index)} className={`group flex items-center justify-between border-b border-white/15 py-5 text-left transition-colors ${index === selected ? "text-white" : "text-[#85847f] hover:text-white"}`}><span><span className="mb-1 block font-mono text-[10px] uppercase tracking-[.14em]" style={{ color: index === selected ? item.color : undefined }}>{item.pigment}</span><span className="font-display text-3xl md:text-4xl">{item.name}</span></span><Arrow /></button>)}
          </div>
          <article className="grid gap-6 md:grid-cols-[1.2fr_.8fr] md:items-end">
            <div className="relative aspect-[1.15] overflow-hidden bg-[#ddd3c3]"><Image src={assetPath(project.image)} alt={`${project.name} project print`} fill sizes="(max-width: 768px) 100vw, 60vw" className="object-cover transition-transform duration-700 hover:scale-105" priority={selected === 0} /></div>
            <div className="pb-2"><p className="font-mono text-[11px] uppercase tracking-[.15em]" style={{ color: project.color }}>{project.type}</p><h3 className="font-display mt-4 text-5xl leading-[.9]">{project.name}</h3><p className="mt-6 leading-relaxed text-[#aba79e]">{project.copy}</p><button className="group mt-8 flex items-center gap-3 border-b border-[#aba79e] pb-2 font-mono text-xs uppercase tracking-[.12em]">Open case study <Arrow /></button></div>
          </article>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#d6e5e2] px-5 py-28 md:px-10 md:py-40">
        <div className="absolute -right-16 top-16 h-72 w-72 rounded-full border border-[#2a73b0]/30 md:h-[30rem] md:w-[30rem]" /><div className="absolute -right-5 top-28 h-56 w-56 rounded-full border border-[#2a73b0]/30 md:h-[24rem] md:w-[24rem]" />
        <div className="relative grid gap-12 md:grid-cols-12"><div className="md:col-span-3"><p className="font-mono text-[11px] uppercase tracking-[.18em] text-stone-500">A live material</p></div><div className="md:col-span-8"><h2 className="font-display text-6xl leading-[.86] md:text-9xl">I draw with<br /><em className="text-[#2a73b0]">wind.</em></h2><p className="mt-10 max-w-lg text-lg leading-relaxed text-stone-600">For <i>Mistral</i> in Marseille, I turned wind readings into a line of blue light. Move the dot and change the weather.</p><div className="mt-16 max-w-xl"><div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[.15em] text-stone-500"><span>Calm</span><span className="text-[#2a73b0]">{wind.toFixed(1)} km/h</span><span>Gale</span></div><input aria-label="Wind speed" type="range" min="0" max="60" step=".1" value={wind} onChange={(e) => setWind(Number(e.target.value))} className="mt-5 w-full accent-[#2a73b0]" /><div className="mt-8 h-px w-full bg-[#2a73b0]/30"><div className="h-1 -translate-y-[1px] rounded-full bg-[#2a73b0] transition-all" style={{ width: `${(wind / 60) * 100}%` }} /></div></div></div></div>
      </section>

      <section id="about" className="px-5 py-28 md:px-10 md:py-40"><div className="grid gap-12 md:grid-cols-12"><p className="font-mono text-[11px] uppercase tracking-[.18em] text-stone-500 md:col-span-3">About Elio</p><div className="md:col-span-8"><h2 className="font-display text-6xl leading-[.88] md:text-9xl">One pair of hands.<br /><span className="text-[#d4471d]">Four projects</span> a year.</h2><p className="mt-12 max-w-lg text-xl leading-relaxed text-stone-600">I stay close to the work from the first sketch to launch. When a colour feels wrong, I take a few painted scraps to the window. When the next collection arrives, I pick up the phone.</p><div className="mt-16 grid gap-8 border-t border-black/10 pt-8 text-sm text-stone-600 md:grid-cols-3"><div><strong className="mb-2 block font-mono text-xs text-stone-400">01 / Listen</strong>Find the particular rhythm in the thing you make.</div><div><strong className="mb-2 block font-mono text-xs text-stone-400">02 / Shape</strong>Make the digital space feel inevitable and alive.</div><div><strong className="mb-2 block font-mono text-xs text-stone-400">03 / Stay</strong>Keep the conversation open after launch.</div></div></div></div></section>

      <footer id="contact" className="bg-[#d4471d] px-5 py-24 text-[#f7e9d6] md:px-10 md:py-36"><div className="grid gap-16 md:grid-cols-12"><div className="md:col-span-8"><p className="font-mono text-[11px] uppercase tracking-[.18em] text-[#f7e9d6]/70">Have a blank panel?</p><h2 className="font-display mt-8 text-7xl leading-[.8] md:text-[10rem]">Bring me<br /><em>something</em><br />to make.</h2></div><div className="flex flex-col justify-end md:col-span-4"><a href="mailto:elio@sfumo.studio" className="underline-link font-display text-3xl">elio@sfumo.studio</a><p className="mt-8 max-w-xs text-sm leading-relaxed text-[#f7e9d6]/75">Available for a small number of collaborations in 2026.</p><div className="mt-10 flex gap-6 font-mono text-[11px] uppercase tracking-[.13em]"><a className="underline-link" href="#top">Instagram</a><a className="underline-link" href="#top">Are.na</a></div></div></div><div className="mt-24 flex justify-between border-t border-[#f7e9d6]/30 pt-5 font-mono text-[10px] uppercase tracking-[.15em] text-[#f7e9d6]/65"><span>© Elio Marchetti</span><a href="#top">Back to top ↑</a></div></footer>
    </main>
  );
}
