"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import type { PortfolioProject } from "./MiragePortfolioExperience";
import styles from "./MirageProjectDetail.module.css";

type MirageProjectDetailProps = {
  project: PortfolioProject;
  projects: PortfolioProject[];
  onClose: () => void;
  onSelect: (index: number) => void;
};

export function MirageProjectDetail({
  project,
  projects,
  onClose,
  onSelect,
}: MirageProjectDetailProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);

  const index = projects.findIndex((p) => p.id === project.id);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const gallery =
    project.gallery && project.gallery.length > 0
      ? project.gallery
      : [project.image];

  // Match carousel: NEXT = DIFC → Biotherm (descending index)
  const goPrev = useCallback(() => {
    if (index < 0) return;
    onSelect((index + 1) % projects.length);
  }, [index, onSelect, projects.length]);

  const goNext = useCallback(() => {
    if (index < 0) return;
    onSelect((index - 1 + projects.length) % projects.length);
  }, [index, onSelect, projects.length]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, goPrev, goNext]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.load();
    v.muted = muted;
    v.play().catch(() => {});
    setPlaying(true);
  }, [project.id]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = muted;
  }, [muted]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <div
      ref={overlayRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mirage-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.sheet}>
        <header className={styles.sheetHeader}>
          <div className={styles.sheetMetaTop}>
            <span className={styles.indexTag}>
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(projects.length).padStart(2, "0")}
            </span>
            {project.year ? (
              <span className={styles.yearTag}>{project.year}</span>
            ) : null}
          </div>

          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close project detail"
            data-cursor="hover"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <div className={styles.sheetBody}>
          <aside className={styles.infoCol}>
            <p className={styles.client}>{project.client || "Featured work"}</p>
            <h2 id="mirage-detail-title" className={styles.title}>
              {project.title}
            </h2>
            {project.role ? (
              <p className={styles.role}>{project.role}</p>
            ) : null}
            {project.description ? (
              <p className={styles.description}>{project.description}</p>
            ) : null}

            <div className={styles.actions}>
              {project.link ? (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.visitBtn}
                  data-cursor="hover"
                >
                  <span>Visit project</span>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <line x1="7" y1="17" x2="17" y2="7" />
                    <polyline points="7 7 17 7 17 17" />
                  </svg>
                </a>
              ) : null}
            </div>

            <div className={styles.sheetNav}>
              <button
                type="button"
                className={styles.sheetNavBtn}
                onClick={goPrev}
                data-cursor="hover"
                aria-label={`Previous: ${prev.title}`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                <span>
                  <small>PREV</small>
                  {prev.title}
                </span>
              </button>
              <button
                type="button"
                className={styles.sheetNavBtn}
                onClick={goNext}
                data-cursor="hover"
                aria-label={`Next: ${next.title}`}
              >
                <span>
                  <small>NEXT</small>
                  {next.title}
                </span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </aside>

          <div className={styles.mediaCol}>
            <div className={styles.videoStage}>
              <video
                ref={videoRef}
                className={styles.video}
                src={project.video}
                poster={project.image}
                playsInline
                loop
                muted={muted}
                autoPlay
                preload="auto"
                aria-label={`${project.title} reel`}
              />
              <div className={styles.videoControls}>
                <button
                  type="button"
                  className={styles.controlBtn}
                  onClick={togglePlay}
                  data-cursor="hover"
                  aria-label={playing ? "Pause video" : "Play video"}
                >
                  {playing ? "Pause" : "Play"}
                </button>
                <button
                  type="button"
                  className={styles.controlBtn}
                  onClick={() => setMuted((m) => !m)}
                  data-cursor="hover"
                  aria-label={muted ? "Unmute video" : "Mute video"}
                >
                  {muted ? "Unmute" : "Mute"}
                </button>
              </div>
            </div>

            <div className={styles.gallery}>
              <h3 className={styles.galleryLabel}>Stills</h3>
              <div className={styles.galleryGrid}>
                {gallery.map((src, i) => (
                  <figure key={`${src}-${i}`} className={styles.galleryItem}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`${project.title} still ${i + 1}`}
                      loading="eager"
                    />
                  </figure>
                ))}
                {/* Related frames from neighboring projects for a richer board */}
                {[prev, next]
                  .filter((p) => p.id !== project.id)
                  .map((p) => (
                    <button
                      key={`related-${p.id}`}
                      type="button"
                      className={styles.galleryRelated}
                      onClick={() =>
                        onSelect(projects.findIndex((x) => x.id === p.id))
                      }
                      data-cursor="hover"
                      aria-label={`Open ${p.title}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt="" />
                      <span>{p.title}</span>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MirageProjectDetail;
