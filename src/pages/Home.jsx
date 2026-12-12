import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import blackM5 from '../assets/cars/BMW-M5-Black-Sapphire-Cutout.png';
import greenM5 from '../assets/cars/BMW-M5-Isle-of-Man-Green-Cutout.png';
import blueM5 from '../assets/cars/BMW-M5-Marina-Bay-Blue-Cutout.png';

gsap.registerPlugin(ScrollTrigger);

const paints = [
  { name: 'Black Sapphire', word: 'M5', swatch: '#0a0c0f', stage: '#050609', type: '#29323d', image: blackM5 },
  { name: 'Isle of Man Green', word: 'GREEN', swatch: '#14563d', stage: '#0a261d', type: '#69a88e', image: greenM5 },
  { name: 'Marina Bay Blue', word: 'BLUE', swatch: '#184591', stage: '#0b1932', type: '#7a9fe2', image: blueM5 },
];

const lastPaintIndex = paints.length - 1;
const hold = 1;
const transition = 0.55;
const stepLength = hold + transition;
const scrollLength = paints.length * hold + lastPaintIndex * transition;
const wordClosed = 'inset(100% 0% 0% 0%)';
const wordOpen = 'inset(0% 0% 0% 0%)';

export default function Home() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const triggerRef = useRef(null);
  const [paintIndex, setPaintIndex] = useState(0);
  const paint = paints[paintIndex];

  useLayoutEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const panels = Array.from(stage.querySelectorAll('[data-paint-panel]'));
    const words = Array.from(stage.querySelectorAll('[data-paint-word]'));
    const cars = Array.from(stage.querySelectorAll('[data-paint-car]'));
    const car = stage.querySelector('[data-car-frame]');
    const media = gsap.matchMedia();

    media.add(
      {
        always: 'all',
        phone: '(max-width: 767px)',
        reducedMotion: '(prefers-reduced-motion: reduce)',
      },
      ({ conditions }) => {
        const { phone, reducedMotion } = conditions;
        const progress = { time: 0 };
        let visibleIndex = -1;

        gsap.set(panels, {
          visibility: 'visible',
          yPercent: (index) => (index === 0 ? 0 : 100),
        });
        gsap.set(words, {
          autoAlpha: (index) => (index === 0 ? 1 : 0),
          clipPath: (index) => (index === 0 ? wordOpen : wordClosed),
        });
        gsap.set(cars, { autoAlpha: (index) => (index === 0 ? 1 : 0) });
        gsap.set(car, { transformOrigin: '50% 72%' });

        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          onUpdate() {
            const next = Math.min(lastPaintIndex, Math.floor((progress.time + transition / 2) / stepLength));
            if (next !== visibleIndex) {
              visibleIndex = next;
              setPaintIndex(next);
            }
          },
          scrollTrigger: {
            trigger: track,
            start: () => `top ${getComputedStyle(stage).top}`,
            end: () => `+=${Math.max(1, track.offsetHeight - stage.offsetHeight)}`,
            scrub: reducedMotion ? true : 0.65,
            invalidateOnRefresh: true,
          },
        });

        timeline.to(progress, { time: scrollLength, duration: scrollLength }, 0);

        for (let index = 0; index < lastPaintIndex; index += 1) {
          const next = index + 1;
          const start = index * stepLength + hold;
          const halfway = start + transition / 2;
          const finish = start + transition;

          if (reducedMotion) {
            timeline.set(panels[next], { yPercent: 0 }, halfway)
              .set([words[index], cars[index]], { autoAlpha: 0 }, halfway)
              .set(words[next], { autoAlpha: 1, clipPath: wordOpen }, halfway)
              .set(cars[next], { autoAlpha: 1 }, halfway);
            continue;
          }

          timeline
            .to(panels[next], { yPercent: 0, duration: transition, ease: 'power1.inOut' }, start)
            .to(words[index], { autoAlpha: 0, duration: transition * 0.45 }, start)
            .to(words[next], {
              autoAlpha: 1,
              clipPath: wordOpen,
              duration: transition * 0.64,
              ease: 'power2.out',
            }, start + transition * 0.3)
            .to(cars[next], { autoAlpha: 1, duration: transition * 0.64 }, start + transition * 0.18)
            .set(cars[index], { autoAlpha: 0 }, finish)
            .to(car, {
              yPercent: phone ? -1 : -1.8,
              scale: phone ? 1.006 : 1.015,
              duration: transition / 2,
              ease: 'sine.out',
            }, start)
            .to(car, {
              yPercent: 0,
              scale: 1,
              duration: transition / 2,
              ease: 'sine.inOut',
            }, halfway);
        }

        triggerRef.current = timeline.scrollTrigger;

        return () => {
          triggerRef.current = null;
        };
      },
    );

    return () => media.revert();
  }, []);

  function scrollToPaint(index, smooth = false) {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: trigger.start + (index * stepLength / scrollLength) * (trigger.end - trigger.start),
      behavior: smooth && !reduceMotion ? 'smooth' : 'instant',
    });
  }

  function advancePaint(event) {
    if (paintIndex === lastPaintIndex) return;
    event.preventDefault();
    scrollToPaint(paintIndex + 1, true);
  }

  return (
    <main className="-mt-[5.25rem]">
      <section
        id="hero"
        aria-labelledby="hero-title"
        ref={trackRef}
        style={{ height: `${Math.round((scrollLength + 1) * 100)}dvh` }}
      >
        <div
          ref={stageRef}
          className="sticky top-0 isolate h-dvh overflow-hidden bg-[#050609] text-white"
        >
          {paints.map((option, index) => (
            <div
              key={option.name}
              data-paint-panel
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 -z-10 ${index === 0 ? '' : 'invisible'}`}
              style={{ backgroundColor: option.stage }}
            />
          ))}
          <div className="absolute inset-x-0 top-[5.25rem] bottom-0">
            <h1
              id="hero-title"
              className="absolute inset-x-0 top-[7%] text-center text-xs font-normal tracking-[0.24em] text-white/65 uppercase md:top-[5%] md:text-sm"
            >
              BMW M5 Sedan
            </h1>

            <div className="pointer-events-none absolute inset-x-4 top-[16%] bottom-[40%] flex items-end justify-center [container-type:size] md:top-[10%] md:bottom-[18%] [@media(max-height:500px)]:bottom-[28%]">
              <div className="relative isolate w-[min(100%,155cqh,960px)] [container-type:inline-size] md:w-[min(66vw,158cqh,960px)]">
                {paints.map((option, index) => (
                  <span
                    key={option.name}
                    data-paint-word
                    aria-hidden="true"
                    className={`absolute inset-x-0 text-center leading-[0.82] font-bold tracking-[-0.03em] whitespace-nowrap ${index === 0 ? 'bottom-[65%] text-[48cqw]' : 'bottom-[calc(100%+1rem)] text-[min(28cqw,18dvh)] opacity-0 [@media(max-height:500px)]:bottom-[calc(100%+0.375rem)] [@media(max-height:500px)]:text-[min(24cqw,14dvh)]'}`}
                    style={{ color: option.type }}
                  >
                    {option.word}
                  </span>
                ))}

                <div data-car-frame className="relative z-10 aspect-[993/391]">
                  {paints.map((option, index) => (
                    <img
                      key={option.name}
                      src={option.image}
                      data-paint-car
                      alt={index === paintIndex ? `${option.name} BMW M5` : ''}
                      aria-hidden={index !== paintIndex}
                      width={993}
                      height={391}
                      fetchPriority={index === 0 ? 'high' : 'low'}
                      className={`absolute inset-0 h-full w-full object-contain ${index === 0 ? '' : 'opacity-0'}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <p
              aria-live="polite"
              className="absolute inset-x-0 top-[68%] text-center text-xl font-bold md:top-auto md:bottom-[min(8dvh,4.5rem)] md:text-2xl [@media(max-height:500px)]:top-auto [@media(max-height:500px)]:bottom-14 [@media(max-height:500px)]:text-base"
            >
              {paint.name}
            </p>

            <div className="absolute inset-x-4 bottom-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3 md:inset-x-[5%] md:bottom-4">
              <p className="hidden text-xs text-white/60 md:block">
                M Hybrid <span aria-hidden="true">·</span> M xDrive
              </p>

              <a
                href="#performance"
                onClick={advancePaint}
                className="col-start-2 row-start-1 inline-flex items-center gap-2 rounded-sm text-center text-xs text-white/65 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                {paintIndex === lastPaintIndex ? 'Explore performance' : 'Scroll to explore colours'}
                <span aria-hidden="true" className="mb-1 size-1.5 rotate-45 border-r border-b border-current" />
              </a>

              <details
                className="group relative col-start-3 row-start-1 justify-self-end"
                onKeyDown={(event) => {
                  if (event.key !== 'Escape') return;
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector('summary').focus();
                }}
              >
                <summary
                  aria-label={`Choose paint colour. Current colour: ${paint.name}`}
                  className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg border border-white/25 bg-black/40 px-2.5 text-white/80 hover:border-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden"
                >
                  <span
                    aria-hidden="true"
                    className="size-4 rounded-full border border-white/60"
                    style={{ backgroundColor: paint.swatch }}
                  />
                  <span aria-hidden="true" className="mb-1 size-1.5 rotate-45 border-r border-b border-current group-open:mt-1 group-open:mb-0 group-open:rotate-[225deg]" />
                </summary>

                <div className="absolute right-0 bottom-full z-20 mb-2 flex gap-1 rounded-lg border border-white/15 bg-[#13161c] p-1.5 shadow-xl">
                  {paints.map((option, index) => (
                    <button
                      key={option.name}
                      type="button"
                      aria-label={option.name}
                      aria-pressed={paint === option}
                      onClick={(event) => {
                        const menu = event.currentTarget.closest('details');
                        menu.open = false;
                        menu.querySelector('summary').focus({ preventScroll: true });
                        scrollToPaint(index);
                      }}
                      className="grid size-11 cursor-pointer place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <span
                        aria-hidden="true"
                        className={`size-5 rounded-full border border-white/60 ${paint === option ? 'ring-1 ring-white ring-offset-2 ring-offset-[#13161c]' : ''}`}
                        style={{ backgroundColor: option.swatch }}
                      />
                    </button>
                  ))}
                </div>
              </details>
            </div>
          </div>
        </div>
      </section>

      <section id="performance" className="scroll-mt-[5.25rem]">
        {/* Add your performance content here */}
      </section>
    </main>
  );
}
