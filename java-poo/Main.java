import javax.swing.SwingUtilities;

// CLASSE PRINCIPAL: ponto de partida (método main) que instancia a Urna e abre a janela.
public class Main {
    public static void main(String[] args) {
        // Garante que a interface gráfica Swing seja criada e exibida na thread correta.
        SwingUtilities.invokeLater(() -> {
            Urna urna = new Urna();
            TelaUrna tela = new TelaUrna(urna);
            tela.setVisible(true);
        });
    }
}