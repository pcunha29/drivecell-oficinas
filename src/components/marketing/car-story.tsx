"use client";

import { useEffect, useRef, useState } from "react";
import { storyCar, storyMoments } from "@/content/homepage";
import { cn } from "@/lib/utils";
import { CarCard } from "./car-card";
import { LicensePlate } from "./license-plate";
import { h3, metades, pequeno, texto } from "./styles";

/**
 * A história do Golf, com a ficha do carro sempre ao lado (no telemóvel, numa barra em cima).
 * A ficha preenche-se à medida que se lê; o texto está todo à vista e o scroll é o normal.
 */
export function CarStory() {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);

  // Momento ativo: o que está a meio do ecrã.
  useEffect(() => {
    const items = [...(listRef.current?.children ?? [])];
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(items.indexOf(e.target))),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <div className={cn("lg:grid", metades)}>
      {/* Telemóvel: matrícula e estado, por baixo do cabeçalho. */}
      <div
        aria-hidden="true"
        className="sticky top-16 z-20 -mx-5 flex h-16 items-center justify-between bg-gold-tint px-5 text-night md:-mx-8 md:px-8 lg:hidden"
      >
        <LicensePlate value={storyCar.plate} className="text-[26px]" />
        <span className="text-[18px] font-semibold">{storyMoments[active].status}</span>
      </div>

      {/* Computador: a ficha inteira. */}
      <div className="max-lg:hidden">
        <CarCard moment={active} className="sticky top-12" />
      </div>

      <ol ref={listRef} className="m-0 list-none p-0">
        {storyMoments.map((moment, i) => (
          <li
            key={moment.id}
            className={cn("py-10 lg:flex lg:min-h-[400px] lg:flex-col lg:justify-center lg:py-12", i > 0 && "border-t border-night/20")}
          >
            <p className="m-0 text-[32px] leading-none font-semibold tracking-[-0.018em] text-accent tabular-nums md:text-[44px]">
              {moment.time} <span className="text-[18px] font-normal tracking-normal text-ink-2">{moment.day}</span>
            </p>
            <h3 className={cn(h3, "mt-5")}>{moment.title}</h3>
            <p className={cn(texto, "mt-2 max-w-[32em]")}>{moment.text}</p>
            {moment.fact && (
              <p className={cn(pequeno, "m-0 mt-5 text-ink-2")}>
                <span className="block text-[18px] font-semibold text-night">{moment.fact[0]}</span>
                {moment.fact[1]}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
