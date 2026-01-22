/**
 * S.A.E - SISTEMA DE ANÁLISE ESTRUTURAL
 * Lógica Baseada em Álgebra Linear e Espaços Vetoriais R⁴
 */

// 1. Definição dos Vetores de Referência (Centróides)
// Estrutura do Vetor: [Fissura, Idade, Umidade, Flecha]
const CENTROIDES = {
    SEGURA: [0.05, 5, 15, 1.5],
    MONITORAMENTO: [0.8, 25, 45, 12],
    IMEDIATA: [3.5, 50, 85, 35]
};

// Pesos para o Produto Interno Ponderado (Importância Relativa)
const PESOS = [5, 1, 2, 4]; // Fissura e Flecha têm maior peso na segurança
const VAR_NAMES = ["Fissura", "Idade", "Umidade", "Flecha"];

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('calcForm');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        executarAnalise();
    });
});

function executarAnalise() {
    // 2. Captura e Validação de Dados
    const inputVector = [
        parseFloat(document.getElementById('val_fissura').value),
        parseFloat(document.getElementById('val_idade').value),
        parseFloat(document.getElementById('val_umidade').value),
        parseFloat(document.getElementById('val_flecha').value)
    ];

    const metrica = document.getElementById('metrica_escolhida').value;

    // 3. Processamento Matemático
    const resultado = classificar(inputVector, metrica);
    const similaridade = calcularCosseno(inputVector, CENTROIDES[resultado.categoria]);
    const fatorCritico = identificarFatorCritico(inputVector, CENTROIDES[resultado.categoria]);

    // 4. Atualização da Interface
    exibirResultados(resultado, similaridade, fatorCritico);
}

// --- FUNÇÕES DE ÁLGEBRA LINEAR ---

/**
 * Produto Interno: ⟨u, v⟩
 */
function produtoInterno(u, v, tipo) {
    if (tipo === 'ponderada') {
        return u.reduce((acc, val, i) => acc + (val * v[i] * PESOS[i]), 0);
    }
    return u.reduce((acc, val, i) => acc + (val * v[i]), 0);
}

/**
 * Norma Vetorial: ||v|| = √⟨v, v⟩
 */
function norma(v) {
    return Math.sqrt(v.reduce((acc, val) => acc + (val * val), 0));
}

/**
 * Similaridade de Cosseno (Reconhecimento de Padrão Angular)
 */
function calcularCosseno(u, v) {
    const dot = produtoInterno(u, v, 'usual');
    const magU = norma(u);
    const magV = norma(v);
    if (magU === 0 || magV === 0) return 0;
    return (dot / (magU * magV)) * 100;
}

/**
 * Classificação por Distância Mínima: d(u, v) = ||u - v||
 */
function classificar(u, metrica) {
    let menorDistancia = Infinity;
    let categoriaVencedora = "";

    for (const [cat, vPadrao] of Object.entries(CENTROIDES)) {
        // Vetor diferença: (u - v)
        const diff = u.map((val, i) => val - vPadrao[i]);
        
        // Distância induzida pela métrica escolhida
        const d = Math.sqrt(produtoInterno(diff, diff, metrica));

        if (d < menorDistancia) {
            menorDistancia = d;
            categoriaVencedora = cat;
        }
    }
    return { categoria: categoriaVencedora, distancia: menorDistancia };
}

/**
 * Identifica qual dimensão do R⁴ mais contribuiu para o afastamento do padrão
 */
function identificarFatorCritico(u, v) {
    let maiorDesvio = -1;
    let index = 0;

    u.forEach((val, i) => {
        // Normalização do desvio para comparação justa entre mm e anos
        const desvio = Math.abs(val - v[i]) / (v[i] || 1);
        if (desvio > maiorDesvio) {
            maiorDesvio = desvio;
            index = i;
        }
    });
    return VAR_NAMES[index];
}

// --- INTERFACE DE RESULTADOS ---

function exibirResultados(res, sim, fator) {
    const container = document.getElementById('resultContainer');
    const labelStatus = document.getElementById('finalClass');
    
    container.classList.remove('hidden');

    const config = {
        SEGURA: { cor: "#10b981", texto: "Estrutura Segura", msg: "Os parâmetros analisados indicam estabilidade estrutural conforme modelos normativos." },
        MONITORAMENTO: { cor: "#f59e0b", texto: "Monitoramento", msg: "Sinais de fadiga detectados. Recomenda-se acompanhamento técnico trimestral." },
        IMEDIATA: { cor: "#ef4444", texto: "Intervenção Imediata", msg: "Risco elevado detectado. Necessária inspeção física urgente e possível escoramento." }
    };

    const status = config[res.categoria];

    // Aplicando resultados no HTML
    labelStatus.innerText = status.texto;
    labelStatus.style.color = status.cor;
    document.getElementById('resultContainer').style.borderLeftColor = status.cor;
    
    document.getElementById('res_gargalo').innerText = fator;
    document.getElementById('res_confid').innerText = sim.toFixed(1) + "%";
    document.getElementById('res_msg').innerText = status.msg;
    document.getElementById('res_math').innerText = `Métrica d = ${res.distancia.toFixed(4)}`;

    // Scroll suave para o diagnóstico
    container.scrollIntoView({ behavior: 'smooth' });
}