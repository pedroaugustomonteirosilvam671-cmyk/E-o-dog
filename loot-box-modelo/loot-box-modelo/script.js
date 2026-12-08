const URL_API = "https://dog.ceo/api/breeds/image/random";

const carta = document.querySelector("#carta");
const foto = document.querySelector("#foto");
const raca = document.querySelector("#raca");
const raridade = document.querySelector("#raridade");
const mensagem = document.querySelector("#mensagem");
const botao = document.querySelector("#botao");

async function buscarCachorro() {
  const resposta = await fetch(URL_API, {
    signal: AbortSignal.timeout(8000)
  });

  if (!resposta.ok) {
    throw new Error(`Erro HTTP: ${resposta.status}`);
  }

  const dados = await resposta.json();

  if (dados.status !== "success") {
    throw new Error("A API não retornou status de sucesso.");
  }

  return dados.message;
}
function extrairRaca(url) {
  const partes = url.split("/");
  const indiceBreeds = partes.indexOf("breeds");
  const racaBruta = partes[indiceBreeds + 1]; 

  if (racaBruta.includes("-")) {
    const [principal, variacao] = racaBruta.split("-");
    return `${principal} (${variacao})`;
  }

  return racaBruta;
}
function sortearRaridade() {
  const sorteio = Math.random();

  if (sorteio < 0.70){
    return { classe: "comum", nome: "Comum"};
    } else if (sorteio < 0.90) {
    return { classe: "raro", nome: "Raro"}; 
    } else if (sorteio < 0.98) {
    return { classe: "epico", nome: "Épico"};
    } else {
    return { classe: "lendario", nome: "Lendário"};   
  }
}

function carregarImagem(url) {
  return new Promise((resolve, reject) => {
    foto.onload = resolve;
    foto.onerror = () => reject(new Error("A imagem não carregou."));
    foto.src = url;
  });
}

async function abrirPacote() {

  botao.disabled = true;
  carta.className = "carta fechada abrindo";
  mensagem.textContent = "Abrindo...";

  try {
    const urlImagem = await buscarCachorro();
    await carregarImagem(urlImagem);

    const nomeRaca = extrairRaca(urlImagem);
    const raridadeSorteada = sortearRaridade();

    raca.textContent = nomeRaca;
    raridade.textContent = raridadeSorteada.nome;
    foto.alt = `Cachorro da raça ${nomeRaca}`;

    carta.className = "carta revelada " + raridadeSorteada.classe;
    mensagem.textContent = "";
  } catch (erro) {
    console.error("Erro ao abrir pacote:", erro);
    carta.className = "carta fechada";

    if (erro.name === "TimeoutError") {
      mensagem.textContent = "A conexão demorou muito para responder. Tente novamente!";
    } else {
      mensagem.textContent = "Não foi possível abrir o pacote. Verifique sua conexão ou tente de novo.";
    }
  } finally {
    botao.disabled = false;
  }
}

botao.addEventListener("click", abrirPacote);