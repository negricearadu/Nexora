import styles from "./EndpointPath.module.css";

// Permite ruperea rândului înainte de fiecare „/”, ca o cale lungă să nu se rupă în mijlocul unui cuvânt.
// <wbr> nu adaugă text, deci conținutul elementului rămâne identic cu calea.
function withBreaks(text, key) {
  return text.split("/").flatMap((chunk, index) =>
    index === 0 ? [chunk] : [<wbr key={`${key}-${index}`} />, `/${chunk}`],
  );
}

// Afișează calea ca în documentațiile API: parametrii de forma {id} sunt evidențiați.
export default function EndpointPath({ path }) {
  const parts = path.split(/(\{[^}]+\})/g).filter(Boolean);

  return (
    <span className={styles.path}>
      {parts.map((part, index) =>
        part.startsWith("{") && part.endsWith("}") ? (
          <span key={index} className={styles.param}>{part}</span>
        ) : (
          withBreaks(part, index)
        ),
      )}
    </span>
  );
}
