import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Font;
import java.awt.GridLayout;
import javax.swing.BorderFactory;
import javax.swing.JButton;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JPanel;

// HERANÇA: TelaUrna estende JFrame, herdando comportamentos de janela do Java Swing.
// A tela cuida da interface e delega o processamento dos votos para a classe Urna.
public class TelaUrna extends JFrame {
    private Urna urna;
    private String digitos = "";
    private boolean votoBranco = false;

    private JLabel lblNumero;
    private JLabel lblNome;
    private JLabel lblPartido;
    private JLabel lblAviso;

    public TelaUrna(Urna urna) {
        this.urna = urna;
        setTitle("JUSTIÇA ELEITORAL — SIMULAÇÃO (Java POO)");
        setSize(680, 400);
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setLocationRelativeTo(null);
        setLayout(new BorderLayout(15, 15));

        // Painel principal da tela da urna (exibe número, candidato, partido e orientações).
        JPanel painelTela = new JPanel(new GridLayout(4, 1, 5, 5));
        painelTela.setBorder(BorderFactory.createTitledBorder("TELA DA URNA"));
        painelTela.setBackground(Color.WHITE);

        lblNumero = new JLabel("NÚMERO: _ _");
        lblNumero.setFont(new Font("Arial", Font.BOLD, 24));
        lblNome = new JLabel("SEU VOTO");
        lblNome.setFont(new Font("Arial", Font.BOLD, 20));
        lblPartido = new JLabel("");
        lblAviso = new JLabel("Digite o número do candidato");

        painelTela.add(lblNumero);
        painelTela.add(lblNome);
        painelTela.add(lblPartido);
        painelTela.add(lblAviso);

        // Painel lateral com teclado numérico (0 a 9) e botões de ação (BRANCO, CORRIGE, CONFIRMA).
        JPanel painelDireita = new JPanel(new BorderLayout(10, 10));
        JPanel teclado = new JPanel(new GridLayout(4, 3, 5, 5));

        String[] teclas = {"1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", ""};
        for (String tecla : teclas) {
            if (tecla.isEmpty()) {
                teclado.add(new JLabel(""));
            } else {
                JButton btn = new JButton(tecla);
                btn.setFont(new Font("Arial", Font.BOLD, 18));
                btn.setBackground(Color.DARK_GRAY);
                btn.setForeground(Color.WHITE);
                btn.addActionListener(e -> digitar(tecla));
                teclado.add(btn);
            }
        }

        JPanel acoes = new JPanel(new GridLayout(1, 3, 5, 5));
        JButton btnBranco = new JButton("BRANCO");
        btnBranco.setBackground(Color.WHITE);
        btnBranco.addActionListener(e -> acionarBranco());

        JButton btnCorrige = new JButton("CORRIGE");
        btnCorrige.setBackground(new Color(230, 126, 34));
        btnCorrige.addActionListener(e -> corrigir());

        JButton btnConfirma = new JButton("CONFIRMA");
        btnConfirma.setBackground(new Color(39, 174, 96));
        btnConfirma.setForeground(Color.WHITE);
        btnConfirma.addActionListener(e -> confirmar());

        acoes.add(btnBranco);
        acoes.add(btnCorrige);
        acoes.add(btnConfirma);

        // Botão inferior para exibir o boletim com a apuração dos votos.
        JButton btnApurar = new JButton("Apurar Resultados");
        btnApurar.addActionListener(e ->
            JOptionPane.showMessageDialog(
                this,
                urna.gerarBoletimUrna(),
                "Apuração",
                JOptionPane.INFORMATION_MESSAGE
            )
        );

        painelDireita.add(teclado, BorderLayout.CENTER);
        painelDireita.add(acoes, BorderLayout.SOUTH);

        add(painelTela, BorderLayout.CENTER);
        add(painelDireita, BorderLayout.EAST);
        add(btnApurar, BorderLayout.SOUTH);
    }

    // Acrescenta até 2 dígitos ao número digitado pelo eleitor.
    private void digitar(String numero) {
        if (votoBranco || digitos.length() >= 2) return;
        digitos += numero;
        atualizarTela();
    }

    // Atualiza os textos da tela conforme o andamento da digitação.
    private void atualizarTela() {
        String d1 = digitos.length() >= 1 ? String.valueOf(digitos.charAt(0)) : "_";
        String d2 = digitos.length() == 2 ? String.valueOf(digitos.charAt(1)) : "_";
        lblNumero.setText("NÚMERO: " + d1 + " " + d2);

        if (digitos.length() == 2) {
            Candidato candidato = urna.buscarCandidato(digitos);
            if (candidato != null) {
                lblNome.setText(candidato.getNome());
                lblPartido.setText(candidato.getPartido());
                lblAviso.setText("Aperte CONFIRMA para votar");
            } else {
                lblNome.setText("VOTO NULO");
                lblPartido.setText("Número não cadastrado");
                lblAviso.setText("Aperte CONFIRMA para votar NULO");
            }
        } else {
            lblNome.setText("VOTO PARA...");
            lblPartido.setText("");
            lblAviso.setText("Continue digitando");
        }
    }

    // Prepara a tela para registrar voto em branco ao confirmar.
    private void acionarBranco() {
        digitos = "";
        votoBranco = true;
        lblNumero.setText("NÚMERO: BRANCO");
        lblNome.setText("VOTO EM BRANCO");
        lblPartido.setText("");
        lblAviso.setText("Aperte CONFIRMA para registrar voto em branco");
    }

    // Limpa os campos e reseta o estado atual da votação.
    private void corrigir() {
        digitos = "";
        votoBranco = false;
        lblNumero.setText("NÚMERO: _ _");
        lblNome.setText("SEU VOTO");
        lblPartido.setText("");
        lblAviso.setText("Digite o número do candidato");
    }

    // Confirma e envia o voto (branco, candidato válido ou nulo) para a classe Urna.
    private void confirmar() {
        if (votoBranco) {
            urna.registrarVotoBranco();
            JOptionPane.showMessageDialog(this, "FIM! Voto em BRANCO registrado.");
            corrigir();
        } else if (digitos.length() == 2) {
            urna.registrarVoto(digitos);
            JOptionPane.showMessageDialog(this, "FIM! Voto registrado com sucesso.");
            corrigir();
        } else {
            JOptionPane.showMessageDialog(this, "Digite os 2 números ou clique em BRANCO.");
        }
    }
}