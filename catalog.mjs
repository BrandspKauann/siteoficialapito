export const groups = {
  '/palestras/': {label:'Palestras', title:'Palestras com Mestre Anselmo Xavier', desc:'Liderança, ritmo e escuta a partir da experiência das escolas de samba. Conheça os encontros para convenções e eventos empresariais.', img:'palestras', routes:[
    ['Palestra motivacional','/palestra-motivacional-para-empresas/'],['Conheça o palestrante','/mestre-anselmo-xavier-palestrante/'],['Podcast','/podcast/']]},
  '/treinamentos/': {label:'Treinamentos', title:'Treinamentos para equipes', desc:'Vivências musicais para trabalhar escuta, liderança e colaboração. Escolha o formato que conversa com o momento da sua equipe.', img:'experiencia', routes:[
    ['Team building com bateria','/dinamica-team-building-com-bateria-de-escola-de-samba/'],
    ['Treinamento com samba','/treinamento-com-samba-para-equipes/'],
    ['Palestra motivacional','/palestra-motivacional-para-empresas/']]},
  '/shows/': {label:'Shows',title:'Shows para o seu evento',desc:'Da roda de samba ao palco de uma convenção, encontre a formação musical para a sua festa.',img:'shows',routes:[
    ['Bateria de escola de samba','/bateria-escola-de-samba/'],['Roda de samba raiz','/roda-de-samba-raiz/'],['Grupo de pagode','/grupo-de-pagode/'],['Show de passistas','/show-de-passistas/'],['Samba de gafieira','/show-samba-de-gafieira/'],['Banda para festas','/banda-para-festas/'],['Banda para casamento','/banda-para-casamento-e-atracao-musical-para-festa/'],['Bossa nova e jazz','/bossa-nova-e-jazz/'],['Chorinho instrumental','/chorinho-instrumental/'],['Aniversário','/aniversario/'],['Show para eventos e festas','/show-para-eventos-e-festas/'],['Live tambores','/live-tambores/'],['Robô de LED','/robo-de-led/'],['Bandas e atrações','/shows-de-samba-bandas-e-musicas-para-eventos/']]},
  '/eventos/': {label:'Eventos',title:'Eventos corporativos',desc:'Música, conteúdo e produção para encontros de negócios. Planeje as atrações e a estrutura que o seu evento pede.',img:'eventos',routes:[
    ['Evento corporativo','/evento-corporativo/'],['DJ, som e luz','/dj-profissional-som-e-luz/'],['Estrutura audiovisual','/estrutura-audiovisual/'],['Produto de mídia','/produto-de-midia/'],['Composições','/composicoes/'],['Podcast','/podcast/']]}
};
export const services=['Atividade vivencial','Dinâmica de team building','Evento corporativo','Palestra motivacional','Banda para festas','Escola de samba','Grupo de pagode','Outra experiência'];
export const homepage={path:'/',title:'Apito de Mestre | Treinamentos, shows e eventos corporativos',description:'Team building com bateria de escola de samba, palestras e shows para empresas. Conheça as experiências da Apito de Mestre e planeje seu evento.',type:'page'};
export const contact={path:'/contato/',title:'Planeje seu evento',description:'Solicite uma proposta de treinamento, show ou evento corporativo com a Apito de Mestre.',type:'page'};
export const directory={path:'/mapa-do-site/',title:'Mapa do site',description:'Encontre os serviços, artigos e temas publicados pela Apito de Mestre.',type:'page'};
export const blog={path:'/blog/',title:'Blog da Apito de Mestre',description:'Ideias e experiências sobre música, eventos corporativos e desenvolvimento de equipes.',type:'page'};
export function cleanPath(value){
  if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//'))return '';
  try{
    const decoded=decodeURI(value.split(/[?#]/)[0]).normalize('NFC');
    if(/[\\\u0000-\u001f]/.test(decoded)||decoded.startsWith('//'))return '';
    return decoded==='/'?'/':decoded.replace(/\/+$/,'')+'/';
  }catch{return '';}
}
export function esc(s=''){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
