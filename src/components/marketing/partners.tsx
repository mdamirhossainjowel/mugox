import { Reveal } from "./reveal";

const placeholders = ["Northwind", "Vertex", "Ionic Labs", "Orbital", "Fenwick", "Halcyon"];

export function Partners() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <Reveal>
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4 opacity-60 grayscale">
          {placeholders.map((name) => (
            <span key={name} className="font-display text-lg font-semibold tracking-tight text-ink-faint">
              {name}
            </span>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
