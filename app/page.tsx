export default function Home() {
  return (
    <main className="av-main">
      <section className="av-hero">
        <h1 className="flicker">ARCADE VAULT</h1>
        <p className="sub">
          INSERT COIN <span className="blink">_</span>
        </p>
        <div className="detail-actions" style={{ justifyContent: "center" }}>
          <button className="btn lg pulse">START GAME</button>
        </div>
      </section>
    </main>
  );
}
