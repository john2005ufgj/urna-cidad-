// CLASSE MODELO: representa um candidato e aplica o conceito de ENCAPSULAMENTO.
// Os atributos ficam 'private' para proteger os dados contra alterações diretas de fora da classe.
public class Candidato {
    private String numero;
    private String nome;
    private String partido;
    private int votos;

    // CONSTRUTOR: inicializa o objeto com os dados obrigatórios e zera a contagem de votos.
    public Candidato(String numero, String nome, String partido) {
        this.numero = numero;
        this.nome = nome;
        this.partido = partido;
        this.votos = 0;
    }

    // GETTERS: permitem ler os atributos privados de forma controlada.
    public String getNumero() {
        return numero;
    }

    public String getNome() {
        return nome;
    }

    public String getPartido() {
        return partido;
    }

    public int getVotos() {
        return votos;
    }

    // MÉTODO DE COMPORTAMENTO: o próprio objeto incrementa sua contagem de votos.
    public void adicionarVoto() {
        this.votos++;
    }
}