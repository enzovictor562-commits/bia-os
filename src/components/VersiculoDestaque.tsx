import React from 'react';

export const VersiculoDestaque: React.FC = () => {
  return (
    <section
      id="sec-versiculo"
      aria-label="Versículo em destaque: Cânticos 8:7"
      className="scroll-mt-20 py-10 sm:py-16 px-6 sm:px-14 rounded-3xl bg-[#0e101f] border border-amber-200/12 text-center"
    >
      <div className="max-w-3xl mx-auto space-y-7 sm:space-y-9">
        <div aria-hidden="true" className="w-12 h-px mx-auto bg-amber-200/20" />

        <blockquote className="font-editorial text-2xl sm:text-4xl font-medium text-amber-50/95 leading-[1.38] sm:leading-[1.32] tracking-tight text-balance">
          &ldquo;As muitas águas não podem apagar este amor, nem os rios afogá-lo.&rdquo;
        </blockquote>

        <div aria-hidden="true" className="w-20 h-px mx-auto bg-amber-200/35" />

        <cite className="block not-italic text-sm sm:text-base font-medium tracking-[0.14em] uppercase text-amber-200/80">
          Cânticos 8:7
        </cite>
      </div>
    </section>
  );
};
