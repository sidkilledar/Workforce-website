"use client";

import "./straw-demo.css";
import { useAutoplay } from "./use-autoplay";

type Message = { from: "manager" | "straw"; text: string };

const senderLabel: Record<Message["from"], string> = {
  manager: "You",
  straw: "Straw",
};

const RULE_TEXT = "Always schedule two supervisors on Fridays";

const messages: Message[] = [
  { from: "manager", text: RULE_TEXT },
  {
    from: "straw",
    text: "Save this as a rule? I’ll apply it to future Friday schedules.",
  },
  { from: "manager", text: "Yes, save it." },
  { from: "straw", text: "Saved. I’ll schedule two supervisors on Fridays." },
];

// Quick beats, then a longer hold on the saved state before it loops.
const durations = [1300, 1500, 1300, 3200];

/** Teaching Straw a rule: it asks first, and saves only after the confirmation. */
export function StrawRuleExample() {
  const { ref, index, holdProps } = useAutoplay(messages.length, durations);
  const saved = index === messages.length - 1;

  return (
    <section
      ref={ref}
      className="straw-demo__memory"
      aria-label="Teaching Straw a rule"
      {...holdProps}
    >
      <h4 className="straw-demo__panel-title">Teach Straw a rule</h4>
      <p className="straw-demo__hint">
        New instructions are only remembered after you confirm them.
      </p>
      <section className="straw-demo__chat" data-channel="app" aria-label="Conversation in Straw assistant panel">
        <header className="straw-demo__chat-head">Straw assistant panel</header>
        <ol className="straw-demo__messages">
          {messages.slice(0, index + 1).map((m, i) => (
            <li key={i} className="straw-demo__msg" data-from={m.from}>
              <span className="straw-demo__sender">{senderLabel[m.from]}</span>
              <span className="straw-demo__bubble">{m.text}</span>
            </li>
          ))}
        </ol>
      </section>
      {saved ? (
        <>
          <p className="straw-demo__status" data-tone="done" role="status">
            Rule saved
          </p>
          <ul className="straw-demo__rules" aria-label="Saved rules">
            <li>{RULE_TEXT}</li>
          </ul>
        </>
      ) : null}
    </section>
  );
}
