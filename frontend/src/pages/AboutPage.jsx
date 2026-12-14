import styles from "./AboutPage.module.css";

const PASI = [
  {
    titlu: "Adaugi endpoint-urile",
    text: "Pentru fiecare endpoint completezi calea, metoda HTTP, categoria și o descriere scurtă.",
  },
  {
    titlu: "Documentezi și bifezi",
    text: "Când documentația unui endpoint este completă, îl marchezi ca documentat direct din listă.",
  },
  {
    titlu: "Urmărești acoperirea",
    text: "Procentul de endpoint-uri documentate apare deasupra listei și arată cât a mai rămas de scris.",
  },
];

const ARHITECTURA = [
  {
    nume: "Interfață",
    tehnologie: "React 19 și Vite",
    detalii: ["Rutare cu React Router", "Sesiune păstrată în browser", "Servită de nginx"],
  },
  {
    nume: "API",
    tehnologie: "Node.js și Express",
    detalii: ["Autentificare cu JWT", "Parole criptate cu bcrypt", "Validare pe server"],
  },
  {
    nume: "Bază de date",
    tehnologie: "MariaDB 11",
    detalii: ["Chei străine între tabele", "Interogări parametrizate", "Date păstrate într-un volum"],
  },
];

const CONEXIUNI = ["HTTP, JSON și token JWT", "SQL parametrizat"];

const URMEAZA = [
  "Import din fișiere OpenAPI (YAML sau JSON)",
  "Generarea automată a paginilor de documentație",
  "Căutare în documentația publicată",
  "Versiuni pentru fiecare API",
  "Teme personalizabile pentru documentație",
  "Publicare pe subdomeniu sau export ca arhivă ZIP",
];

export default function AboutPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>Despre Nexora</h1>
        <p>
          Nexora ține evidența endpoint-urilor unui API și a stării documentației lor, ca echipa să știe
          în orice moment ce este gata și ce mai trebuie scris.
        </p>
      </header>

      <section className={styles.section} aria-labelledby="pasi-title">
        <h2 id="pasi-title">Cum funcționează</h2>
        <ol className={styles.steps}>
          {PASI.map((pas, index) => (
            <li key={pas.titlu}>
              <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
              <div>
                <h3>{pas.titlu}</h3>
                <p>{pas.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.section} aria-labelledby="arhitectura-title">
        <h2 id="arhitectura-title">Cum este construit</h2>
        <p className={styles.sectionLead}>
          Trei servicii pornite împreună cu Docker Compose. Fiecare utilizator vede doar endpoint-urile lui.
        </p>
        <div className={styles.diagram}>
          {ARHITECTURA.map((nivel, index) => (
            <div className={styles.tierGroup} key={nivel.nume}>
              <div className={`panel ${styles.tier}`}>
                <h3>{nivel.nume}</h3>
                <p className={styles.tech}>{nivel.tehnologie}</p>
                <ul>
                  {nivel.detalii.map((detaliu) => <li key={detaliu}>{detaliu}</li>)}
                </ul>
              </div>
              {index < CONEXIUNI.length && (
                <div className={styles.link}>
                  <span>{CONEXIUNI[index]}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="urmeaza-title">
        <h2 id="urmeaza-title">Ce urmează</h2>
        <ul className={styles.roadmap}>
          {URMEAZA.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>
    </main>
  );
}
