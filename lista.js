const listaPratos = document.querySelector('#listaPratos');
const filtroCategoria = document.querySelector('#filtroCategoria');
const filtroDisponivel = document.querySelector('#filtroDisponivel');

async function carregarCategorias() {
    const resposta = await fetch('/api/categorias');
    const categorias = await resposta.json();

    categorias.forEach(categoria => {
        filtroCategoria.innerHTML += `
            <option value="${categoria.nome}">
                ${categoria.nome}
            </option>
        `;
    });
}

async function carregarPratos() {
    let url = '/api/pratos';

    const categoria = filtroCategoria.value;
    const disponivel = filtroDisponivel.value;

    if (categoria && disponivel) {
        url += `?categoria=${categoria}&disponivel=${disponivel}`;
    } else if (categoria) {
        url += `?categoria=${categoria}`;
    } else if (disponivel) {
        url += `?disponivel=${disponivel}`;
    }

    const resposta = await fetch(url);
    const pratos = await resposta.json();

    listaPratos.innerHTML = '';

    pratos.forEach(prato => {

        let status = '';

        if (prato.disponivel) {
            status = 'Disponível';
        } else {
            status = 'Indisponível';
        }

        listaPratos.innerHTML += `
            <div>
                <h2>${prato.nome}</h2>

                <p>${prato.descricao || ''}</p>

                <p>Categoria: ${prato.categoria}</p>

                <p>Preço: R$ ${prato.preco}</p>

                <p>Status: ${status}</p>

                <button onclick="removerPrato(${prato.id})">
                    Remover
                </button>

                <hr>
            </div>
        `;
    });
}

async function removerPrato(id) {
    const resposta = await fetch(`/api/pratos/${id}`, {
        method: 'DELETE'
    });

    const resultado = await resposta.json();

    alert(resultado.mensagem || resultado.erro);

    carregarPratos();
}

filtroCategoria.addEventListener('change', carregarPratos);

filtroDisponivel.addEventListener('change', carregarPratos);

carregarCategorias();
carregarPratos();