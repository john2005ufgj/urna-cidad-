# Urna Cidadã — simulação acadêmica

Projeto React + Vite baseado no layout do código Java Swing fornecido.

## O que está configurado

- Firebase Authentication: sessão anônima para votação e Email/Senha para o painel administrativo.
- Firestore: gravação direta dos votos na coleção `votos`.
- Firebase Hosting: publicação do front-end.
- Regras do Firestore: cada sessão anônima pode criar apenas seu próprio documento; somente `jvbr4058@gmail.com` pode ler os resultados.
- Não utiliza Cloud Functions e não exige mudança para o plano Blaze.

## Instalar e executar

Requisitos: Node.js 20+ e Firebase CLI.

Na raiz do projeto:

```bash
npm install
npm run dev
```

## Publicar no Firebase

O arquivo `.firebaserc` já aponta para o projeto `urna-cidada-f24bc`.

```bash
npm run deploy
```

Esse comando compila o projeto e publica apenas as regras do Firestore e o Hosting. Não implanta Cloud Functions.

## Conferir no Firebase Console

1. Authentication > Sign-in method: habilite Anonymous e Email/Password.
2. Authentication > Users: cadastre o administrador `jvbr4058@gmail.com` com uma senha que você saiba.
3. Firestore Database: confirme que o banco `(default)` está criado.
4. As regras incluídas neste projeto podem ser publicadas pelo comando `npm run deploy`.

A senha administrativa não está gravada no código.

## Fotos dos candidatos

O projeto procura os arquivos em `public/images/`:

- `lula.jpeg`
- `candidato2.jpg`
- `candidato3.jpg`

A pasta `public/images` está incluída. Adicione as imagens correspondentes que você tem autorização para usar. Se uma foto estiver ausente, a interface mostra "Imagem não encontrada".

## Aviso

Este é um projeto acadêmico demonstrativo. Não é um sistema oficial de votação e não deve ser utilizado em eleições reais. A restrição de um voto por UID anônimo é apenas uma proteção básica de demonstração; não confirma a identidade do eleitor e não impede a criação de novas sessões.
