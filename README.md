# 🚀 EncontroT&Q: Plataforma de Interatividade e Feedback para Treinamentos

## Descrição do Projeto

O **EncontroT&Q** é uma solução web desenvolvida para promover a interatividade e coletar feedback dinâmico durante os Encontros de Monitores e Instrutores de Qualidade.

O projeto nasceu da necessidade real de transformar reuniões de monitoria em sessões mais engajadoras, oferecendo ferramentas que incentivam a participação ativa e a geração de valor imediato, como a avaliação de conteúdo e a colaboração em novas ideias.

## Funcionalidades

O site é uma aplicação Single-Page Application (SPA) leve, com as seguintes funcionalidades principais:

* **Avaliação de Treinamentos**: Permite que Monitores e Instrutores avaliem o conteúdo dos treinamentos e sessões de forma rápida e intuitiva.

* **Mural de Ideias e Sugestões**: Cria um espaço colaborativo onde novas ideias e sugestões de temas para futuros treinamentos podem ser postadas e visualizadas por todos.

* **Área de Postagens Dinâmicas**: Uma seção que permite postagens abertas, onde os usuários podem interagir e dar "Likes" (curtidas) nos posts mais relevantes ou populares.

# 🛠️ Tecnologias Utilizadas

O projeto é uma aplicação serverless utilizando a seguinte stack:

* **Frontend**: HTML, CSS, e JavaScript (Vanilla JS).

* **Backend / Database**: Firebase Firestore (para persistência de dados, likes, postagens e avaliações).

* **Hospedagem**: Firebase Hosting.

# ⚙️ Configuração e Instalação Local

Este é um projeto serverless que requer que o usuário possua uma conta Firebase e configure as chaves de API.

## Pré-requisitos

* **Node.js e npm**: Instalados na sua máquina.

* **Firebase CLI**: Instalado globalmente.

npm install -g firebase-tools


* **Conta Firebase**: Uma conta ativa e um novo projeto criado no Console do Firebase.

* **Login no CLI**: Faça login no Firebase CLI.

firebase login


## Passo a Passo

### **1. Baixar o Projeto**

Clone o repositório ou baixe o código-fonte para a sua máquina e navegue até a pasta do projeto.

### **2. Instalar Dependências**

Instale as dependências do projeto listadas no `package.json` (principalmente o SDK do Firebase):

npm install


### **3. Configurar as Chaves de API**

No seu projeto, localize o arquivo JavaScript responsável pela inicialização do Firebase (provavelmente em uma pasta `js/` ou na raiz). Cole as chaves de configuração do seu próprio projeto Firebase no objeto `firebaseConfig`.

Você encontra essas chaves no Console do Firebase > Configurações do Projeto (ícone de engrenagem) > Seus Aplicativos.

const firebaseConfig = {
// ATENÇÃO: SUBSTITUA TODOS OS VALORES ABAIXO PELOS DO SEU PROJETO!
apiKey: "SUA_API_KEY_AQUI",
authDomain: "https://www.google.com/search?q=seu-dominio-aqui.firebaseapp.com",
projectId: "seu-project-id-aqui",
storageBucket: "https://www.google.com/search?q=seu-project-id-aqui.appspot.com",
messagingSenderId: "123456789012",
appId: "1:123456789012:web:abcdefghijklmnopqrstuvwxyz",
// measurementId: "G-ABCDEFGHIJ" // Opcional se usar Analytics
};


### **4. Inicializar o Firebase CLI no Projeto**

Na pasta raiz do projeto, vincule-o ao seu novo Projeto Firebase.

firebase init


* Selecione `Use an existing project` e escolha o projeto que você criou.

* Selecione **Hosting** e **Firestore**.

* **Hosting Setup**:

  * `What do you want to use as your public directory?` Digite **.** (ponto)

  * `Configure as a single-page app (rewrite all urls to /index.html)?` **No** (ou `Yes` se seu site for SPA).

* **Firestore Setup**: Mantenha os nomes padrão para `firestore.rules` e `firestore.indexes.json`.

# 🌐 Deploy do Projeto

Após a configuração, você pode realizar o deploy para o Firebase Hosting e as regras do Firestore para produção.

## Deploy dos Arquivos de Configuração e Regras

firebase deploy --only firestore:rules


## Deploy do Site (Hosting)

firebase deploy --only hosting


O projeto estará disponível no URL fornecido pelo Firebase Hosting.

# 👥 Contribuições

Este projeto foi desenvolvido por:

* Nicholas Santos (Desenvolvedor Principal)

* Thiago Luciano (tlsilva89) - Perfil no GitHub: [https://github.com/tlsilva89](https://www.google.com/search?q=https://github.com/tlsilva89)

Sinta-se à vontade para abrir **issues** ou enviar **pull requests** para melhorias!