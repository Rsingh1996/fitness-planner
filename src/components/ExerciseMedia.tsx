import { useEffect, useState } from 'react';

/**
 * Renders an exact exercise demonstration with explicit loading, error and
 * reduced-motion states. Per the product contract, a missing or failed
 * demonstration must never fall back to a generic image or another
 * exercise's media — it must show a clear "unavailable" state plus full
 * text instructions so the user can still train safely.
 */
export type ExerciseMediaProps = {
  /** Direct URL to the demonstration image or GIF. */
  src: string;
  /** Descriptive alt text; also used as the fallback heading. */
  alt: string;
  /** Full text instructions shown always, and emphasized when media fails. */
  instructions?: string[];
  /** Optional extra class name for layout placement. */
  className?: string;
  /** Load the active Train demonstration immediately; defer long Library grids. */
  loading?: 'eager' | 'lazy';
};

export default function ExerciseMedia({ src, alt, instructions = [], className, loading = 'eager' }: ExerciseMediaProps) {
  const [loadedSrc, setLoadedSrc] = useState<string>();
  const [failedSrc, setFailedSrc] = useState<string>();
  const [reducedMotion, setReducedMotion] = useState(false);
  const status: 'loading' | 'loaded' | 'error' = failedSrc === src ? 'error' : loadedSrc === src ? 'loaded' : 'loading';

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(query.matches);
    const onChange = () => setReducedMotion(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  if (status === 'error') {
    return (
      <div className={`media-state media-error ${className || ''}`} role="status">
        <strong>Demonstration unavailable</strong>
        <p>We could not load the exact demonstration for this exercise. Follow the written steps below with careful, controlled technique.</p>
        {instructions.length > 0 && (
          <ol className="media-instructions">
            {instructions.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        )}
      </div>
    );
  }

  if (reducedMotion) {
    return (
      <div className={`media-state media-paused ${className || ''}`} role="status">
        <strong>Animation paused</strong>
        <p>Your device requests reduced motion. Use the written setup and movement steps instead.</p>
        {instructions.length > 0 && (
          <ol className="media-instructions">
            {instructions.map((step, index) => <li key={index}>{step}</li>)}
          </ol>
        )}
      </div>
    );
  }

  return (
    <div className={`media-frame ${className || ''}`} aria-busy={status === 'loading'} data-media-status={status}>
      {status === 'loading' && (
        <div className="media-state media-loading" role="status">
          Loading demonstration…
        </div>
      )}
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        className={status === 'loaded' ? 'is-loaded' : 'is-loading'}
        onLoad={() => {
          setFailedSrc(undefined);
          setLoadedSrc(src);
        }}
        onError={() => {
          setLoadedSrc(undefined);
          setFailedSrc(src);
        }}
      />
      {instructions.length > 0 && (
        <p className="media-caption">Watch one complete repetition before you begin.</p>
      )}
    </div>
  );
}
