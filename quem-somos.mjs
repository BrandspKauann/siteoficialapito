import {esc} from './catalog.mjs';

const pillars = [
  ['Responsabilidade', 'O surdo sustenta a marcação enquanto o tamborim desenha outra frase. Cada pessoa cuida da sua parte para que as duas apareçam na música.'],
  ['Integração', 'Ao tocar em naipes, os participantes precisam ouvir o grupo ao lado. A escuta mostra quando reforçar uma passagem e quando abrir espaço.'],
  ['Tempo', 'O mestre sinaliza a entrada e a pausa. O desafio é reconhecer esse sinal e voltar a tocar junto, mesmo quando cada naipe tem um toque diferente.'],
  ['Método', 'Uma passagem pode ser ensaiada em pequenos trechos. A equipe experimenta, escuta o que saiu e ajusta o toque antes de reunir a bateria inteira.'],
  ['Objetivo', 'O grupo combina o resultado que quer ouvir. O ritmo final dá a todos uma referência para perceber se o conjunto chegou lá.']
];

const experiences = [
  {title:'Vivência com bateria', href:'/treinamentos/', image:'quem-vivencia-tamborim', alt:'Participantes sorriem enquanto tocam tamborins ao lado do palco', text:'Para integrar áreas ou abrir uma convenção de vendas, coloque a equipe para tocar. Cada participante recebe um instrumento e aprende sua parte com um instrutor. No ensaio, o grupo precisa combinar entradas e ouvir o que os outros estão fazendo. A apresentação coletiva dá assunto para a conversa final sobre como as pessoas trabalham juntas.'},
  {title:'Palestra com música', href:'/palestra-motivacional-para-empresas/', image:'quem-palestra-palco', alt:'Palestrante de paletó preto com microfone de cabeça durante a apresentação', text:'Se o encontro pede uma conversa sobre liderança, Anselmo leva ao palco a palestra “Seja o Mestre da Sua Vida”. Ele parte de situações que viveu à frente de equipes e mostra como um mestre conduz a bateria. Com a atividade Roda da Vida, cada participante escolhe uma área em que deseja agir. O tema da sua convenção orienta os exemplos.'},
  {title:'Shows e celebrações', href:'/shows/', image:'quem-show-chocalho', alt:'Ritmista toca chocalho entre músicos vestidos de vermelho no show da Apito', text:'Para uma recepção, você pode escolher a proximidade de uma roda de samba. Para a abertura da pista ou o encerramento de uma premiação, a entrada da bateria com ritmistas e passistas muda o clima da sala. Conte onde estarão os convidados e em que momento a música entra. A equipe sugere a formação para essa cena.'}
];

export const aboutImages = [
  'quem-vivencia', 'equipe', 'anselmo', 'palestras',
  ...experiences.map(item => item.image), 'quem-ana-rosa'
].map(name => '/media/' + name + '.webp');

const preparation = [
  ['Conversa sobre o evento', 'A primeira pergunta é o que você quer que aconteça com o público. Integrar duas equipes que acabaram de se conhecer exige uma condução diferente de reunir parceiros para celebrar uma conquista. Data, cidade, perfil dos convidados e tempo de programação ajudam a fazer essa escolha.'],
  ['Desenho da proposta', 'Com o objetivo definido, a equipe indica a formação musical, a participação do público e a duração sugerida. Você consegue discutir o que levar para o palco e o que reservar para a sala antes de decidir pela contratação.'],
  ['Alinhamento com a produção', 'É hora de combinar os detalhes com quem cuida do espaço. Na vivência, entram nessa conversa a distribuição dos instrumentos e a sala de apoio. No show ou na palestra, o foco passa pela sonorização, pela entrada dos músicos e pelo ponto do roteiro em que a apresentação começa.']
];

const questions = [
  ['A equipe precisa saber tocar?', 'Pode participar mesmo quem nunca segurou um tamborim. Na vivência, os instrutores distribuem os instrumentos, demonstram a batida e ensaiam com o grupo antes da apresentação.'],
  ['Que tamanho de grupo a vivência atende?', 'A Apito oferece a dinâmica de bateria para grupos de 5 a 1.100 participantes. Informe a quantidade prevista e o espaço disponível para a equipe indicar a montagem e verificar como acomodar o grupo.'],
  ['Quem leva os instrumentos e o que fica com o local?', 'Na vivência com bateria, a Apito leva os instrumentos e os instrutores. A sonorização, os equipamentos audiovisuais e os espaços de apoio precisam ser alinhados com a produção do evento. Vale enviar as informações técnicas do local já na conversa sobre a proposta.'],
  ['Posso pedir orçamento antes de fechar a data?', 'Sim. Envie a data em estudo ou o período que você tem em mente. Cidade, estimativa de público e objetivo já ajudam Ana a orientar a escolha do formato. A disponibilidade é confirmada para a data escolhida.']
];

export function aboutPage(page, breadcrumbs) {
  const principles = page.sections.filter(section => ['Missão','Visão','Valores'].includes(section.heading));
  return `<div class="qs">
    <div class="qs-top"><div class="qs-shell">${breadcrumbs}
      <header class="qs-hero">
        <div class="qs-intro"><h1>Nossa escola<br>é o <em>samba.</em></h1>
          <p>Na Apito de Mestre, uma convenção pode virar bateria de escola de samba. Um time que nunca tocou junto recebe os instrumentos, ensaia com os nossos músicos e faz sua primeira apresentação.</p>
          <p>Também levamos palestras de liderança e shows de samba para o palco. Conte o que você quer provocar no seu público. A gente ajuda a escolher a experiência.</p>
          <div class="qs-actions"><a class="qs-button" href="/contato/">Pedir uma proposta <span aria-hidden="true">↗</span></a><a class="qs-link" href="#experiencias-apito">Ver os formatos <span aria-hidden="true">↓</span></a></div>
        </div>
        <figure class="qs-cover">
          <img class="qs-cover-main" src="/media/quem-vivencia.webp" srcset="/media/quem-vivencia-800.webp 800w, /media/quem-vivencia.webp 1800w" sizes="(max-width: 690px) 90vw, (max-width: 1600px) 50vw, 740px" alt="Músico conduz a vivência ao ar livre, cercado por participantes com instrumentos" width="1800" height="1200" fetchpriority="high">
          <img class="qs-cover-inset" src="/media/equipe.webp" alt="Equipe da Apito de camiseta vermelha, reunida com os surdos" width="960" height="640">
          <figcaption>Uma vivência ao ar livre e a equipe de percussão da Apito.</figcaption>
        </figure>
      </header>
      <nav class="qs-jumps" aria-label="Nesta página"><a href="#trajetoria">Nossa história</a><a href="#metodo-ritmo">Método RITMO</a><a href="#experiencias-apito">Experiências</a><a href="#preparacao">Como contratar</a><a href="#duvidas">Dúvidas</a><a href="#equipe">Atendimento</a></nav>
    </div></div>

    <div class="qs-figures"><dl class="qs-shell">
      <div><dt>Fundação da Apito de Mestre</dt><dd>2010</dd></div>
      <div><dt>Eventos realizados</dt><dd>+1.500</dd></div>
      <div><dt>Pessoas que já participaram</dt><dd>+125 mil</dd></div>
    </dl></div>

    <section class="qs-shell qs-story" id="trajetoria">
      <figure class="qs-portrait"><img src="/media/anselmo.webp" alt="Mestre Anselmo Xavier, de chapéu branco com faixa vermelha" width="960" height="640" loading="lazy"><figcaption><blockquote>“Um mestre não rege instrumentos, rege pessoas, egos e emoções.”</blockquote><cite>Mestre Anselmo Xavier</cite></figcaption></figure>
      <div><h2>Dos ensaios de bateria<br>ao palco das empresas.</h2>
        <ol class="qs-timeline">
          <li><strong>1994</strong><div><h3>Os primeiros compassos</h3><p>Anselmo Xavier começa sua trajetória nas baterias de escola de samba. Nos ensaios e nas produções ao vivo, aprende a conduzir músicos que tocam partes diferentes da mesma composição.</p></div></li>
          <li><strong>2010</strong><div><h3>Nasce a Apito de Mestre</h3><p>Com formação em Ciência da Computação e experiência de palco, Anselmo funda a Apito. A bateria passa a ser também uma maneira de trabalhar liderança e integração com equipes.</p></div></li>
          <li><strong>Hoje</strong><div><h3>O público entra na roda</h3><p>Idealizador do programa <em>Seja o Mestre da Sua Vida</em>, Anselmo traz para suas palestras 17 anos de experiência em gestão. Nas vivências, o próprio público experimenta o desafio que ele conhece dos ensaios. É preciso dar um sinal claro, escutar a resposta e conduzir muita gente ao mesmo tempo.</p></div></li>
        </ol>
        <a class="qs-link" href="/mestre-anselmo-xavier-palestrante/">Conheça Mestre Anselmo <span aria-hidden="true">↗</span></a>
      </div>
    </section>

    <section class="qs-method" id="metodo-ritmo"><div class="qs-shell qs-method-inner">
      <div class="qs-method-intro"><h2>O Método <em>RITMO.</em></h2><p>Quando a caixa se adianta ou o surdo muda a marcação, o grupo inteiro percebe. É desse tipo de experiência que nascem as conversas sobre responsabilidade, integração, tempo, método e objetivo.</p>
        <figure><img src="/media/palestras.webp" alt="Durante a vivência, um participante fala ao microfone enquanto o facilitador escuta" width="1100" height="733" loading="lazy"></figure>
        <p>Em um encontro da Algar Telecom, 750 participantes tocaram juntos em 30 minutos. Veja <a href="/dinamica-team-building-com-bateria-de-escola-de-samba/">como a equipe conduz a dinâmica com bateria</a>, da distribuição dos instrumentos à apresentação.</p>
      </div>
      <div class="qs-pillars">${pillars.map(([name, detail], index) => `<details name="pilares-apito"${index === 0 ? ' open' : ''}><summary><span class="qs-initial" aria-hidden="true">${name[0]}</span><span>${name}</span><i aria-hidden="true"></i></summary><p>${detail}</p></details>`).join('')}</div>
    </div></section>

    <div class="qs-shell"><section class="qs-work" id="experiencias-apito"><h2>O que você quer levar para o seu evento?</h2>
      <div class="qs-formats">${experiences.map(item => `<a href="${item.href}"><img src="/media/${item.image}.webp" alt="${item.alt}" width="1500" height="1000" loading="lazy"><div><h3>${item.title} <span aria-hidden="true">↗</span></h3><p>${item.text}</p></div></a>`).join('')}</div>
    </section>
    <section class="qs-values" aria-label="Missão, visão e valores">${principles.map(item => `<div><h3>${esc(item.heading)}</h3><p>${esc(item.text)}</p></div>`).join('')}</section>

    <section id="preparacao" class="qs-preparation"><header><h2>Como preparamos o seu evento.</h2><p>Você pode chegar com uma ideia ainda no papel ou com o roteiro da convenção já montado. A conversa com a Apito começa pelo público e termina nos detalhes que a sua produção precisa combinar.</p></header>
      <ol>${preparation.map(([heading, text]) => `<li><h3>${heading}</h3><p>${text}</p></li>`).join('')}</ol>
    </section>
    <section id="duvidas" class="qs-faq"><h2>Dúvidas de quem organiza.</h2>
      <div>${questions.map(([question, answer]) => `<details name="duvidas-apito"><summary>${question}</summary><p>${answer}</p></details>`).join('')}</div>
    </section>
    <section id="equipe" class="qs-team">
      <figure><img src="/media/quem-ana-rosa.webp" alt="Ana Rosa, diretora comercial da Apito de Mestre" width="600" height="600" loading="lazy"></figure>
      <div><h2>Converse com Ana Rosa.</h2><p class="qs-role">Diretora comercial</p><p>Ana lidera as propostas para empresas e celebrações. Se você está em dúvida entre palestra, vivência ou show, descreva o momento que quer criar. Se já escolheu o formato, envie a data, a cidade e o número de convidados para ela preparar uma proposta para o seu evento.</p>
      <a class="qs-button" href="/contato/">Pedir uma proposta <span aria-hidden="true">↗</span></a></div>
    </section></div>
  </div>`;
}
