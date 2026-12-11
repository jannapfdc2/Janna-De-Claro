import { useEffect, useRef, useState } from 'react';

// A concise, illustrative Industrial Engineering workflow.
const stages = [
  { label: 'Observe', title: 'Observe the work.', detail: 'Understand the task, people involved, and the current situation.' },
  { label: 'Analyze', title: 'Analyze the process.', detail: 'Trace the steps, information, handoffs, and points of friction.' },
  { label: 'Improve', title: 'Identify practical improvements.', detail: 'Look for clearer steps, fewer gaps, and more useful ways to organize the work.' },
  { label: 'Document', title: 'Document the agreed approach.', detail: 'Turn the process into a clear reference, checklist, or workflow.' },
];

const nodeCenters = [120, 360, 600, 840];

export default function AnimatedWorkflow() {
  const frameRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame: number | null = null;

    const measure = () => {
      frame = null;
      const container = frameRef.current;
      const sticky = stickyRef.current;
      if (!container || !sticky) return;

      const top = container.getBoundingClientRect().top;
      const range = Math.max(1, container.offsetHeight - sticky.offsetHeight);
      const startLine = window.innerHeight * 0.58;
      const fraction = Math.max(0, Math.min(1, (startLine - top) / range));
      const next = Math.min(stages.length - 1, Math.round(fraction * (stages.length - 1)));
      setActive(current => current === next ? current : next);
    };

    const onScroll = () => {
      if (frame === null) frame = window.requestAnimationFrame(measure);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || viewport.scrollWidth <= viewport.clientWidth + 1) return;

    const target = nodeCenters[active] / 960 * viewport.scrollWidth - viewport.clientWidth / 2;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    viewport.scrollTo({
      left: Math.max(0, Math.min(target, viewport.scrollWidth - viewport.clientWidth)),
      behavior: reduceMotion ? 'instant' : 'smooth',
    });
  }, [active]);

  const nodeClass = (index: number) =>
    'awf-node' + (index < active ? ' is-done' : '') + (index === active ? ' is-active' : '');
  const arrowClass = (destination: number) =>
    'awf-arrow' + (active >= destination ? ' is-done' : '');

  return (
    <section className="awf-story" aria-labelledby="awf-method-label">
      <div className="awf-meta">
        <h3 id="awf-method-label" className="workflow-case-label">MY INDUSTRIAL ENGINEERING WORKFLOW</h3>
        <span>Scroll to explore · {String(active + 1).padStart(2, '0')} / 04</span>
      </div>

      <div className="awf-scroll-frame" ref={frameRef}>
        <div className="awf-sticky-panel" ref={stickyRef}>
          <div
            className="awf-flow-viewport"
            ref={viewportRef}
            role="img"
            aria-label="Four-stage Industrial Engineering workflow: Observe, Analyze, Improve, and Document."
          >
            <svg className="awf-flow-svg" viewBox="0 0 960 210" aria-hidden="true" focusable="false">
              <defs>
                <marker id="awf-forward-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                  <path d="M0 0 L7 3.5 L0 7 Z" fill="#aab6c6" />
                </marker>
              </defs>

              <path className={arrowClass(1)} d="M200 87 H280" markerEnd="url(#awf-forward-arrow)" stroke="#aab6c6" fill="none" />
              <path className={arrowClass(2)} d="M440 87 H520" markerEnd="url(#awf-forward-arrow)" stroke="#aab6c6" fill="none" />
              <path className={arrowClass(3)} d="M680 87 H760" markerEnd="url(#awf-forward-arrow)" stroke="#aab6c6" fill="none" />

              <g className={nodeClass(0)}>
                <rect className="awf-shape" x="40" y="49" width="160" height="76" rx="38" fill="#26354d" stroke="#8998af" />
                <text className="awf-node-text" x="120" y="92" textAnchor="middle" fill="#f4f1eb">Observe</text>
              </g>
              <g className={nodeClass(1)}>
                <rect className="awf-shape" x="280" y="49" width="160" height="76" rx="7" fill="#26354d" stroke="#8998af" />
                <text className="awf-node-text" x="360" y="92" textAnchor="middle" fill="#f4f1eb">Analyze</text>
              </g>
              <g className={nodeClass(2)}>
                <path className="awf-shape" d="M600 36 L680 87 L600 138 L520 87 Z" fill="#26354d" stroke="#8998af" />
                <text className="awf-node-text" x="600" y="92" textAnchor="middle" fill="#f4f1eb">Improve</text>
              </g>
              <g className={nodeClass(3)}>
                <path className="awf-shape" d="M760 49 H920 V125 Q880 109 840 125 Q800 141 760 125 Z" fill="#26354d" stroke="#8998af" />
                <text className="awf-node-text" x="840" y="92" textAnchor="middle" fill="#f4f1eb">Document</text>
              </g>

              <g className="awf-shape-captions" textAnchor="middle">
                <text x="120" y="158">CURRENT STATE</text>
                <text x="360" y="158">FINDINGS</text>
                <text x="600" y="158">BETTER WAY</text>
                <text x="840" y="158">CLEAR REFERENCE</text>
              </g>
            </svg>
          </div>

          <div className="awf-live-description" aria-live="off">
            <span className="awf-description-number">{String(active + 1).padStart(2, '0')} / 04</span>
            <div key={active} className="awf-description-copy">
              <h4>{stages[active].title}</h4>
              <p>{stages[active].detail}</p>
            </div>
          </div>
          <div className="awf-step-progress" aria-hidden="true">
            {stages.map((stage, index) => <span key={stage.label} className={index <= active ? 'is-reached' : ''} />)}
          </div>
        </div>

        <ol className="awf-scroll-cues" aria-label="Scroll through the four workflow stages">
          {stages.map((stage, index) => (
            <li key={stage.label} className={index === active ? 'is-active' : ''} aria-current={index === active ? 'step' : undefined}>
              <span className="awf-cue-number">{String(index + 1).padStart(2, '0')}</span>
              <span>{stage.label}</span>
            </li>
          ))}
        </ol>
      </div>

      <p className="awf-method-note">
        A general approach I use to understand work and create practical, well-documented support.
      </p>
    </section>
  );
}
