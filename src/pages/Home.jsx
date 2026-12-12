import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import blackM5 from '../assets/cars/BMW-M5-Black-Sapphire-Cutout.png';
import greenM5 from '../assets/cars/BMW-M5-Isle-of-Man-Green-Cutout.png';
import blueM5 from '../assets/cars/BMW-M5-Marina-Bay-Blue-Cutout.png';

gsap.registerPlugin(ScrollTrigger);

const paints = [
  {
    name: 'Black Sapphire',
    word: 'M5',
    swatch: '#0a0c0f',
    stage: '#050609',
    type: '#29323d',
    image: blackM5,
  },
  {
    name: 'Isle of Man Green',
    word: 'GREEN',
    swatch: '#14563d',
    stage: '#0a261d',
    type: '#69a88e',
    image: greenM5,
  },
  {
    name: 'Marina Bay Blue',
    word: 'BLUE',
    swatch: '#184591',
    stage: '#0b1932',
    type: '#7a9fe2',
    image: blueM5,
  },
];

const lastPaintIndex = paints.length - 1;

const hold = 1;
const transition = 0.55;
const stepLength = hold + transition;

const scrollLength =
  paints.length * hold + lastPaintIndex * transition;

const wordClosed = 'inset(100% 0% 0% 0%)';
const wordOpen = 'inset(0% 0% 0% 0%)';

const mobileQuery =
  '(max-width: 767px), (pointer: coarse) and (max-height: 500px)';

export default function Home() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const triggerRef = useRef(null);

  const [paintIndex, setPaintIndex] = useState(0);

  const paint = paints[paintIndex];

  useLayoutEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;

    if (!track || !stage) return;

    const panels = Array.from(
      stage.querySelectorAll('[data-paint-panel]')
    );

    const words = Array.from(
      stage.querySelectorAll('[data-paint-word]')
    );

    const cars = Array.from(
      stage.querySelectorAll('[data-paint-car]')
    );

    const car = stage.querySelector('[data-car-frame]');

    const media = gsap.matchMedia();

    media.add(
      {
        always: 'all',
        phone: mobileQuery,
        reducedMotion: '(prefers-reduced-motion: reduce)',
      },
      ({ conditions }) => {
        const { phone, reducedMotion } = conditions;

        const progress = { time: 0 };

        let visibleIndex = -1;

        gsap.set(panels, {
          visibility: 'visible',
          yPercent: (index) => (index === 0 ? 0 : 100),
          force3D: true,
        });

        gsap.set(words, {
          autoAlpha: (index) => (index === 0 ? 1 : 0),
          clipPath: (index) =>
            index === 0 ? wordOpen : wordClosed,
        });

        gsap.set(cars, {
          autoAlpha: (index) => (index === 0 ? 1 : 0),
        });

        gsap.set(car, {
          transformOrigin: '50% 72%',
          yPercent: 0,
          scale: 1,
        });

        const timeline = gsap.timeline({
          defaults: {
            ease: 'none',
          },

          onUpdate() {
            const next = Math.max(
              0,
              Math.min(
                lastPaintIndex,
                Math.floor(
                  (progress.time + transition / 2) /
                    stepLength
                )
              )
            );

            if (next !== visibleIndex) {
              visibleIndex = next;
              setPaintIndex(next);
            }
          },

          scrollTrigger: {
            trigger: track,

            start: 'top top',

            end: () =>
              `+=${Math.max(
                1,
                track.offsetHeight - stage.offsetHeight
              )}`,

            scrub:
              reducedMotion || phone
                ? true
                : 0.65,

            invalidateOnRefresh: true,
          },
        });

        timeline.to(
          progress,
          {
            time: scrollLength,
            duration: scrollLength,
          },
          0
        );

        for (
          let index = 0;
          index < lastPaintIndex;
          index += 1
        ) {
          const next = index + 1;

          const start = index * stepLength + hold;
          const halfway = start + transition / 2;
          const finish = start + transition;

          // Reduced motion support

          if (reducedMotion) {
            timeline
              .set(
                panels[next],
                { yPercent: 0 },
                halfway
              )
              .set(
                [words[index], cars[index]],
                { autoAlpha: 0 },
                halfway
              )
              .set(
                words[next],
                {
                  autoAlpha: 1,
                  clipPath: wordOpen,
                },
                halfway
              )
              .set(
                cars[next],
                { autoAlpha: 1 },
                halfway
              );

            continue;
          }

          // Background transition

          timeline.to(
            panels[next],
            {
              yPercent: 0,
              duration: transition,
              ease: 'power1.inOut',
            },
            start
          );

          // Previous text

          timeline.to(
            words[index],
            {
              autoAlpha: 0,
              duration: transition * 0.45,
            },
            start
          );

          // Next text

          timeline.to(
            words[next],
            {
              autoAlpha: 1,
              clipPath: wordOpen,
              duration: transition * 0.64,
              ease: 'power2.out',
            },
            start + transition * 0.3
          );

          // Car colour transition

          timeline
            .to(
              cars[next],
              {
                autoAlpha: 1,
                duration: transition * 0.64,
              },
              start + transition * 0.18
            )
            .set(
              cars[index],
              {
                autoAlpha: 0,
              },
              finish
            );

          // Preserve desktop car movement.
          // Avoid additional transforms on mobile.

          if (!phone) {
            timeline
              .to(
                car,
                {
                  yPercent: -1.8,
                  scale: 1.015,
                  duration: transition / 2,
                  ease: 'sine.out',
                },
                start
              )
              .to(
                car,
                {
                  yPercent: 0,
                  scale: 1,
                  duration: transition / 2,
                  ease: 'sine.inOut',
                },
                halfway
              );
          }
        }

        triggerRef.current = timeline.scrollTrigger;

        return () => {
          triggerRef.current = null;
        };
      }
    );

    return () => {
      media.revert();
    };
  }, []);

  function scrollToPaint(index, smooth = false) {
    const trigger = triggerRef.current;

    if (!trigger) return;

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const targetIndex = Math.max(
      0,
      Math.min(lastPaintIndex, index)
    );

    const targetScroll =
      trigger.start +
      ((targetIndex * stepLength) / scrollLength) *
        (trigger.end - trigger.start);

    window.scrollTo({
      top: targetScroll,
      behavior:
        smooth && !reduceMotion ? 'smooth' : 'instant',
    });
  }

  function advancePaint(event) {
    if (paintIndex === lastPaintIndex) return;

    event.preventDefault();

    scrollToPaint(paintIndex + 1, true);
  }

  return (
    <main className="m5-home">
      <style>{`
        /* ========================================
           HERO VIEWPORT SETTINGS
        ======================================== */

        .m5-home {
          --hero-header-height: 5.25rem;
          --hero-viewport: 100vh;

          margin-top: calc(-1 * var(--hero-header-height));
          min-width: 0;
        }

        @supports (height: 100dvh) {
          .m5-home {
            --hero-viewport: 100dvh;
          }
        }

        .m5-hero-track {
          position: relative;
          width: 100%;
          height: calc(
            var(--hero-viewport) *
            var(--hero-scroll-multiplier)
          );
        }

        .m5-hero-stage {
          position: sticky;
          top: 0;
          width: 100%;
          height: var(--hero-viewport);
          isolation: isolate;
          overflow: hidden;
        }

        .m5-hero-content {
          position: absolute;
          inset: var(--hero-header-height) 0 0;
        }

        .m5-car-frame img {
          display: block;
          user-select: none;
          -webkit-user-select: none;
          -webkit-user-drag: none;
          pointer-events: none;
        }

        .m5-paint-controls summary {
          -webkit-tap-highlight-color: transparent;
        }

        /* ========================================
           MOBILE AND SHORT TOUCH SCREENS
        ======================================== */

        @media (max-width: 767px),
               (pointer: coarse) and (max-height: 500px) {

          .m5-home {
            --hero-viewport: 100vh;
          }

          /*
            Stable viewport height.
            Prevents resizing as browser toolbars move.
          */

          @supports (height: 100svh) {
            .m5-home {
              --hero-viewport: 100svh;
            }
          }

          .m5-hero-track {
            background-color: var(--hero-stage-color);
          }

          .m5-hero-stage {
            height: var(--hero-viewport);
          }

          /* Responsive layout without absolute
             percentage-based positioning */

          .m5-hero-content {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows:
              auto
              minmax(0, 1fr)
              auto
              auto;

            gap: clamp(8px, 2svh, 16px);

            padding-top: clamp(12px, 3svh, 24px);
            padding-left: max(
              16px,
              env(safe-area-inset-left, 0px)
            );

            padding-right: max(
              16px,
              env(safe-area-inset-right, 0px)
            );

            padding-bottom: max(
              16px,
              env(safe-area-inset-bottom, 0px)
            );

            min-width: 0;
            min-height: 0;
          }

          /* BMW M5 Sedan heading */

          .m5-hero-title {
            position: relative;
            inset: auto;
            margin: 0;

            font-size: clamp(10px, 3vw, 13px);
            text-align: center;
            line-height: 1.4;
          }

          /* Main car and typography area */

          .m5-visual {
            position: relative;
            inset: auto;

            display: flex;
            align-items: center;
            justify-content: center;

            width: 100%;
            height: 100%;

            min-width: 0;
            min-height: 0;

            container-type: size;
          }

          .m5-car-wrapper {
            position: relative;

            width: min(100%, 560px);
            max-width: 100%;

            container-type: inline-size;
          }

          @supports (width: 1cqh) {
            .m5-car-wrapper {
              width: min(100%, 155cqh, 960px);
            }
          }

          .m5-paint-word {
            position: absolute;
            left: 0;
            right: 0;

            width: 100%;

            line-height: 0.82;
            text-align: center;
            white-space: nowrap;
          }

          .m5-paint-word-first {
            bottom: 55%;
            font-size: 40vw;
            font-size: 44cqw;
          }

          .m5-paint-word-other {
            bottom: calc(100% + 8px);
            font-size: 24vw;
            font-size: 28cqw;
          }

          .m5-car-frame {
            width: 100%;
            aspect-ratio: 993 / 391;
          }

          /*
            Reserve room above the vehicle for
            GREEN and BLUE typography.
          */

          .m5-car-wrapper {
            transform: translateY(25%);
          }

          /* Paint colour title */

          .m5-paint-name {
            position: relative;
            inset: auto;

            margin: 0;

            font-size: clamp(18px, 5vw, 24px);
            line-height: 1.3;
            text-align: center;
          }

          /* Bottom controls */

          .m5-paint-controls {
            position: relative;
            inset: auto;

            display: grid;
            grid-template-columns:
              minmax(0, 1fr) auto;

            align-items: center;

            gap: 10px;
            width: 100%;
          }

          .m5-specification {
            display: none;
          }

          .m5-scroll-button {
            grid-column: 1;
            grid-row: 1;

            display: flex;
            align-items: center;
            justify-content: center;

            min-height: 44px;

            font-size: clamp(10px, 3vw, 12px);
            line-height: 1.4;
          }

          .m5-colour-selector {
            grid-column: 2;
            grid-row: 1;
          }

          .m5-colour-selector summary {
            min-width: 48px;
            min-height: 44px;
            justify-content: center;
          }

          .m5-colour-menu {
            z-index: 50;
          }
        }

        /* ========================================
           SMALL HEIGHT / LANDSCAPE MOBILE
        ======================================== */

        @media (max-width: 767px) and (max-height: 500px),
               (pointer: coarse) and (max-height: 500px) {

          .m5-hero-content {
            gap: 5px;
            padding-top: 6px;

            padding-bottom: max(
              6px,
              env(safe-area-inset-bottom, 0px)
            );
          }

          .m5-hero-title {
            font-size: 10px;
          }

          .m5-paint-name {
            font-size: 15px;
          }

          .m5-paint-word-other {
            bottom: calc(100% + 4px);
            font-size: 25cqw;
          }

          .m5-car-wrapper {
            transform: translateY(23%);
          }
        }

        /* ========================================
           REDUCED MOTION ACCESSIBILITY
        ======================================== */

        @media (prefers-reduced-motion: reduce) {
          .m5-home {
            scroll-behavior: auto;
          }
        }
      `}</style>

      <section
        id="hero"
        aria-labelledby="hero-title"
        ref={trackRef}
        className="m5-hero-track"
        style={{
          '--hero-scroll-multiplier': scrollLength + 1,
          '--hero-stage-color': paint.stage,
        }}
      >
        <div
          ref={stageRef}
          className="m5-hero-stage bg-[#050609] text-white"
        >
          {/* Background colour panels */}

          {paints.map((option, index) => (
            <div
              key={option.name}
              data-paint-panel
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 -z-10 ${
                index === 0 ? '' : 'invisible'
              }`}
              style={{
                backgroundColor: option.stage,
              }}
            />
          ))}

          <div className="m5-hero-content">
            {/* Main heading */}

            <h1
              id="hero-title"
              className="
                m5-hero-title
                absolute inset-x-0 top-[7%]
                text-center text-xs font-normal
                tracking-[0.24em] text-white/65
                uppercase md:top-[5%] md:text-sm
              "
            >
              BMW M5 Sedan
            </h1>

            {/* Car and large background typography */}

            <div
              className="
                m5-visual
                pointer-events-none absolute
                inset-x-4 top-[16%] bottom-[40%]
                flex items-end justify-center
                [container-type:size]
                md:top-[10%] md:bottom-[18%]
                [@media(max-height:500px)]:bottom-[28%]
              "
            >
              <div
                className="
                  m5-car-wrapper
                  relative isolate
                  w-[min(100%,155cqh,960px)]
                  [container-type:inline-size]
                  md:w-[min(66vw,158cqh,960px)]
                "
              >
                {/* Paint typography */}

                {paints.map((option, index) => (
                  <span
                    key={option.name}
                    data-paint-word
                    aria-hidden="true"
                    className={`
                      m5-paint-word
                      absolute inset-x-0
                      text-center leading-[0.82]
                      font-bold tracking-[-0.03em]
                      whitespace-nowrap

                      ${
                        index === 0
                          ? `
                            m5-paint-word-first
                            bottom-[65%] text-[48cqw]
                          `
                          : `
                            m5-paint-word-other
                            bottom-[calc(100%+1rem)]
                            text-[min(28cqw,18dvh)]
                            opacity-0
                            [@media(max-height:500px)]:bottom-[calc(100%+0.375rem)]
                            [@media(max-height:500px)]:text-[min(24cqw,14dvh)]
                          `
                      }
                    `}
                    style={{
                      color: option.type,
                    }}
                  >
                    {option.word}
                  </span>
                ))}

                {/* Car images */}

                <div
                  data-car-frame
                  className="
                    m5-car-frame
                    relative z-10 aspect-[993/391]
                  "
                >
                  {paints.map((option, index) => (
                    <img
                      key={option.name}
                      src={option.image}
                      data-paint-car
                      alt={
                        index === paintIndex
                          ? `${option.name} BMW M5`
                          : ''
                      }
                      aria-hidden={index !== paintIndex}
                      width={993}
                      height={391}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      fetchPriority={
                        index === 0 ? 'high' : 'auto'
                      }
                      className={`
                        absolute inset-0
                        h-full w-full object-contain
                        ${index === 0 ? '' : 'opacity-0'}
                      `}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Active paint name */}

            <p
              aria-live="polite"
              className="
                m5-paint-name
                absolute inset-x-0 top-[68%]
                text-center text-xl font-bold
                md:top-auto
                md:bottom-[min(8dvh,4.5rem)]
                md:text-2xl
                [@media(max-height:500px)]:top-auto
                [@media(max-height:500px)]:bottom-14
                [@media(max-height:500px)]:text-base
              "
            >
              {paint.name}
            </p>

            {/* Bottom controls */}

            <div
              className="
                m5-paint-controls
                absolute inset-x-4 bottom-3
                grid grid-cols-[1fr_auto_1fr]
                items-center gap-3
                md:inset-x-[5%] md:bottom-4
              "
            >
              <p
                className="
                  m5-specification
                  hidden text-xs text-white/60
                  md:block
                "
              >
                M Hybrid{' '}
                <span aria-hidden="true">·</span>{' '}
                M xDrive
              </p>

              {/* Next colour button */}

              <a
                href="#performance"
                onClick={advancePaint}
                className="
                  m5-scroll-button
                  col-start-2 row-start-1
                  inline-flex items-center gap-2
                  rounded-sm text-center text-xs
                  text-white/65 hover:text-white
                  focus-visible:outline-2
                  focus-visible:outline-offset-4
                  focus-visible:outline-white
                "
              >
                {paintIndex === lastPaintIndex
                  ? 'Explore performance'
                  : 'Scroll to explore colours'}

                <span
                  aria-hidden="true"
                  className="
                    mb-1 size-1.5 shrink-0
                    rotate-45 border-r border-b
                    border-current
                  "
                />
              </a>

              {/* Paint colour selector */}

              <details
                className="
                  m5-colour-selector
                  group relative col-start-3
                  row-start-1 justify-self-end
                "
                onKeyDown={(event) => {
                  if (event.key !== 'Escape') return;

                  event.currentTarget.open = false;

                  event.currentTarget
                    .querySelector('summary')
                    ?.focus({ preventScroll: true });
                }}
              >
                <summary
                  aria-label={`Choose paint colour. Current colour: ${paint.name}`}
                  className="
                    flex min-h-11 cursor-pointer
                    list-none items-center gap-2
                    rounded-lg border border-white/25
                    bg-black/40 px-2.5
                    text-white/80
                    hover:border-white/60
                    focus-visible:outline-2
                    focus-visible:outline-offset-2
                    focus-visible:outline-white
                    [&::-webkit-details-marker]:hidden
                  "
                >
                  <span
                    aria-hidden="true"
                    className="
                      size-4 rounded-full
                      border border-white/60
                    "
                    style={{
                      backgroundColor: paint.swatch,
                    }}
                  />

                  <span
                    aria-hidden="true"
                    className="
                      mb-1 size-1.5 rotate-45
                      border-r border-b border-current
                      group-open:mt-1 group-open:mb-0
                      group-open:rotate-[225deg]
                    "
                  />
                </summary>

                <div
                  className="
                    m5-colour-menu
                    absolute right-0 bottom-full
                    z-20 mb-2 flex gap-1
                    rounded-lg border border-white/15
                    bg-[#13161c] p-1.5 shadow-xl
                  "
                >
                  {paints.map((option, index) => (
                    <button
                      key={option.name}
                      type="button"
                      aria-label={option.name}
                      aria-pressed={paintIndex === index}
                      onClick={(event) => {
                        const menu =
                          event.currentTarget.closest(
                            'details'
                          );

                        if (menu) {
                          menu.open = false;

                          menu
                            .querySelector('summary')
                            ?.focus({
                              preventScroll: true,
                            });
                        }

                        scrollToPaint(index);
                      }}
                      className="
                        grid size-11 cursor-pointer
                        place-items-center rounded-md
                        hover:bg-white/10
                        focus-visible:outline-2
                        focus-visible:outline-white
                      "
                    >
                      <span
                        aria-hidden="true"
                        className={`
                          size-5 rounded-full
                          border border-white/60
                          ${
                            paintIndex === index
                              ? `
                                ring-1 ring-white
                                ring-offset-2
                                ring-offset-[#13161c]
                              `
                              : ''
                          }
                        `}
                        style={{
                          backgroundColor: option.swatch,
                        }}
                      />
                    </button>
                  ))}
                </div>
              </details>
            </div>
          </div>
        </div>
      </section>

      {/* Performance section */}

      <section
        id="performance"
        className="scroll-mt-[5.25rem]"
      >
        {/* Add your performance content here */}
      </section>
    </main>
  );
}