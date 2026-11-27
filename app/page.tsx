"use client";

import { useEffect, useRef, useState } from "react";
import SparkleCanvas, { burst } from "@/components/SparkleCanvas";
import { playJingle } from "@/components/jingle";

const JOKES = [
  "Der Weihnachtsmann hat Deine Akte geprüft, Lorenz. Urteil: BRAV. Der Plätzchen-Vorfall wurde diskret archiviert. 🍪",
  "Wie nennt man Lorenz im Dezember? Kunkel Claus. 🎅",
  "Was sagt ein Schneemann zum anderen? „Riechst Du auch Möhren?“ ⛄",
  "Agenda der nächsten Telefonkonferenz: 1. Glühwein. 2. Plätzchen. 3. Sonstiges (entfällt). 📞",
  "Das Navi vom Weihnachtsmann sagt: „Route wird neu berechnet … Lorenz zuerst.“ 🛷",
  "Diese Website enthält 100 % recycelten Glitzer und 0 % Kalorien. Im Gegensatz zu den Plätzchen. ✨",
  "Rudolph hat nach Deinem Autogramm gefragt. Er tut so, als wäre er nicht neidisch. 🦌",
  "Erfolgsorientierte Prognose für KW1: 100 % Rausch, 0 % Rutsch. 📈",
  "Warum hat der Tannenbaum Lorenz angerufen? Er wollte endlich mal wieder richtig abgeschmückt werden. 🎄",
];

const TITLE = "Fromme Weihnacht,";
const NAME = "Lorenz!";

function Letters({ text, base = 0, className }: { text: string; base?: number; className?: string }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((word, w, words) => {
        const offset = words.slice(0, w).join(" ").length + (w ? 1 : 0);
        return (
          <span key={w} aria-hidden>
          <span className="word">
            {word.split("").map((ch, j) => {
              const i = offset + j;
              return (
                <span
                  key={j}
                  className="letter"
                  style={{ animationDelay: `${base + i * 0.07}s, ${base + 1 + i * 0.12}s` }}
                >
                  {ch}
                </span>
              );
            })}
          </span>
          {w < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </span>
  );
}

function Snowman() {
  return (
    <div className="snowman" aria-hidden>
      <div className="hat" />
      <div className="head">
        <span className="eye l" /><span className="eye r" />
        <span className="nose" />
        <span className="smile" />
        <span className="blush l" /><span className="blush r" />
      </div>
      <div className="scarf" />
      <div className="body">
        <span className="button b1" /><span className="button b2" />
        <span className="arm l" /><span className="arm r" />
      </div>
    </div>
  );
}

function Tree() {
  const lights = Array.from({ length: 16 });
  return (
    <div className="tree" aria-hidden>
      <div className="star">★</div>
      <div className="layer l1" />
      <div className="layer l2" />
      <div className="layer l3" />
      {lights.map((_, i) => (
        <span
          key={i}
          className="light"
          style={{
            left: `${50 + Math.sin(i * 1.9) * (12 + i * 2.2)}%`,
            top: `${16 + i * 4.6}%`,
            animationDelay: `${(i % 5) * 0.3}s`,
            background: ["#ff4d6d", "#ffd700", "#4ade80", "#7dd3fc", "#f9a8d4"][i % 5],
          }}
        />
      ))}
      <div className="trunk" />
    </div>
  );
}

function GiftBox() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const onOpen = () => {
    if (open) return setOpen(false);
    setOpen(true);
    const r = ref.current!.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 3, 140);
  };
  return (
    <div className="gift-wrap">
      <button ref={ref} className={`gift ${open ? "open" : ""}`} onClick={onOpen} aria-label="Geschenk öffnen">
        <span className="lid"><span className="bow">🎀</span></span>
        <span className="box" />
      </button>
      <p className="hint">{open ? "Nochmal klicken zum Wiedereinpacken (sehr nachhaltig)" : "👆 Psst, Lorenz … mach mich auf!"}</p>
      <div className={`gift-msg ${open ? "show" : ""}`} role="status">
        <h3>Amtlicher Gutschein</h3>
        <p>
          Gültig für <b>einen (1) unbegrenzten Plätzchenvorrat*</b>, ein Nickerchen von
          legendärer Länge und null Telefonkonferenzen bis KW2.
        </p>
        <small>*Solange der Vorrat reicht. Er reicht nicht. Der Weihnachtsmann hat trotzdem unterschrieben. 🎅</small>
      </div>
    </div>
  );
}

function NiceMeter() {
  const [v, setV] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setTimeout(() => setV(99.7), 200);
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section className="card meter" ref={ref}>
      <h2>Brav-oder-Frech-Scan™</h2>
      <p className="sub">Proband: <b>Lorenz Kunkel</b> <small>(froh)</small> · Geprüft von: 3 Elfen &amp; 1 misstrauische Katze</p>
      <div className="bar">
        <div className="fill" style={{ width: `${v}%` }}>
          <span>{v > 0 ? "99,7 % BRAV" : ""}</span>
        </div>
      </div>
      <p className={`note ${v > 0 ? "show" : ""}`}>
        Die fehlenden 0,3 %? Das letzte Plätzchen ist auf mysteriöse Weise verschwunden.
        Wir urteilen nicht. (Ein bisschen schon.)
      </p>
    </section>
  );
}

function Jokes() {
  const [i, setI] = useState(0);
  const [k, setK] = useState(0);
  const next = (e: React.MouseEvent) => {
    setI((p) => (p + 1 + Math.floor(Math.random() * (JOKES.length - 1))) % JOKES.length);
    setK((p) => p + 1);
    burst(e.clientX, e.clientY, 40);
  };
  return (
    <section className="card jokes">
      <h2>Elfen-geprüfte Witzestunde</h2>
      <p key={k} className="joke">{JOKES[i]}</p>
      <button className="btn" onClick={next}>Noch einer! 🤭</button>
    </section>
  );
}

export default function Page() {
  const [snow, setSnow] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const t = setTimeout(() => burst(window.innerWidth / 2, window.innerHeight / 3, 160), 1700);
    return () => clearTimeout(t);
  }, []);

  const jingle = () => {
    if (playing) return;
    setPlaying(true);
    const ms = playJingle();
    setTimeout(() => setPlaying(false), ms);
  };

  const levels = ["Sanft", "Gemütlich", "Gestöber", "KUNKEL-LEVEL"];

  return (
    <main className={playing ? "dancing" : ""}>
      <div className="sky" aria-hidden>
        {mounted &&
          Array.from({ length: 70 }).map((_, i) => (
            <span
              key={i}
              className="twinkle"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 70}%`,
                animationDelay: `${Math.random() * 4}s`,
                transform: `scale(${0.4 + Math.random()})`,
              }}
            />
          ))}
        <div className="moon" />
        <div className="sleigh">🛷🦌🦌<span className="santa">🎅</span></div>
      </div>

      <SparkleCanvas snowLevel={[0.6, 1, 2.4, 4.5][snow]} />

      <div className="garland" aria-hidden>
        {["🔴", "🟡", "🟢", "🔵", "🟣", "🔴", "🟡", "🟢", "🔵"].map((o, i) => (
          <span key={i} className="ornament" style={{ animationDelay: `${i * 0.2}s` }}>
            <span className="string" />
            {o}
          </span>
        ))}
      </div>

      <header className="hero">
        <h1>
          <Letters text={TITLE} className="title" />
          <Letters text={NAME} base={1.1} className="name" />
        </h1>
        <p className="tagline">
          Du alter <em>Haudegen</em>, gönn Dir die <em>God-Packs</em> und stolper
          gut und <em>beschwipst</em> ins neue Jährchen! 🥂
        </p>
        <div className="controls">
          <button className="btn red" onClick={jingle} disabled={playing}>
            {playing ? "🎶 Es bimmelt …" : "🔔 Jingle abspielen"}
          </button>
          <button className="btn green" onClick={() => setSnow((s) => (s + 1) % 4)}>
            ❄️ Schnee: {levels[snow]}
          </button>
        </div>
      </header>

      <section className="scene">
        <Tree />
        <GiftBox />
        <Snowman />
      </section>

      <div className="grid">
        <NiceMeter />
        <Jokes />
      </div>

      <section className="card wishes">
        <h2>Wünsche, frisch vom Nordpol</h2>
        <ul>
          <li style={{ animationDelay: "0s" }}>🍪 Plätzchen, die nie alle werden</li>
          <li style={{ animationDelay: ".15s" }}>😴 Nickerchen ohne Wecker</li>
          <li style={{ animationDelay: ".3s" }}>📞 Telefonkonferenzen, die pünktlich enden</li>
          <li style={{ animationDelay: ".45s" }}>🎁 Geschenke, die Du wirklich wolltest</li>
          <li style={{ animationDelay: ".6s" }}>🥂 Einen funkelnden Rausch ins neue Jahr</li>
        </ul>
        <div className="letter-card">
          <p>
            Vielen Dank für die herzerwärmende Grußkarte und die
            erfolgsorientierten Telefonkonferenzen.
          </p>
          <p>Ich wünsche Dir alles Gute für neue Jahr – und noch mehr fürs alte.</p>
          <p className="sign">
            <u>Feierliche Grüße</u>
            <br />
            <b>Jonas</b> <small>(frohlockend)</small>
          </p>
        </div>
      </section>

      <footer>
        Gemacht mit ❤️, Glitzer und einer unverantwortlichen Menge heißer Schokolade · Überall klicken für Extra-Glitzer ✨
      </footer>
    </main>
  );
}
