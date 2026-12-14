"use client";

import "./straw-scene.css";
import {
  sceneConfigs,
  sceneDurations,
  sceneScenes,
  type SceneIndustry,
} from "./straw-scene-data";
import { useAutoplay } from "./use-autoplay";

/**
 * A short, wordless-first product story: the cards for staffing, forecasting,
 * stock, and tasks come together, a busy day triggers cover and a reorder, the
 * team is told, and the manager approves. A caption explains each step.
 * Sample data throughout.
 */
export function StrawScene({
  industry = "restaurants",
}: {
  industry?: SceneIndustry;
}) {
  const c = sceneConfigs[industry];
  const { ref, index, paused, togglePaused, holdProps } = useAutoplay(
    sceneScenes,
    sceneDurations,
  );

  return (
    <div
      className="scene"
      data-scene={index}
      ref={ref}
      role="group"
      aria-label="Straw product preview"
      {...holdProps}
    >
      <div className="scene__stage" aria-hidden="true">
        <svg className="scene__lines" viewBox="0 0 160 100" preserveAspectRatio="none" focusable="false">
          <path className="scene__line scene__line--a" d="M80 23V29M44 34V29H116V34" />
        </svg>

        <div className="scene__brand">
          <span className="scene__word">Straw</span>
          <span className="scene__tag">The whole operation, connected.</span>
        </div>

        <div className="scene__card scene__card--forecast">
          <h4>{c.forecast.title}</h4>
          <div className="scene__bars">
            {c.forecast.bars.map((h, i) => (
              <i key={i} style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>

        <div className="scene__card scene__card--shifts">
          <h4>{c.shifts.title}</h4>
          {c.shifts.rows.map(([day, hours, w], i) => (
            <p key={day} className={i === c.shifts.hot ? "is-hot" : undefined}>
              <span>{day}</span>
              <i style={{ width: `${w}%` }} />
              <em>{hours}</em>
            </p>
          ))}
        </div>

        <div className="scene__card scene__card--stock">
          <h4>{c.stock.title}</h4>
          {c.stock.rows.map(([name, qty], i) => (
            <p key={name} className={i === c.stock.hot ? "is-hot" : undefined}>
              <span>{name}</span>
              <em>{qty}</em>
            </p>
          ))}
          <div className="scene__foot">
            <span className="scene__badge scene__badge--req">Approval required</span>
            <span className="scene__badge scene__badge--prep">Reorder prepared</span>
            <span className="scene__act">
              <b className="scene__btn">Approve</b>
              <b className="scene__ok">Approved</b>
            </span>
          </div>
        </div>

        <div className="scene__card scene__card--team">
          <h4>{c.team.title}</h4>
          <p>
            <span>{c.team.line}</span>
          </p>
        </div>

        <div className="scene__card scene__card--today">
          <h4>{c.today.title}</h4>
          {c.today.items.map((t) => (
            <p key={t} className="is-check">
              <span>{t}</span>
            </p>
          ))}
        </div>

        <div className="scene__card scene__card--tools">
          <h4>Your existing tools</h4>
          <div className="scene__grid">
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>

        <div className="scene__chips">
          <span>Team notified</span>
          <span>Task assigned</span>
          <span>Records synced</span>
        </div>
      </div>

      <p className="scene__caption">{c.captions[index]}</p>

      <button
        type="button"
        className="scene__toggle"
        aria-pressed={paused}
        onClick={togglePaused}
      >
        {paused ? "Play animation" : "Pause animation"}
      </button>
    </div>
  );
}
