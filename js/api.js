/* eslint-env browser */
/* global showSuccessMessage, showErrorMessage, submitWorkshopData, loadCommitments, displayCommitments, updateLikeButton, resetWorkshop */

// Configuração da API
const API_BASE_URL = 'http://localhost:3000/api';

// Gerar ID de sessão único
const sessionId = localStorage.getItem('sessionId') ||
  'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
localStorage.setItem('sessionId', sessionId);

// NÃO declarar selectedRating e workshopData aqui - usar do window
// Função para fazer requisições à API
async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Erro na requisição');
    }

    return data;
  } catch (error) {
    console.error('Erro na API:', error);
    throw error;
  }
}

// Atualizar função de submissão de rating
async function submitRating() {
  try {
    // Pegar valor atual do selectedRating do window
    const currentRating = window.selectedRating || 5;

    await apiRequest('/ratings', {
      method: 'POST',
      body: JSON.stringify({
        value: currentRating,
        sessionId: sessionId
      })
    });

    // Atualizar estatísticas
    await updateRatingStats();

    showSuccessMessage(`Avaliação enviada! Você avaliou: ${currentRating}/10`);
  } catch (error) {
    showErrorMessage('Erro ao enviar avaliação: ' + error.message);
  }
}

// Carregar e atualizar estatísticas
async function updateRatingStats() {
  try {
    const stats = await apiRequest('/ratings/stats');
    const currentRatingEl = document.getElementById('currentRating');
    const voteCountEl = document.getElementById('voteCount');

    if (currentRatingEl) currentRatingEl.textContent = stats.data.average;
    if (voteCountEl) voteCountEl.textContent = stats.data.totalVotes;
  } catch (error) {
    console.error('Erro ao carregar estatísticas:', error);
  }
}

// Submeter workshop
async function submitWorkshopData() {
  try {
    // Pegar dados atuais do window
    const currentWorkshopData = window.workshopData || {
      training: '',
      method: '',
      timeframe: '',
      team: ''
    };

    await apiRequest('/workshops', {
      method: 'POST',
      body: JSON.stringify({
        training: currentWorkshopData.training,
        method: currentWorkshopData.method,
        timeframe: currentWorkshopData.timeframe,
        team: currentWorkshopData.team,
        sessionId: sessionId
      })
    });

    showSuccessMessage('Ideia enviada com sucesso!');
    if (window.resetWorkshop) {
      window.resetWorkshop();
    }
  } catch (error) {
    showErrorMessage('Erro ao enviar ideia: ' + error.message);
  }
}

// Submeter compromisso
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
    await apiRequest('/commitments', {
      method: 'POST',
      body: JSON.stringify({
        text: commitment,
        sessionId: sessionId
      })
    });

    showSuccessMessage('Compromisso publicado com sucesso!');
    commitmentEl.value = '';

    // Recarregar lista de compromissos
    await loadCommitments();
  } catch (error) {
    showErrorMessage('Erro ao publicar compromisso: ' + error.message);
  }
}

// Carregar lista de compromissos
async function loadCommitments(sortBy = 'recent') {
  try {
    const response = await apiRequest(`/commitments?sortBy=${sortBy}`);
    if (window.displayCommitments) {
      window.displayCommitments(response.data.commitments);
    }
  } catch (error) {
    console.error('Erro ao carregar compromissos:', error);
    showErrorMessage('Erro ao carregar compromissos');
  }
}

// Curtir compromisso
async function likeCommitment(commitmentId) {
  try {
    const response = await apiRequest(`/commitments/${commitmentId}/like`, {
      method: 'POST',
      body: JSON.stringify({ sessionId })
    });

    // Atualizar interface
    if (window.updateLikeButton) {
      window.updateLikeButton(commitmentId, response.data.likes, response.data.userLiked);
    }
  } catch (error) {
    showErrorMessage('Erro ao curtir compromisso');
  }
}

// Funções de UI auxiliares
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

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', function () {
  // Aguardar um pouco para garantir que app.js carregou
  setTimeout(() => {
    updateRatingStats();
    checkBackendConnection();
  }, 100);
});

// Verificar conexão com backend
async function checkBackendConnection() {
  try {
    await apiRequest('/health');
    console.log('✅ Backend conectado com sucesso');
  } catch (error) {
    console.warn('⚠️ Backend não está respondendo. Verifique se o servidor está rodando.');
    showErrorMessage('Não foi possível conectar ao servidor. Algumas funcionalidades podem não funcionar.');
  }
}

// Make functions global for HTML onclick events
window.submitRating = submitRating;
window.submitCommitment = submitCommitment;
window.loadCommitments = loadCommitments;
window.likeCommitment = likeCommitment;
window.submitWorkshopData = submitWorkshopData;
window.showSuccessMessage = showSuccessMessage;
window.showErrorMessage = showErrorMessage;

// Export sessionId
window.sessionId = sessionId;
