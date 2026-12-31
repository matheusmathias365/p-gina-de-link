# Página de links | Matheus Mathias

Página única para a bio das redes sociais, com visual de capa de revista: retrato em preto e branco, nome gigante atrás da foto e uma luz vermelha que acompanha o dedo.

É um site estático, em HTML, CSS e JavaScript puros. Não usa framework, não precisa de build e pesa cerca de 160 KB com as imagens.

## O que a página faz

- **Entrada animada:** a luz desenha o contorno do retrato, o nome sobe e os botões aparecem um por um, em cerca de 2 segundos.
- **Luz interativa:** passar o dedo ou o mouse no retrato acende a cor naquele ponto.
- **Foto de perfil:** um toque acende a luz no retrato inteiro, outro apaga.
- **Botões de vidro:** Instagram, WhatsApp, Privacy, Trabalhos acadêmicos, Telegram e Enviar Pix.
- **Enviar Pix:** a pessoa escolhe o valor e copia o código Pix copia e cola, montado na própria página.
- **Confirmação de idade:** o botão do Privacy pergunta se a pessoa tem 18 anos ou mais antes de abrir.
- **Copiar link:** o botão no canto superior direito copia o endereço da página.
- **Acessibilidade:** respeita as opções do aparelho para reduzir movimento, reduzir transparência e aumentar contraste.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | A página inteira: estrutura, estilos e código |
| `recorte.webp` | Retrato recortado, usado no fundo |
| `perfil.jpg` | Foto do círculo de perfil e ícone da aba |
| `netlify.toml` | Publicação no Netlify e cabeçalhos de segurança |

## Como trocar os links

No fim do `index.html`, procure por `const LINKS` e edite o endereço entre as aspas:

```js
const LINKS = {
  instagram: "https://www.instagram.com/seuusuario",
  // ...
};
```

Se um link ficar vazio (`""`), o botão continua na página e mostra um aviso de que o link ainda vai ser adicionado.

Os textos dos botões ficam no mesmo arquivo, dentro de `<nav aria-label="Links">`.

## Como ativar o Pix

No `index.html`, procure por `const PIX` e cole sua chave em `chave`. Prefira uma **chave aleatória**, criada no app do banco ou do Mercado Pago, porque ela não mostra CPF, telefone nem e-mail.

- Enquanto a chave estiver vazia, o botão abre o LivePix.
- A chave Pix fica visível no código da página. Isso é normal, porque ela só serve para receber.
- Nunca coloque senha, Access Token ou qualquer credencial do Mercado Pago neste repositório.
- A página não sabe se o Pix foi pago. Confira o recebimento no app.

## Como ver no computador

Baixe o repositório e abra o `index.html` no navegador. Não precisa instalar nada.

## Como publicar

1. No Netlify, crie um projeto importando este repositório do GitHub.
2. Use a branch `main` e deixe o comando de build vazio.
3. Publique.

Depois de conectado, cada envio para a `main` atualiza o site automaticamente.

## Segurança

O `netlify.toml` define uma Content Security Policy que só permite imagens do próprio site e bloqueia recursos externos. Ele também impede que a página seja aberta dentro de outros sites. A página não tem formulários, cookies nem rastreadores.

Se um dia você adicionar fontes, scripts ou imagens de outro endereço, libere esse endereço na política, senão o navegador vai bloquear.

## Direitos

O retrato e a foto de perfil são de uso pessoal de Matheus Mathias e não devem ser reutilizados sem autorização.
