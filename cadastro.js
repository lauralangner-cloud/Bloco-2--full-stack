const formCadastro = document.querySelector('#formCadastro');

const nome = document.querySelector('#nome');
const descricao = document.querySelector('#descricao');
const preco = document.querySelector('#preco');
const categoria = document.querySelector('#categoria');
const disponivel = document.querySelector('#disponivel');

const mensagem = document.querySelector('#mensagem');

async function carregarCategorias() {
    const resposta = await fetch('/api/categorias');
    const categorias = await resposta.json();

    categorias.forEach(categoriaItem => {
        categoria.innerHTML += `
            <option value="${categoriaItem.id}">
                ${categoriaItem.nome}
            </option>
        `;
    });
}

formCadastro.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const prato = {
        nome: nome.value,
        descricao: descricao.value,
        preco: Number(preco.value),
        disponivel: disponivel.value === 'true',
        categoria_id: Number(categoria.value)
    };

    const resposta = await fetch('/api/pratos', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(prato)
    });

    const resultado = await resposta.json();

    if (resposta.ok) {
        mensagem.textContent = 'Prato cadastrado com sucesso!';

        formCadastro.reset();
    } else {
        mensagem.textContent = resultado.erro;
    }
});

carregarCategorias();