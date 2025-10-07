import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

const firebaseConfig = {
  // ATENÇÃO: COLOQUE AQUI SUAS PRÓPRIAS CHAVES DO FIREBASE.
  // Você pode obtê-las no Console do Firebase, em Configurações do Projeto.
  apiKey: "SUA_CHAVE_API_AQUI_PELO_AMOR_DE_DEUS",
  authDomain: "seu-dominio-aqui.firebaseapp.com",
  projectId: "seu-project-id-aqui",

  // O valor desses campos você também encontra nas Configurações do Projeto:
  storageBucket: "seu-project-id-aqui.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdefghijklmnopqrstuvwxyz",
  measurementId: "G-ABCDEFGHIJ" // Se estiver usando Analytics
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);