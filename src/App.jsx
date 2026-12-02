import { useEffect, useMemo, useState } from "react";
import {
  onAuthStateChanged, signInAnonymously, signInWithEmailAndPassword, signOut
} from "firebase/auth";
import {
  collection, doc, getDocs, getFirestore, serverTimestamp, setDoc
} from "firebase/firestore";
import { auth } from "./firebase";

const db = getFirestore();

const CANDIDATES = [
  {
    number: "13",
    name: "Luiz Inácio Lula da Silva",
    party: "PT - Partido dos Trabalhadores",
    image: "https://f.i.uol.com.br/fotografia/2026/08/12/17865483826a7c909e67776_1786548382_3x2_xl.jpg"
  },
  {
    number: "22",
    name: "Flávio Bolsonaro",
    party: "PL - Partido Liberal",
    image: "https://uploads.folhavitoria.com.br/imagens/2026/08/Flavio-Bolsonaro.-Foto-TSE.jpg"
  },
  {
    number: "45",
    name: "Ciro Gomes",
    party: "PSDB - Partido da Social Democracia Brasileira",
    image: "https://images.openai.com/static-rsc-4/0-xx018nfJ2Y7K_sbK2x-VY2NBbV6Vs3157wyWNpn9B2lfVFanQJnrVly7p2pyrHwl7L8VwZz-1Q3VuRdv7ZTvtqag0gzhykNLQnumBiuZrR-WbodhTm-CjPZc_Hp9NhtVG_1PNJJRrdwA1sTiQ9YYQxzPBac8WcCShDR7qYwObuPWhuokoXSPPlzsR33MDG?purpose=fullsize"
  }
];

export default function App() {
  const [user, setUser] = useState(null);
  const [digits, setDigits] = useState("");
  const [blank, setBlank] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("Digite o número do candidato");
  const [error, setError] = useState("");
  const [imageFailed, setImageFailed] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => onAuthStateChanged(auth, async (current) => {
    if (current) {
      setUser(current);
      return;
    }
    setUser(null);
    try {
      await signInAnonymously(auth);
    } catch (e) {
      console.error("Erro ao iniciar sessão:", e);
      setError("Não foi possível iniciar a sessão. Verifique o Firebase Authentication.");
    }
  }), []);

  const candidate = useMemo(
    () => CANDIDATES.find((item) => item.number === digits),
    [digits]
  );

  useEffect(() => setImageFailed(false), [digits, blank]);

  useEffect(() => {
    if (!adminMode || !user || user.isAnonymous) return undefined;
    let active = true;

    async function loadResults() {
      try {
        const snapshot = await getDocs(collection(db, "votos"));
        const counts = { "13": 0, "22": 0, "44": 0, BRANCO: 0 };

        snapshot.forEach((item) => {
          const vote = item.data();
          if (Object.prototype.hasOwnProperty.call(counts, vote.numero)) {
            counts[vote.numero] += 1;
          }
        });

        const rows = [
          ...CANDIDATES.map((item) => ({
            id: item.number, label: item.name, votes: counts[item.number]
          })),
          { id: "BRANCO", label: "Votos em branco", votes: counts.BRANCO }
        ];
        if (active) setResults(rows);
      } catch (e) {
        console.error("Erro ao carregar resultados:", e);
        if (active) setError("Não foi possível carregar os resultados. Verifique a conta administrativa e as regras do Firestore.");
      }
    }

    loadResults();
    return () => { active = false; };
  }, [adminMode, user]);

  function digitar(numero) {
    if (done || blank || busy || digits.length >= 2) return;
    const next = digits + numero;
    setDigits(next);
    setNotice(next.length === 2 && !CANDIDATES.some((item) => item.number === next)
      ? "Número inválido"
      : next.length === 1 ? "Confira os dados do candidato" : "Confira os dados do candidato");
  }

  function corrigir() {
    if (done || busy) return;
    setDigits("");
    setBlank(false);
    setImageFailed(false);
    setNotice("Digite o número do candidato");
    setError("");
  }

  async function registrarVoto(numero) {
    if (!user || user.isAnonymous !== true || busy || done) return;
    const selected = CANDIDATES.find((item) => item.number === numero);
    if (numero !== "BRANCO" && !selected) {
      setNotice("Número inválido. Digite um candidato cadastrado.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      await setDoc(doc(db, "votos", user.uid), {
        uid: user.uid,
        candidato: numero === "BRANCO" ? "VOTO EM BRANCO" : selected.name,
        numero,
        createdAt: serverTimestamp()
      });
      setDone(true);
      setDigits("");
      setBlank(false);
      setNotice("Voto registrado na simulação.");
    } catch (e) {
      console.error("Erro ao registrar voto:", e);
      setError(e.code === "permission-denied"
        ? "Esta sessão já votou ou não possui permissão para registrar o voto."
        : "Não foi possível registrar o voto. Verifique sua conexão e as regras do Firestore.");
    } finally {
      setBusy(false);
    }
  }

  function confirmar() {
    if (done || busy || blank) return;
    if (!candidate || digits.length !== 2) {
      setNotice("Número inválido. Digite um candidato cadastrado.");
      return;
    }
    if (window.confirm(`Candidato: ${candidate.name}\nNúmero: ${candidate.number}\n\nConfirma seu voto?`)) {
      registrarVoto(candidate.number);
    }
  }

  function votarBranco() {
    if (done || busy) return;
    if (window.confirm("Deseja votar em BRANCO?")) registrarVoto("BRANCO");
  }

  async function openAdmin(event) {
    event.preventDefault();
    setError("");
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      if (credential.user.email !== "jvbr4058@gmail.com") {
        await signOut(auth);
        setError("Esta conta não possui autorização administrativa.");
        return;
      }
      setUser(credential.user);
      setAdminMode(true);
      setShowAdmin(false);
    } catch (e) {
      console.error("Erro no acesso administrativo:", e);
      setError("Acesso administrativo não autorizado. Confira o e-mail e a senha.");
    }
  }

  async function leaveAdmin() {
    setAdminMode(false);
    setResults([]);
    setEmail("");
    setPassword("");
    setError("");
    try { await signOut(auth); } catch (e) { console.error(e); }
  }

  if (adminMode) {
    return (
      <main className="admin-page">
        <section className="admin-panel">
          <h1>JUSTIÇA ELEITORAL — SIMULAÇÃO</h1>
          <h2>Resultados da simulação</h2>
          <p className="admin-description">Painel administrativo — dados agregados dos votos registrados.</p>
          <div className="admin-results">
            {results.map((item) => (
              <div className="admin-result" key={item.id}>
                <span>{item.label}</span><strong>{item.votes} voto(s)</strong>
              </div>
            ))}
          </div>
          {results.length === 0 && <p className="admin-empty">Ainda não há resultados para exibir.</p>}
          {error && <p className="error-message">{error}</p>}
          <button className="admin-button" onClick={leaveAdmin}>Sair do painel</button>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <section className="urna-container">
        <header className="urna-title">JUSTIÇA ELEITORAL — SIMULAÇÃO</header>

        <div className="urna-layout">
          <section className="urna-screen">
            <div className="urna-data">
              <div className="number-entry">
                <label>NÚMERO:</label>
                <div className="number-display" aria-live="polite">
                  {done ? "" : digits.padEnd(2, " ").split("").join(" ")}
                </div>
              </div>

              <div className="candidate-identification" aria-live="polite">
                <h2>
                  {done ? "FIM" : blank ? "VOTO EM BRANCO" : candidate ? candidate.name
                    : digits.length === 2 ? "VOTO NULO" : digits.length === 1 ? "VOTO PARA" : "SEU VOTO"}
                </h2>
                <p>
                  {done ? "Voto registrado na simulação" : blank ? "" : candidate ? candidate.party
                    : digits.length === 2 ? "Número não cadastrado" : ""}
                </p>
                <span>
                  {done ? "Voto registrado na simulação" : blank ? "Pressione CONFIRMA para registrar"
                    : digits.length === 2 && !candidate ? "Número inválido"
                    : digits.length === 0 ? "Digite o número do candidato" : notice}
                </span>
              </div>
            </div>

            <div className="candidate-photo">
              {done ? <span>FIM</span> : blank ? <span>Voto em branco</span>
                : candidate && !imageFailed
                  ? <img src={candidate.image} alt={`Foto de ${candidate.name}`} onError={() => setImageFailed(true)} />
                  : <span>{candidate && imageFailed
                    ? <>Não foi possível carregar a imagem<br />Verifique o link da foto</>
                    : "Foto do candidato"}</span>}
            </div>
          </section>

          <aside className="urna-side">
            <div className="numeric-keypad">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "CORRIGE"].map((item, index) => {
                if (item === "") return <span className="key-empty" key={index} />;
                if (item === "CORRIGE") {
                  return <button type="button" key={index} className="key-button key-correct"
                    onClick={corrigir} disabled={done || busy}>CORRIGE</button>;
                }
                return <button type="button" key={index} className="key-button"
                  onClick={() => digitar(item)} disabled={done || busy || digits.length >= 2}>{item}</button>;
              })}
            </div>

            <div className="urna-actions">
              <button type="button" className="button-white" onClick={votarBranco} disabled={done || busy}>BRANCO</button>
              <button type="button" className="button-confirm" onClick={confirmar} disabled={done || busy}>
                {busy ? "REGISTRANDO..." : "CONFIRMA"}
              </button>
            </div>
          </aside>
        </div>

        {error && <p className="error-message">{error}</p>}
        {done && <div className="finish-message">FIM! — Voto registrado nesta simulação. Obrigado!</div>}
        <footer className="urna-footer">Esta aplicação é exclusivamente demonstrativa e acadêmica.</footer>

        <div className="admin-access">
          <button type="button" className="admin-toggle" onClick={() => {
            setShowAdmin((current) => !current);
            setError("");
          }}>{showAdmin ? "Fechar administração" : "Acesso administrativo"}</button>

          {showAdmin && (
            <form className="admin-form" onSubmit={openAdmin}>
              <input type="email" placeholder="E-mail do administrador" value={email}
                onChange={(event) => setEmail(event.target.value)} required />
              <input type="password" placeholder="Senha" value={password}
                onChange={(event) => setPassword(event.target.value)} required />
              <button type="submit">Entrar no painel</button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
