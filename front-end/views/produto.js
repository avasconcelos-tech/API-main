import { checarAutenticacao, obterUsuarioLogado } from "../utils/auth.js";
import { getProdutos, uploadImagemProduto } from "../api/services.js";

// 1. Garante que o usuário está logado
checarAutenticacao();

const modal = document.getElementById("modal-produto");
const btnNovo = document.getElementById("btn-novo-produto");
const btnFechar = document.getElementById("btn-fechar-modal");

// Evento para abrir o modal
if (btnNovo) {
  btnNovo.addEventListener("click", () => {
    modal.classList.add("active");
  });
}

// 2. Controla o que aparece na tela pelo perfil do usuário (RBAC)
const usuario = obterUsuarioLogado();
if (usuario && usuario.perfil === "OPERACIONAL") {
  const btnNovo = document.getElementById("btn-novo-produto");
  if (btnNovo) btnNovo.style.display = "none"; // Esconde botão de cadastro
}

// 3. Renderiza a tabela de produtos
async function carregarProdutos() {
  try {
    const res = await getProdutos();
    const tabela = document.getElementById("tbody-produtos");
    tabela.innerHTML = "";

    res.dados.forEach((prod) => {
      tabela.innerHTML += `
                <tr>
                    <td>${prod.id}</td>
                    <td>${prod.nome}</td>
                    <td>${prod.categoria}</td>
                    <td>R$ ${prod.custo.toFixed(2)}</td>
                    <td>${prod.estoque_atual}</td>
                    <td>
                        <input type="file" id="file-${prod.id}" style="display:none" />
                        <button class="btn-upload" data-id="${prod.id}">Enviar Imagem</button>
                    </td>
                </tr>
            `;
    });

    configurarBotoesUpload();
  } catch (err) {
    alert(err.message);
  }
}

function configurarBotoesUpload() {
  document.querySelectorAll(".btn-upload").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = e.target.getAttribute("data-id");
      const fileInput = document.getElementById(`file-${id}`);
      fileInput.click();

      fileInput.onchange = async () => {
        if (fileInput.files[0]) {
          try {
            await uploadImagemProduto(id, fileInput.files[0]);
            alert("Imagem enviada com sucesso!");
            carregarProdutos();
          } catch (err) {
            alert(err.message);
          }
        }
      };
    });
  });
}

document.addEventListener("DOMContentLoaded", carregarProdutos);
