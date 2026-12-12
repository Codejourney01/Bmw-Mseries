import { useEffect, useRef, useState } from 'react';
import { TbArrowUpRight, TbMenu3, TbX } from 'react-icons/tb';
import { useHref } from 'react-router';
import logo from '../assets/logos/BMW-M-Series-Nav-Logo.svg';

const menuLinks = [
  { id: 'hero', label: 'Overview' },
  { id: 'colours', label: 'Colours' },
  { id: 'performance', label: 'Performance' },
  { id: 'design', label: 'Exterior Design' },
  { id: 'models', label: 'Model Lineup' },
  { id: 'm-hybrid', label: 'M Hybrid' },
  { id: 'heritage', label: 'M5 Heritage' },
];

export default function Nav() {
  const drawerRef = useRef(null);
  const closeButtonRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const homeHref = useHref('/');

  useEffect(() => {
    if (!isOpen) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    return () => {
      root.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  function openMenu() {
    drawerRef.current.showModal();
    closeButtonRef.current.focus();
    setIsOpen(true);
  }

  function closeMenu() {
    drawerRef.current.close();
  }

  return (
    <header className="flex items-center justify-between px-5 pt-10 md:px-15">
      <a href={homeHref} aria-label="BMW M Series home">
        <img src={logo} className="w-28 md:w-32" alt="" />
      </a>

      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-controls="site-menu"
        aria-expanded={isOpen}
        onClick={openMenu}
        className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2.5 rounded-sm text-base font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        <span className="hidden md:inline">Menu</span>
        <TbMenu3 size="1em" aria-hidden="true" className="shrink-0" />
      </button>

      <dialog
        id="site-menu"
        ref={drawerRef}
        aria-labelledby="site-menu-title"
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
        className="
          fixed inset-auto top-3 right-3 m-0 h-[calc(100dvh-1.5rem)] max-h-none w-[84vw] max-w-[420px]
          translate-x-[calc(100%_+_0.75rem)] overflow-hidden rounded-2xl bg-[#101114] p-0 text-white shadow-2xl
          transition-[translate,display,overlay] transition-discrete duration-300 ease-out
          open:translate-x-0 starting:open:translate-x-[calc(100%_+_0.75rem)] motion-reduce:transition-none
          backdrop:bg-transparent backdrop:transition-[background-color,display,overlay]
          backdrop:transition-discrete backdrop:duration-300 open:backdrop:bg-black/60
          starting:open:backdrop:bg-transparent motion-reduce:backdrop:transition-none
        "
      >
        <div className="h-full overflow-y-auto overscroll-contain bg-linear-to-b from-[#191b20] to-[#0d0e11] px-6 py-7 sm:px-9 sm:py-9">
          <div className="flex items-center justify-between">
            <h2 id="site-menu-title" className="text-sm font-medium text-white/70">
              Explore BMW M
            </h2>

            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close menu"
              onClick={closeMenu}
              className="grid size-11 cursor-pointer place-items-center rounded-full text-white/85 transition-colors hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <TbX size={19} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Main navigation" className="mt-8 sm:mt-11">
            <ul className="space-y-2">
              {menuLinks.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`${homeHref}#${id}`}
                    onClick={closeMenu}
                    className="group -mx-2 flex min-h-13 items-center justify-between gap-3 rounded-lg px-2 py-2 text-[22px] leading-tight font-medium text-white/85 transition-colors hover:bg-white/5 hover:text-white focus-visible:bg-white/5 focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-2xl"
                  >
                    <span>{label}</span>
                    <TbArrowUpRight
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </header>
  );
}