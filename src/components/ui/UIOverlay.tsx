import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Gift,
  MailOpen,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EXPERIENCE_CONTENT } from '../../config/content';
import { SCENE_ORDER, SceneId } from '../../types/scene';

interface UIOverlayProps {
  scene: SceneId;
  isTouch: boolean;
  soundEnabled: boolean;
  volume: number;
  envelopeOpen: boolean;
  wishMade: boolean;
  midnightProgress: number;
  newYearLineIndex: number;
  giftOpen: boolean;
  onToggleSound: () => void;
  onVolumeChange: (v: number) => void;
  onEnterUniverse: () => void;
  onSelectScene: (id: SceneId) => void;
  onPrevScene: () => void;
  onNextScene: () => void;
  onOpenEnvelope: () => void;
  onMakeWish: () => void;
  onTriggerMidnight: () => void;
  onOpenGift: () => void;
  onReplay: () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function UIOverlay({
  scene,
  isTouch,
  soundEnabled,
  volume,
  envelopeOpen,
  wishMade,
  midnightProgress,
  newYearLineIndex,
  giftOpen,
  onToggleSound,
  onVolumeChange,
  onEnterUniverse,
  onSelectScene,
  onPrevScene,
  onNextScene,
  onOpenEnvelope,
  onMakeWish,
  onTriggerMidnight,
  onOpenGift,
  onReplay,
}: UIOverlayProps) {
  const currentIdx = SCENE_ORDER.findIndex((s) => s.id === scene);
  const canGoBack = currentIdx > 0;
  const canSkip = currentIdx < SCENE_ORDER.length - 1 && scene !== 'arrival';
  const isMidnight = midnightProgress >= 0.94;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between safe-top safe-bottom safe-x">
      {/* Subtle top sky readability scrim (invisible edge) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-44 bg-gradient-to-b from-[#0b1026]/55 via-[#0b1026]/20 to-transparent"
      />
      {/* TOP BAR — Minimal sound toggle & subtle progress dots */}
      <header className="flex items-center justify-between gap-3">
        {/* Progress indicator */}
        <nav
          aria-label="Scene progress"
          className="pointer-events-auto flex items-center gap-1.5 rounded-full px-3 py-2 glass-pill"
        >
          {SCENE_ORDER.map((item, idx) => {
            const active = item.id === scene;
            const visited = idx < currentIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectScene(item.id)}
                aria-label={`Go to ${item.label}`}
                title={item.label}
                className="group flex h-5 w-5 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-butter/70"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    active
                      ? 'h-2 w-4 bg-butter shadow-[0_0_12px_rgba(255,229,158,0.85)]'
                      : visited
                      ? 'h-1.5 w-1.5 bg-powder/80 group-hover:scale-125'
                      : 'h-1.5 w-1.5 bg-cream/35 group-hover:bg-cream/70'
                  }`}
                />
              </button>
            );
          })}
          <span className="ml-1 hidden text-[11px] font-medium tracking-wider text-cream/75 uppercase sm:inline">
            {SCENE_ORDER[currentIdx].shortLabel}
          </span>
        </nav>

        {/* Sound control + optional volume */}
        <div className="pointer-events-auto flex items-center gap-2">
          {soundEnabled && (
            <label className="hidden items-center gap-2 rounded-full px-3 py-2 glass-pill sm:flex">
              <span className="sr-only">Volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-cream/25 accent-butter"
              />
            </label>
          )}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Turn sound on'}
            aria-pressed={soundEnabled}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3 text-cream/90 transition hover:bg-cream/10 hover:text-butter focus:outline-none focus-visible:ring-2 focus-visible:ring-butter/70 glass-pill"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-butter" />
            ) : (
              <VolumeX className="h-4 w-4 text-cream/70" />
            )}
            <span className="hidden text-xs font-medium sm:inline">
              {soundEnabled ? 'Sound on' : 'Sound'}
            </span>
          </button>
        </div>
      </header>

      {/* CENTER / STAGE TYPOGRAPHY */}
      <main className="relative flex flex-1 flex-col items-center justify-between py-4 sm:py-6">
        <AnimatePresence mode="wait">
          {/* SCENE 01 — THE ARRIVAL */}
          {scene === 'arrival' && (
            <motion.section
              key="arrival"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.75, ease: EASE }}
              className="flex flex-1 flex-col items-center justify-between pt-3 text-center sm:pt-6"
            >
              <div className="max-w-lg px-2">
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.88 }}
                  transition={{ delay: 0.15, duration: 0.7 }}
                  className="mb-2 text-[10px] font-medium uppercase tracking-[0.22em] text-lavender sm:text-[11px] sm:tracking-[0.28em]"
                >
                  {EXPERIENCE_CONTENT.arrival.eyebrow}
                </motion.p>
                <h1 className="font-serif text-5xl font-medium tracking-tight text-cream text-glow-soft sm:text-7xl">
                  {EXPERIENCE_CONTENT.arrival.heading}
                </h1>
                <p className="mt-2 max-w-md text-sm text-cream/90 sm:mt-3 sm:text-lg">
                  {EXPERIENCE_CONTENT.arrival.subheading}
                </p>
              </div>

              <motion.button
                type="button"
                onClick={onEnterUniverse}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="pointer-events-auto mb-2 inline-flex min-h-[50px] items-center gap-2.5 rounded-full border border-butter/50 bg-cream/95 px-8 py-3 text-sm font-semibold text-midnight shadow-[0_0_32px_rgba(255,229,158,0.36)] transition hover:bg-butter sm:text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-butter"
              >
                <span>{EXPERIENCE_CONTENT.arrival.cta}</span>
              </motion.button>
            </motion.section>
          )}

          {/* SCENE 02 — THE LITTLE WORLD */}
          {scene === 'world' && (
            <motion.section
              key="world"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.65, ease: EASE }}
              className="flex flex-1 flex-col items-center justify-between text-center"
            >
              <div className="mt-1 sm:mt-2">
                <p className="font-serif text-xl italic text-cream/85 sm:text-2xl">
                  {EXPERIENCE_CONTENT.world.lead}
                </p>
                <motion.h2
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.55, duration: 0.7, ease: EASE }}
                  className="mt-1 font-serif text-4xl font-medium text-cream text-glow-gold sm:text-6xl"
                >
                  {EXPERIENCE_CONTENT.world.reveal}
                </motion.h2>
              </div>

              <div className="flex flex-col items-center gap-3">
                <p className="text-xs text-cream/70">
                  {isTouch
                    ? EXPERIENCE_CONTENT.world.hintMobile
                    : EXPERIENCE_CONTENT.world.hintDesktop}
                </p>
                <motion.button
                  type="button"
                  onClick={onNextScene}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="pointer-events-auto inline-flex min-h-[48px] items-center gap-2 rounded-full border border-cream/30 bg-cream/95 px-7 py-2.5 text-sm font-semibold text-midnight shadow-glow transition hover:bg-butter focus:outline-none focus-visible:ring-2 focus-visible:ring-butter"
                >
                  <MailOpen className="h-4 w-4" />
                  <span>{EXPERIENCE_CONTENT.world.cta}</span>
                </motion.button>
              </div>
            </motion.section>
          )}

          {/* SCENE 03 — A LITTLE MESSAGE */}
          {scene === 'message' && (
            <motion.section
              key="message"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.65, ease: EASE }}
              className="flex flex-1 flex-col items-center justify-between text-center"
            >
              <div className="mt-1">
                <h2 className="font-serif text-3xl font-medium text-cream text-glow-soft sm:text-4xl">
                  {envelopeOpen
                    ? EXPERIENCE_CONTENT.message.salutation
                    : EXPERIENCE_CONTENT.message.prompt}
                </h2>
                {!envelopeOpen && (
                  <p className="mt-1.5 text-xs tracking-wide text-butter/90 sm:text-sm">
                    {EXPERIENCE_CONTENT.message.tapHint}
                  </p>
                )}
              </div>

              {!envelopeOpen ? (
                <motion.button
                  type="button"
                  onClick={onOpenEnvelope}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="pointer-events-auto inline-flex min-h-[48px] items-center gap-2 rounded-full border border-powder/60 bg-powder/95 px-7 py-2.5 text-sm font-semibold text-midnight shadow-[0_0_26px_rgba(246,196,210,0.42)] transition hover:bg-butter focus:outline-none focus-visible:ring-2 focus-visible:ring-butter"
                >
                  <MailOpen className="h-4 w-4" />
                  <span>Open the letter</span>
                </motion.button>
              ) : (
                <div className="flex w-full max-w-md flex-col items-center gap-3.5 sm:max-w-lg">
                  <motion.article
                    initial={{ opacity: 0, y: 28, scale: 0.94, rotate: -1.5 }}
                    animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                    transition={{ delay: 0.25, duration: 0.8, ease: EASE }}
                    className="pointer-events-auto paper-card soft-scroll relative max-h-[52vh] w-full overflow-y-auto rounded-[22px] px-6 py-6 text-left sm:max-h-[58vh] sm:px-9 sm:py-8"
                  >
                    <p className="font-hand text-2xl font-semibold text-[#6e4f73] sm:text-3xl">
                      {EXPERIENCE_CONTENT.message.salutation}
                    </p>
                    <div className="mt-3 space-y-3 font-hand text-[21px] leading-[1.4] text-[#3a3048] sm:text-[24px]">
                      {EXPERIENCE_CONTENT.message.paragraphs.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                    <p className="mt-4 text-right font-hand text-2xl font-semibold text-[#a85f79] sm:text-3xl">
                      {EXPERIENCE_CONTENT.message.closing}
                    </p>
                  </motion.article>

                  <motion.button
                    type="button"
                    onClick={onNextScene}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.65, duration: 0.5 }}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    className="pointer-events-auto inline-flex min-h-[48px] items-center gap-2 rounded-full border border-cream/30 bg-cream/95 px-7 py-2.5 text-sm font-semibold text-midnight shadow-glow transition hover:bg-butter focus:outline-none focus-visible:ring-2 focus-visible:ring-butter"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{EXPERIENCE_CONTENT.message.cta}</span>
                  </motion.button>
                </div>
              )}
            </motion.section>
          )}

          {/* SCENE 04 — MAKE A WISH */}
          {scene === 'wish' && (
            <motion.section
              key="wish"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.65, ease: EASE }}
              className="flex flex-1 flex-col items-center justify-between text-center"
            >
              <div className="mt-1">
                <AnimatePresence mode="wait">
                  {!wishMade ? (
                    <motion.h2
                      key="wish-before"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="font-serif text-3xl font-medium text-cream text-glow-soft sm:text-5xl"
                    >
                      {EXPERIENCE_CONTENT.wish.prompt}
                    </motion.h2>
                  ) : (
                    <motion.div
                      key="wish-after"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.35, duration: 0.8 }}
                    >
                      <h2 className="font-serif text-4xl font-medium italic text-butter text-glow-gold sm:text-5xl">
                        {EXPERIENCE_CONTENT.wish.after}
                      </h2>
                      <p className="mt-2 text-xs text-cream/75 sm:text-sm">
                        Look up — the sky heard you.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {!wishMade ? (
                <motion.button
                  type="button"
                  onClick={onMakeWish}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="pointer-events-auto inline-flex min-h-[50px] items-center gap-2 rounded-full border border-butter/60 bg-butter/95 px-8 py-3 text-sm font-semibold text-midnight shadow-[0_0_32px_rgba(255,210,117,0.48)] transition hover:bg-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-butter"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{EXPERIENCE_CONTENT.wish.cta}</span>
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  onClick={onNextScene}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9, duration: 0.6 }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="pointer-events-auto inline-flex min-h-[48px] items-center gap-2 rounded-full border border-cream/30 bg-cream/95 px-7 py-2.5 text-sm font-semibold text-midnight shadow-glow transition hover:bg-butter focus:outline-none focus-visible:ring-2 focus-visible:ring-butter"
                >
                  <span>{EXPERIENCE_CONTENT.wish.nextCta}</span>
                  <ChevronRight className="h-4 w-4" />
                </motion.button>
              )}
            </motion.section>
          )}

          {/* SCENE 05 — THE NEW YEAR TRANSITION */}
          {scene === 'newyear' && (
            <motion.section
              key="newyear"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.65, ease: EASE }}
              className="flex flex-1 flex-col items-center justify-between text-center"
            >
              <div className="mt-1 max-w-xl px-2">
                <AnimatePresence mode="wait">
                  {!isMidnight ? (
                    <motion.p
                      key={`line-${newYearLineIndex}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.55 }}
                      className="font-serif text-2xl italic text-cream text-glow-soft sm:text-4xl"
                    >
                      {EXPERIENCE_CONTENT.newyear.lines[newYearLineIndex] ??
                        EXPERIENCE_CONTENT.newyear.lines[0]}
                    </motion.p>
                  ) : (
                    <motion.div
                      key="midnight-reveal"
                      initial={{ opacity: 0, y: 12, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.85, ease: EASE }}
                    >
                      <h2 className="font-serif text-3xl font-semibold text-cream text-glow-gold sm:text-5xl">
                        {EXPERIENCE_CONTENT.newyear.midnightHeadline}
                      </h2>
                      <p className="mt-2 text-sm text-cream/85 sm:text-base">
                        {EXPERIENCE_CONTENT.newyear.midnightSub}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div>
                {!isMidnight ? (
                  <button
                    type="button"
                    onClick={onTriggerMidnight}
                    className="pointer-events-auto inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2 text-xs font-medium text-butter/95 transition hover:bg-cream/10 glass-pill focus:outline-none focus-visible:ring-2 focus-visible:ring-butter"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Jump to midnight</span>
                  </button>
                ) : (
                  <motion.button
                    type="button"
                    onClick={onNextScene}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7, duration: 0.6 }}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    className="pointer-events-auto inline-flex min-h-[50px] items-center gap-2 rounded-full border border-butter/50 bg-cream/95 px-8 py-3 text-sm font-semibold text-midnight shadow-[0_0_32px_rgba(255,229,158,0.4)] transition hover:bg-butter focus:outline-none focus-visible:ring-2 focus-visible:ring-butter"
                  >
                    <Gift className="h-4 w-4" />
                    <span>{EXPERIENCE_CONTENT.newyear.cta}</span>
                  </motion.button>
                )}
              </div>
            </motion.section>
          )}

          {/* SCENE 06 — THE FINAL SURPRISE */}
          {scene === 'gift' && (
            <motion.section
              key="gift"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.65, ease: EASE }}
              className="flex flex-1 flex-col items-center justify-between text-center"
            >
              <div className="mt-1">
                {!giftOpen ? (
                  <>
                    <h2 className="font-serif text-3xl font-medium text-cream text-glow-soft sm:text-5xl">
                      {EXPERIENCE_CONTENT.gift.prompt}
                    </h2>
                    <p className="mt-1.5 text-xs tracking-wide text-butter/90 sm:text-sm">
                      {EXPERIENCE_CONTENT.gift.tapHint}
                    </p>
                  </>
                ) : (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-xs font-medium uppercase tracking-[0.26em] text-butter/90"
                  >
                    For Valerie · Always
                  </motion.p>
                )}
              </div>

              {!giftOpen ? (
                <motion.button
                  type="button"
                  onClick={onOpenGift}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="pointer-events-auto inline-flex min-h-[50px] items-center gap-2 rounded-full border border-powder/60 bg-powder/95 px-8 py-3 text-sm font-semibold text-midnight shadow-[0_0_32px_rgba(246,196,210,0.45)] transition hover:bg-butter focus:outline-none focus-visible:ring-2 focus-visible:ring-butter"
                >
                  <Gift className="h-4 w-4" />
                  <span>Unwrap gift</span>
                </motion.button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.55, duration: 0.8, ease: EASE }}
                  className="pointer-events-auto flex w-full max-w-lg flex-col items-center gap-4"
                >
                  <div className="glass-pill soft-scroll max-h-[38vh] w-full overflow-y-auto rounded-[24px] px-5 py-5 text-center sm:px-7 sm:py-6">
                    <div className="space-y-2.5 font-hand text-[20px] leading-[1.38] text-cream sm:text-[23px]">
                      {EXPERIENCE_CONTENT.gift.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                    <p className="mt-4 font-serif text-sm italic text-butter/90 sm:text-base">
                      {EXPERIENCE_CONTENT.gift.epilogue}
                    </p>
                    <p className="mt-1 font-hand text-xl text-powder sm:text-2xl">
                      {EXPERIENCE_CONTENT.signature}
                    </p>
                  </div>

                  <motion.button
                    type="button"
                    onClick={onReplay}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-cream/35 bg-cream/95 px-7 py-2.5 text-sm font-semibold text-midnight shadow-glow transition hover:bg-butter focus:outline-none focus-visible:ring-2 focus-visible:ring-butter"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>{EXPERIENCE_CONTENT.gift.replayCta}</span>
                  </motion.button>
                </motion.div>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* FOOTER — Subtle Back / Skip navigation */}
      <footer className="flex items-center justify-between text-xs text-cream/65">
        <div>
          {canGoBack && (
            <button
              type="button"
              onClick={onPrevScene}
              aria-label="Previous scene"
              className="pointer-events-auto inline-flex min-h-[40px] items-center gap-1 rounded-full px-3.5 py-1.5 transition hover:bg-cream/10 hover:text-cream glass-pill focus:outline-none focus-visible:ring-2 focus-visible:ring-butter/70"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          )}
        </div>
        <div>
          {canSkip && (
            <button
              type="button"
              onClick={onNextScene}
              aria-label="Skip to next scene"
              className="pointer-events-auto inline-flex min-h-[40px] items-center gap-1 rounded-full px-3.5 py-1.5 transition hover:bg-cream/10 hover:text-cream glass-pill focus:outline-none focus-visible:ring-2 focus-visible:ring-butter/70"
            >
              <span>Skip</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
