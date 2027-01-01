// Temas do sorteio. Para criar ou mudar um tema, edite só este arquivo.
// faixa: texto na venda (até 15 letras) | papel: título do bilhete no story | selos: carimbos para escolher na resposta
export const TEMAS = {
  pergunta: { nome: 'Pergunta', faixa: 'QUEM PERGUNTOU?', titulo: 'Pergunta\nsem medo.', sub: 'Vale curiosidade, conselho e aquela que você nunca teve coragem de fazer.', dica: 'Manda sem dó', papel: 'Perguntaram:', fita: 'PERGUNTA ANÔNIMA' },
  palavras: { nome: '3 palavras', faixa: '3 PALAVRAS', titulo: 'Me descreva\nem 3 palavras.', sub: 'Só três. Pode elogiar, pode entregar.', dica: 'Três palavras', papel: 'Eu em 3 palavras:' },
  impressao: { nome: 'Primeira impressão', faixa: '1ª IMPRESSÃO', titulo: 'O que achou\nde mim?', sub: 'Qual foi sua primeira impressão? E mudou depois?', dica: 'Achei que você era...', papel: 'Primeira impressão:' },
  escondo: { nome: 'O que eu escondo', faixa: 'TÔ ESCONDENDO?', titulo: 'O que eu\nescondo?', sub: 'Manda o seu palpite. Se acertar, eu finjo costume.', dica: 'Acho que você esconde...', papel: 'Acham que eu escondo:' },
  mito: { nome: 'Verdade ou mito', faixa: 'VERDADE OU MITO', titulo: 'Verdade\nou mito?', sub: 'Conta algo que você ouviu sobre mim. Eu confirmo ou desminto.', dica: 'Ouvi dizer que você...', papel: 'Dizem por aí:', selos: ['VERDADE', 'MITO'] },
  nunca: { nome: 'Eu nunca', faixa: 'EU NUNCA...', titulo: 'Eu nunca...', sub: 'Completa a frase e eu conto se já fiz.', dica: 'Eu nunca...', papel: 'Eu nunca:', selos: ['JÁ', 'NUNCA'] },
  isso: { nome: 'Isso ou aquilo', faixa: 'ISSO OU AQUILO', titulo: 'Isso\nou aquilo?', sub: 'Me dá duas opções e eu tenho que escolher uma.', dica: 'Praia ou serra?', papel: 'Isso ou aquilo?' },
  indica: { nome: 'Me indica', faixa: 'ME INDICA', titulo: 'Me indica\numa coisa.', sub: 'Filme, série, música ou comida. E diz por quê.', dica: 'Você precisa ver...', papel: 'Me indicaram:' },
  conselho: { nome: 'Conselho', faixa: 'CONSELHO', titulo: 'Pede ou dá\num conselho.', sub: 'Conta a situação ou me manda a real.', dica: 'O que você faria se...', papel: 'Conselho:' },
  redflag: { nome: 'Red flag', faixa: 'RED FLAG?', titulo: 'Red flag\nou normal?', sub: 'Conta a atitude e eu dou o veredito. Sem dizer o nome de ninguém.', dica: 'A pessoa que eu conheci...', papel: 'Red flag ou normal?', selos: ['RED FLAG', 'NORMAL'] },
  opiniao: { nome: 'Opinião impopular', faixa: 'FALO MESMO', titulo: 'Sua opinião\nimpopular.', sub: 'Aquela que acaba com o churrasco da família.', dica: 'Falo mesmo:', papel: 'Falo mesmo:', selos: ['CONCORDO', 'DISCORDO'] },
  indireta: { nome: 'Indireta', faixa: 'INDIRETA', titulo: 'Manda a\nindireta.', sub: 'Aquela que você nunca mandou. Sem nome, só o recado.', dica: 'Para quem servir...', papel: 'A indireta:' },
  tribunal: { nome: 'Tribunal', faixa: 'TRIBUNAL', titulo: 'Tribunal\ndo Matheus.', sub: 'Conta a treta e eu decido quem está errado. Troque os nomes.', dica: 'Aconteceu o seguinte...', papel: 'O caso:', resposta: 'A sentença:', selos: ['CULPADO', 'ABSOLVIDO'] },
  confissao: { nome: 'Confissão', faixa: 'QUEM CONFESSOU?', titulo: 'Confessa\nsem medo.', sub: 'Vale segredo, mico e aquilo que você nunca teve coragem de contar.', dica: 'Eu nunca contei, mas...', papel: 'Confessaram:', fita: 'CONFISSÃO ANÔNIMA', selos: ['CULPADO', 'PERDOADO'] },
};
export const tema = (id) => (Object.hasOwn(TEMAS, id) ? TEMAS[id] : TEMAS.pergunta);
