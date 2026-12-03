import java.util.ArrayList;
import java.util.List;

// CLASSE DE REGRA DE NEGÓCIO: gerencia a lista de candidatos, busca, registro e apuração.
// Separa a lógica do sistema da interface visual (JFrame).
public class Urna {
    // COMPOSIÇÃO / COLEÇÃO: a Urna possui uma lista de objetos do tipo Candidato.
    private List<Candidato> candidatos;
    private int votosBrancos;
    private int votosNulos;

    public Urna() {
        this.candidatos = new ArrayList<>();
        this.votosBrancos = 0;
        this.votosNulos = 0;

        // Instancia os candidatos cadastrados na simulação.
        candidatos.add(new Candidato("13", "Luiz Inácio Lula da Silva", "PT - Partido dos Trabalhadores"));
        candidatos.add(new Candidato("22", "Flávio Bolsonaro", "PL - Partido Liberal"));
        candidatos.add(new Candidato("44", "Ciro Gomes", "PDT - Partido Democrático Trabalhista"));
    }

    // Busca um candidato pelo número informado na urna; retorna null se não existir (voto nulo).
    public Candidato buscarCandidato(String numero) {
        for (Candidato candidato : candidatos) {
            if (candidato.getNumero().equals(numero)) {
                return candidato;
            }
        }
        return null;
    }

    // Registra voto válido para o candidato encontrado ou contabiliza como voto nulo.
    public void registrarVoto(String numero) {
        Candidato candidato = buscarCandidato(numero);
        if (candidato != null) {
            candidato.adicionarVoto();
        } else {
            votosNulos++;
        }
    }

    // Registra voto em branco.
    public void registrarVotoBranco() {
        votosBrancos++;
    }

    // Monta e retorna o boletim consolidado com o total de cada candidato, brancos e nulos.
    public String gerarBoletimUrna() {
        StringBuilder boletim = new StringBuilder("=== RESULTADO DA SIMULAÇÃO ===\n\n");
        for (Candidato candidato : candidatos) {
            boletim.append(candidato.getNome())
                   .append(" (").append(candidato.getNumero()).append("): ")
                   .append(candidato.getVotos()).append(" voto(s)\n");
        }
        boletim.append("\nVotos em Branco: ").append(votosBrancos);
        boletim.append("\nVotos Nulos: ").append(votosNulos);
        return boletim.toString();
    }
}