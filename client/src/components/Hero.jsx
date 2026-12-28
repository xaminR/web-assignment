import { Flame } from 'lucide-react';

export default function Hero({ badge, title, highlight, subtitle }) {
  return (
    <section className="bg-[#1C1917] text-[#FAF6F0] py-10 px-4 border-b border-[#292524]">
      <div className="max-w-6xl mx-auto">
        <span className="inline-flex items-center gap-1.5 bg-[#C83E2B] text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded mb-3">
          <Flame className="w-3.5 h-3.5" />
          {badge}
        </span>
        <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight mb-3">
          {title} <span className="text-[#E09F3E]">{highlight}</span>
        </h1>
        <p className="text-[#D6CFC7] max-w-2xl text-base md:text-lg leading-relaxed">
          {subtitle}
        </p>
      </div>
    </section>
  );
}
