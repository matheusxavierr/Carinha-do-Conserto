export default function SectionTitle({ eyebrow, children, intro, light = false }) {
  return (
    <div className={`section-title ${light ? "light" : ""}`}>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{children}</h2>
      </div>
      {intro && <p className="section-intro">{intro}</p>}
    </div>
  );
}
