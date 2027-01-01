# Página de links | Matheus Mathias

Página única para a bio das redes sociais, com visual de capa de revista: retrato em preto e branco, nome gigante atrás da foto e uma luz vermelha que acompanha o dedo.

A página é HTML, CSS e JavaScript puros, sem framework e sem build, e pesa cerca de 165 KB com as imagens. O Pix usa duas funções do Netlify que conversam com o Mercado Pago.

## O que a página faz

- **Entrada animada:** a luz desenha o contorno do retrato, o nome sobe e os botões aparecem um por um, em cerca de 2 segundos.
- **Luz interativa:** passar o dedo ou o mouse no retrato acende a cor naquele ponto.
- **Foto de perfil:** um toque acende a luz no retrato inteiro, outro apaga.
- **Botões de vidro:** Airbnb, Instagram, Perguntas e confissões, WhatsApp, Privacy, Trabalhos acadêmicos, Telegram e Enviar Pix.
- **Enviar Pix:** a pessoa escolhe o valor, copia o código Pix copia e cola e vê "Pix recebido" quando o pagamento cai.
- **Confirmação de idade:** o botão do Privacy pergunta se a pessoa tem 18 anos ou mais antes de abrir.
- **Copiar link:** o botão no canto superior direito copia o endereço da página.
- **Acessibilidade:** respeita as opções do aparelho para reduzir movimento, reduzir transparência e aumentar contraste.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `public/index.html` | A página inteira: estrutura, estilos e código |
| `public/recorte.webp` | Retrato recortado, usado no fundo |
| `public/perfil.jpg` | Foto do círculo de perfil e ícone da aba |
| `netlify/functions/pix-criar.mjs` | Cria a cobrança Pix no Mercado Pago |
| `netlify/functions/pix-status.mjs` | Informa se o Pix foi pago |
| `tests/pix.test.mjs` | Testes do Pix |
| `public/perguntas/` | Página para mandar pergunta anônima |
| `public/caixa/` | Caixa de entrada, com senha, e gerador de story |
| `netlify/functions/pergunta-enviar.mjs` | Recebe e guarda a pergunta |
| `netlify/functions/caixa-entrar.mjs`, `caixa.mjs` | Entrada com senha, lista, marca e apaga |
| `tests/perguntas.test.mjs` | Testes das perguntas |
| `.mcp.json` | Conecta o Claude Code ao MCP do Mercado Pago |
| `netlify.toml` | Publicação no Netlify e cabeçalhos de segurança |

## Como trocar os links

No fim do `public/index.html`, procure por `const LINKS` e edite o endereço entre as aspas:

```js
const LINKS = {
  instagram: "https://www.instagram.com/seuusuario",
  // ...
};
```

Se um link ficar vazio (`""`), o botão continua na página e mostra um aviso de que o link ainda vai ser adicionado.

Os textos dos botões ficam no mesmo arquivo, dentro de `<nav aria-label="Links">`.

## Como ativar o Pix

1. Em [Mercado Pago Developers](https://www.mercadopago.com.br/developers/panel/app), crie uma aplicação para Checkout Transparente com a API Orders.
2. No Netlify, abra as variáveis de ambiente do projeto e crie `MP_ACCESS_TOKEN`, marcada como secreta:
   - em **Deploy Previews**, use o Access Token de **teste**;
   - em **Production**, use o Access Token de **produção**.
3. Publique de novo, porque a variável só vale a partir da próxima publicação.

O Access Token nunca entra neste repositório nem na página. Se ele vazar, gere outro no painel do Mercado Pago.

O valor vai de R$ 1 a R$ 5.000. Para mudar, ajuste `MIN` e `MAX` em `pix-criar.mjs` e a função `lerValor` em `public/index.html`.

Se der erro, a página mostra um código:

| Código | O que fazer |
|---|---|
| começa com `sem_token` | Crie `MP_ACCESS_TOKEN` no Netlify para o ambiente que aparece no fim do código e publique de novo |
| `400_invalid_email_for_sandbox` | O token é de teste, que só aceita e-mail `@testuser.com`. Use o de produção no site real |
| `colou_public_key` ou `nao_e_access_token` | O valor salvo não é o Access Token. Copie o item certo em Credenciais de produção |
| começa com `401` | Token errado, incompleto ou de outro ambiente. Copie de novo |
| começa com `403` | A aplicação não tem permissão ou a conta tem restrição. Veja no painel do Mercado Pago |

## Perguntas anônimas

Um sistema próprio, no lugar do NGL. **Ele nunca cria pergunta:** só aparece na caixa o que alguém escreveu e enviou.

- `/p`, `/s`, `/t` e `/c`: atalhos para perguntas, sorteio, tribunal e confissões.
- `/perguntas/`: a pessoa escreve a própria pergunta.
- `/sorteio/`: uma roleta escolhe o tema, e a pessoa escreve. O sorteio nunca envia nada sozinho.
- `/confissoes/`, `/tribunal/` e `/tema/<id>/`: abrem direto em um tema.
- `/caixa/`: onde o dono lê, responde e gera a imagem do story.

Os temas ficam em `public/temas.js`. É o único arquivo a editar para criar, mudar ou tirar um tema.

Para ativar a caixa, crie no Netlify a variável `CAIXA_SENHA`, secreta, com pelo menos 10 caracteres, e publique de novo. Trocar a senha encerra as sessões abertas.

Se o envio falhar, a página oferece o NGL como reserva.

Guarda só o texto, o tipo, a hora e se foi respondida, no Netlify Blobs. Não guarda nome, e-mail, IP nem aparelho. O Netlify, como qualquer hospedagem, vê o IP para entregar a página e limitar abuso, mas ele não chega à caixa. As prévias usam uma caixa separada.

Proteções: limite de envios por IP, bloqueio de links, campo contra robôs, sessão de 12 horas em cookie que o código da página não lê.

## Testes

Precisa do Node.js 20 ou mais novo:

```bash
npm install
npm test
```

## Como ver no computador

Baixe o repositório e abra o `public/index.html` no navegador. Não precisa instalar nada. O Pix só funciona no Netlify, porque depende das funções.

## Como publicar

1. No Netlify, crie um projeto importando este repositório do GitHub.
2. Use a branch `main` e deixe o comando de build vazio.
3. Publique.

Depois de conectado, cada envio para a `main` atualiza o site automaticamente.

## Segurança

O `netlify.toml` define uma Content Security Policy que só permite imagens e conexões do próprio site e bloqueia recursos externos. Ele também impede que a página seja aberta dentro de outros sites. A página não usa cookies nem rastreadores.

As funções do Pix validam valor e e-mail, recusam pedidos de outros sites, limitam tentativas por IP e não registram dados de quem paga. O e-mail vai para o Mercado Pago, que exige esse dado, e não fica guardado aqui.

Se um dia você adicionar fontes, scripts ou imagens de outro endereço, libere esse endereço na política, senão o navegador vai bloquear.

## Direitos

O retrato e a foto de perfil são de uso pessoal de Matheus Mathias e não devem ser reutilizados sem autorização.
