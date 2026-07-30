"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import { ParticleField, GlowSphere } from "./particle-field";
import { Play } from "lucide-react";

const STORAGE_KEY = "sv-intro-shown";

export function CinematicIntro() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
    const already = sessionStorage.getItem(STORAGE_KEY);
    if (!already) {
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    const letters = logoRef.current?.querySelectorAll(".sv-letter") ?? [];
    const tl = gsap.timeline({
      onComplete: () => {
        finish();
      },
    });

    tl.set(overlayRef.current, { opacity: 1 });
    tl.fromTo(
      letters,
      { y: 60, opacity: 0, rotateX: -90 },
      { y: 0, opacity: 1, rotateX: 0, stagger: 0.05, duration: 0.9, ease: "back.out(1.7)" }
    );
    tl.fromTo(
      taglineRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
      "-=0.3"
    );
    tl.fromTo(
      barRef.current,
      { scaleX: 0 },
      { scaleX: 1, duration: 1.1, ease: "power2.inOut", transformOrigin: "left" },
      "-=0.2"
    );
    tl.to({}, { duration: 0.6 });
    tl.to(overlayRef.current, { opacity: 0, duration: 0.7, ease: "power2.inOut" });

    const skipHandler = () => {
      tl.progress(1);
    };
    skipRef.current?.addEventListener("click", skipHandler);

    return () => {
      skipRef.current?.removeEventListener("click", skipHandler);
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  function finish() {
    sessionStorage.setItem(STORAGE_KEY, "1");
    setVisible(false);
  }

  if (!mounted || !visible) return null;

  const word = "StreamVerse";

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-black opacity-0"
    >
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 0, 9], fov: 55 }} gl={{ antialias: true }}>
          <ambientLight intensity={0.4} />
          <pointLight position={[5, 5, 5]} intensity={1.2} color="#a855f7" />
          <pointLight position={[-5, -3, -2]} intensity={0.8} color="#06b6d4" />
          <ParticleField />
          <GlowSphere />
        </Canvas>
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black" />

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div
          ref={logoRef}
          className="flex select-none [perspective:800px] text-5xl font-black tracking-tight sm:text-7xl"
        >
          {word.split("").map((char, i) => (
            <span
              key={i}
              className="sv-letter inline-block bg-gradient-to-br from-fuchsia-400 via-violet-400 to-cyan-300 bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(168,85,247,0.45)]"
            >
              {char}
            </span>
          ))}
        </div>
        <p ref={taglineRef} className="mt-4 text-sm font-medium uppercase tracking-[0.4em] text-white/60 opacity-0">
          Watch. Create. Belong.
        </p>
        <div className="mt-8 h-[2px] w-64 overflow-hidden rounded-full bg-white/10">
          <div ref={barRef} className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400" />
        </div>
      </div>

      <button
        ref={skipRef}
        className="group absolute bottom-8 right-8 z-20 flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white/70 backdrop-blur-md transition hover:border-white/30 hover:bg-white/10 hover:text-white"
      >
        <Play className="h-3.5 w-3.5" />
        Skip intro
      </button>
    </div>
  );
}
