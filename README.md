# Altiva | API de equipamentos de aventura

Projeto acadêmico de Análise e Desenvolvimento de Sistemas, revisado para portfólio. O catálogo e o painel de administração usam uma API REST em Node.js e Express. A interface usa HTML, CSS e módulos JavaScript com Fetch. O cálculo de aluguel é uma simulação. Ele não reserva estoque nem processa pagamentos.

## Executar no Windows

Use Node.js 24 e abra o terminal na pasta que contém package.json.

~~~sh
npm ci
npm start
~~~

Acesse http://127.0.0.1:3000 no navegador. Não abra o HTML diretamente. Para desenvolver com reinício automático use `npm run dev`. Para testar use `npm test` (SQLite isolado em memória).

A primeira execução cria aventura.sqlite com os oito itens do catálogo original. Estoque, descrições e níveis são exemplos. Na demonstração local SQLite, a conta de ID 1 é administradora por padrão. Clique em **Entrar → Criar uma conta** e use dados fictícios. O cadastro seguinte cria uma conta comum. Sem JWT_SECRET, reiniciar o processo encerra os logins.

## Roteiro de apresentação

1. Abra F12 → Rede → Fetch/XHR. Recarregue a página e veja o JSON de GET /api/equipamentos. A busca, as categorias e a ordenação operam sobre essa resposta no navegador.
2. Busque “colchao” sem acento. Abra o item, entre ou crie uma conta. Três diárias a R$ 30 somam R$ 90. Confira o período mínimo e a resposta ao apagar a quantidade.
3. Como administrador, abra **Gerenciar** e crie um item. Mostre o POST com resposta 201 e o GET seguinte. Edite a diária, volte à vitrine e confira o novo valor. Exclua apenas o item criado para demonstrar o DELETE com resposta 204.
4. Explique a diferença entre 401 (sem login válido) e 403 (conta sem permissão). Mostre o teste que verifica essas respostas mesmo acessando diretamente a API.

## Contrato HTTP

Envie JSON com Content-Type: application/json. Erros usam a chave erro.

| Método e caminho | Acesso | Resultado |
|---|---|---|
| POST /api/auth/cadastro | Público | 201 com id. Envie nome, email e senha de pelo menos 8 caracteres e até 72 bytes. E-mail duplicado retorna 409 |
| POST /api/auth/login | Público | 200 com token ao enviar email e senha. Com web igual a true, grava cookie HttpOnly |
| GET /api/sessao | Público | 200 com autenticado e admin |
| POST /api/auth/logout | Público | 204 e remoção do cookie |
| GET /api/equipamentos | Público | 200 e lista |
| GET /api/equipamentos/:id | Público | 200 e item ou 404 |
| POST /api/equipamentos | Administrador | 201 e id |
| PUT /api/equipamentos/:id | Administrador | 200 com substituição completa |
| DELETE /api/equipamentos/:id | Administrador | 204 sem corpo |

No Postman, copie o token de login em Authorization → Bearer Token. A página de detalhes exige login conforme o exercício original, mas os dados do produto são públicos. Os JWTs expiram em duas horas. Sair do navegador não revoga tokens já copiados.

Exemplo para POST e PUT (imagem de 1 a 8 seleciona uma foto local, 0 usa o símbolo da marca).

~~~json
{
  "nome": "Mochila de 40 litros",
  "categoria": "Trilhas",
  "nivel": "Intermediário",
  "descricao": "Mochila com capa de chuva.",
  "precoDiaria": 29.90,
  "periodoMinimo": 2,
  "dataDisponivel": "2027-01-15",
  "unidadesDisponiveis": 3,
  "imagem": 0
}
~~~

Datas inexistentes, IDs inválidos, estoque negativo e preços com mais de duas casas decimais retornam 400.

## MySQL

1. Em banco novo, execute schema.sql e depois seed.sql uma única vez no banco equipamentos_aventura. Se já usa o esquema original, faça backup e adicione apenas a coluna com `ALTER TABLE equipamento ADD COLUMN imagem INT DEFAULT 0;`. Evite duplicar os itens. Selecione as fotos na edição.
2. Copie .env.example para .env, defina DB_DRIVER=mysql e preencha as variáveis DB_ removendo o #. Use uma conta com acesso ao banco. Reinicie o servidor.
3. Cadastre uma conta e consulte seu ID na tabela usuario. Configure ADMIN_ID com o ID verificado e reinicie. Em MySQL não há administrador automático.

## Como estudar o código

Siga uma edição desde public/cadastro.js até public/api.js. O Express direciona o PUT por src/routes, verifica o JWT e os campos em src/middlewares, chama o controller e executa SQL parametrizado no model. A resposta volta ao navegador, que consulta a lista atualizada. Consulte test/api.test.js para reproduzir os cenários.

## Antes de publicar

Esta versão é voltada à demonstração local. Valide a integração em MySQL, confira a licença das fotos originais e configure HTTPS, NODE_ENV=production, DB_DRIVER, um JWT_SECRET aleatório de pelo menos 32 caracteres e ADMIN_ID verificado. Não envie .env ou o banco ao GitHub. Para uso público, implemente limitação de tentativas de login e revogação de tokens. Para um catálogo grande, mova busca, filtros e paginação para a API.

## Detalhes e avaliações

O GET /api/equipamentos/:id também fornece complemento e avaliacoes. A descrição cadastrada no banco aparece junto ao complemento. Os dois comentários fictícios de cada equipamento e o texto complementar ficam em src/detalhes.json, associados ao nome do produto. Ao renomear um produto, atualize também a chave nesse arquivo e reinicie o servidor. Novos produtos sem esse conteúdo mostram apenas a descrição cadastrada e um aviso de ausência de avaliações.

Comprar e Adicionar ao carrinho são botões visuais desativados. Consulte FOTOS.md para as origens das fotos do catálogo.
