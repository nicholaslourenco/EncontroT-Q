/* eslint-env browser */
import { db } from './firebase-config.js';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  where,
  updateDoc,
  doc,
  increment,
  getDoc,
  limit
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Gerar ID de sessão único
const sessionId = localStorage.getItem('sessionId') ||
  'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
localStorage.setItem('sessionId', sessionId);

// === RATINGS ===
async function submitRating() {
  try {
    const currentRating = window.selectedRating || 5;

    // Adicionar rating ao Firestore
    await addDoc(collection(db, 'ratings'), {
      value: currentRating,
      sessionId: sessionId,
      createdAt: new Date()
    });

    // Atualizar estatísticas
    await updateRatingStats();

    showSuccessMessage(`Avaliação enviada! Você avaliou: ${currentRating}/10`);
  } catch (error) {
    console.error('Erro ao enviar avaliação:', error);
    showErrorMessage('Erro ao enviar avaliação: ' + error.message);
  }
}

async function updateRatingStats() {
  try {
    // Buscar todos os ratings
    const ratingsQuery = query(collection(db, 'ratings'));
    const querySnapshot = await getDocs(ratingsQuery);
    
    let totalVotes = 0;
    let totalSum = 0;

    querySnapshot.forEach((doc) => {
      const rating = doc.data();
      totalVotes++;
      totalSum += rating.value;
    });

    const average = totalVotes > 0 ? (totalSum / totalVotes).toFixed(1) : '0.0';

    // Atualizar interface
    const currentRatingEl = document.getElementById('currentRating');
    const voteCountEl = document.getElementById('voteCount');

    if (currentRatingEl) currentRatingEl.textContent = average;
    if (voteCountEl) voteCountEl.textContent = totalVotes;
  } catch (error) {
    console.error('Erro ao carregar estatísticas:', error);
  }
}

// === WORKSHOPS ===
async function submitWorkshopData() {
  try {
    const currentWorkshopData = window.workshopData || {
      training: '',
      method: '',
      timeframe: '',
      team: ''
    };

    // Adicionar workshop ao Firestore
    await addDoc(collection(db, 'workshops'), {
      training: currentWorkshopData.training, //
      method: currentWorkshopData.method, //
      timeframe: currentWorkshopData.timeframe, //
      team: currentWorkshopData.team,
      sessionId: sessionId,
      createdAt: new Date()
    });

    showSuccessMessage('Ideia enviada com sucesso!');
    /*if (window.resetWorkshop) {
      window.resetWorkshop();
    }*/

    loadWorkshops();
  } catch (error) {
    console.error('Erro ao enviar ideia:', error);
    showErrorMessage('Erro ao enviar ideia: ' + error.message);
  }
}

// === COMMITMENTS ===
async function submitCommitment() {
  const commitmentEl = document.getElementById('commitmentText');
  if (!commitmentEl) {
    showErrorMessage('Campo de compromisso não encontrado.');
    return;
  }

  const commitment = commitmentEl.value;
  if (!commitment.trim()) {
    showErrorMessage('Por favor, digite seu compromisso antes de publicar.');
    return;
  }

  try {
    // Adicionar compromisso ao Firestore
    await addDoc(collection(db, 'commitments'), {
      text: commitment,
      sessionId: sessionId,
      likes: 0,
      likedBy: [],
      createdAt: new Date()
    });

    showSuccessMessage('Compromisso publicado com sucesso!');
    commitmentEl.value = '';

    // Recarregar lista de compromissos
    await loadCommitments();
  } catch (error) {
    console.error('Erro ao publicar compromisso:', error);
    showErrorMessage('Erro ao publicar compromisso: ' + error.message);
  }
}

async function loadWorkshops() {
  try {
    let workshopsQuery;

    workshopsQuery = query(
      collection(db, 'workshops'),
      limit(50)
    );

    const querySnapshot = await getDocs(workshopsQuery);
    const workshops = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      workshops.push({
        _id: doc.id,
        training: data.training,
        method: data.method,
        timeframe: data.timeframe,
        team: data.team,
        createdAt: data.createdAt.toDate()
      });
    });

    if (window.displayWorkshops) {
      window.displayWorkshops(workshops);
    }

  } catch (error) {
    console.error('Erro ao carregar oficinas:', error);
    showErrorMessage('Erro ao carregar oficinas');
  }
}

async function loadCommitments(sortBy = 'recent') {
  try {
    let commitmentsQuery;
    
    if (sortBy === 'likes') {
      // Ordenar por likes (descendente)
      commitmentsQuery = query(
        collection(db, 'commitments'),
        orderBy('likes', 'desc'),
        limit(50)
      );
    } else {
      // Ordenar por data (mais recentes primeiro)
      commitmentsQuery = query(
        collection(db, 'commitments'),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
    }

    const querySnapshot = await getDocs(commitmentsQuery);
    const commitments = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      commitments.push({
        _id: doc.id,
        text: data.text,
        likes: data.likes || 0,
        createdAt: data.createdAt.toDate(),
        userLiked: (data.likedBy || []).includes(sessionId)
      });
    });

    if (window.displayCommitments) {
      window.displayCommitments(commitments);
    }
  } catch (error) {
    console.error('Erro ao carregar compromissos:', error);
    showErrorMessage('Erro ao carregar compromissos');
  }
}

async function likeCommitment(commitmentId) {
  try {
    const commitmentRef = doc(db, 'commitments', commitmentId);
    const commitmentDoc = await getDoc(commitmentRef);
    
    if (!commitmentDoc.exists()) {
      showErrorMessage('Compromisso não encontrado');
      return;
    }

    const data = commitmentDoc.data();
    const likedBy = data.likedBy || [];
    const userLiked = likedBy.includes(sessionId);

    if (userLiked) {
      // Remover like
      await updateDoc(commitmentRef, {
        likes: increment(-1),
        likedBy: likedBy.filter(id => id !== sessionId)
      });
    } else {
      // Adicionar like
      await updateDoc(commitmentRef, {
        likes: increment(1),
        likedBy: [...likedBy, sessionId]
      });
    }

    // Atualizar interface
    const newLikes = (data.likes || 0) + (userLiked ? -1 : 1);
    if (window.updateLikeButton) {
      window.updateLikeButton(commitmentId, newLikes, !userLiked);
    }
  } catch (error) {
    console.error('Erro ao curtir compromisso:', error);
    showErrorMessage('Erro ao curtir compromisso');
  }
}

// === Gerar relatórios de ratings ===
async function downloadRatingsReport() {
    try {
        const ratingsQuery = query(collection(db, 'ratings'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(ratingsQuery);

        if (snapshot.empty) {
            showErrorMessage('Nenhum dado de ratings para gerar o relatório.');
            return;
        }

        const data = [];
        snapshot.forEach(doc => {
            const docData = doc.data();
            data.push({
                'ID': doc.id,
                'Nota': docData.value,
                'Data e Hora': docData.createdAt.toDate().toLocaleString('pt-BR')
            });
        });

        // Cria a planilha a partir dos dados JSON
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Ratings');

        // Salva o arquivo com o nome 'relatorio_ratings.xlsx'
        XLSX.writeFile(workbook, 'relatorio_ratings.xlsx');
        showSuccessMessage('Relatório de ratings gerado e baixado com sucesso!');

    } catch (error) {
        console.error('Erro ao gerar relatório de ratings:', error);
        showErrorMessage('Erro ao gerar o relatório: ' + error.message);
    }
}

// === Gerar relatórios de Workshops ===
async function downloadWorkshopsReport() {
    try {
        const workshopsQuery = query(collection(db, 'workshops'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(workshopsQuery);

        if (snapshot.empty) {
            showErrorMessage('Nenhum dado de workshops para gerar o relatório.');
            return;
        }

        const data = [];
        snapshot.forEach(doc => {
            const docData = doc.data();
            data.push({
                'ID': doc.id,
                'Treinamento': docData.training,
                'Método de Medição': docData.method,
                'Prazo': docData.timeframe,
                'Como Envolver a Equipe': docData.team,
                'Data e Hora': docData.createdAt.toDate().toLocaleString('pt-BR')
            });
        });

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Workshops');

        XLSX.writeFile(workbook, 'relatorio_workshops.xlsx');
        showSuccessMessage('Relatório de workshops gerado e baixado com sucesso!');

    } catch (error) {
        console.error('Erro ao gerar relatório de workshops:', error);
        showErrorMessage('Erro ao gerar o relatório: ' + error.message);
    }
}

// === UI HELPERS ===
function showSuccessMessage(message) {
  showToast(message, 'success');
}

function showErrorMessage(message) {
  showToast(message, 'error');
}

function showToast(message, type = 'info') {
  // Criar elemento de toast
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  // Adicionar estilos
  Object.assign(toast.style, {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '15px 20px',
    borderRadius: '10px',
    color: 'white',
    fontSize: '14px',
    zIndex: '10000',
    animation: 'slideIn 0.3s ease-out',
    backgroundColor: type === 'success' ? '#10b981' :
      type === 'error' ? '#ef4444' : '#3b82f6'
  });

  // Adicionar animações CSS se não existirem
  if (!document.querySelector('#toast-styles')) {
    const style = document.createElement('style');
    style.id = 'toast-styles';
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  document.body.appendChild(toast);

  // Remover após 3 segundos
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease-in';
    setTimeout(() => {
      if (document.body.contains(toast)) {
        document.body.removeChild(toast);
      }
    }, 300);
  }, 3000);
}

// === INICIALIZAÇÃO ===
document.addEventListener('DOMContentLoaded', function () {
  // Aguardar um pouco para garantir que app.js carregou
  setTimeout(() => {
    updateRatingStats();
    console.log('✅ Firebase conectado com sucesso');
  }, 100);
});

// Tornar funções globais para eventos HTML
window.submitRating = submitRating;
window.submitCommitment = submitCommitment;
window.loadWorkshops = loadWorkshops;
window.loadCommitments = loadCommitments;
window.likeCommitment = likeCommitment;
window.submitWorkshopData = submitWorkshopData;
window.showSuccessMessage = showSuccessMessage;
window.downloadRatingsReport = downloadRatingsReport;
window.downloadWorkshopsReport = downloadWorkshopsReport;
window.showErrorMessage = showErrorMessage;
window.sessionId = sessionId;