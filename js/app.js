/* eslint-env browser */
/* global showSuccessMessage, showErrorMessage, submitWorkshopData, loadCommitments, displayCommitments, updateLikeButton, submitRating */

// Global Variables
let currentPage = 'thermometer';
let currentStep = 1;
let selectedRating = 5;
let selectedTime = null;
let votes = 0;
let totalRating = 0;

// Workshop data
let workshopData = {
  training: '',
  method: '',
  timeframe: '',
  team: ''
};

// Initialize
document.addEventListener('DOMContentLoaded', function () {
  updateRatingDisplay();
  showStep(1);

  // Sincronizar com window após carregamento
  window.selectedRating = selectedRating;
  window.workshopData = workshopData;
});

// Page Navigation
function showPage(pageName) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(page => {
    page.classList.add('hidden');
  });

  // Remove active class from all nav buttons
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  // Show selected page
  document.getElementById(`page-${pageName}`).classList.remove('hidden');

  // Add active class to selected nav button
  document.querySelector(`.nav-btn.${pageName}`).classList.add('active');

  currentPage = pageName;

  // Load data when switching to mural page
  if (pageName === 'mural' && window.loadCommitments) {
    window.loadCommitments();
  }
  if (pageName === 'workshop' && window.loadWorkshops) {
    window.loadWorkshops();
  }
}

// Step Navigation (Workshop)
function showStep(stepNumber) {
  // Hide all steps
  document.querySelectorAll('.step-content').forEach(step => {
    step.classList.add('hidden');
  });

  // Remove active class from all step buttons
  document.querySelectorAll('.step-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  // Show selected step
  document.getElementById(`step-${stepNumber}`).classList.remove('hidden');

  // Add active class to selected step button
  document.querySelector(`[data-step="${stepNumber}"]`).classList.add('active');

  currentStep = stepNumber;
}

// Rating Functions
document.addEventListener('DOMContentLoaded', function () {
  const ratingSlider = document.getElementById('ratingSlider');
  if (ratingSlider) {
    ratingSlider.addEventListener('input', function (e) {
      selectedRating = parseInt(e.target.value, 10);
      // Sincronizar com window
      window.selectedRating = selectedRating;
    });
  }
});

function selectNumber(num) {
  // Remove selection from all buttons
  document.querySelectorAll('.number-btn').forEach(btn => {
    btn.classList.remove('selected');
  });

  // Add selection to clicked button
  event.target.classList.add('selected');
  selectedRating = num;

  const slider = document.getElementById('ratingSlider');
  if (slider) {
    slider.value = num;
  }

  // Sincronizar com window
  window.selectedRating = selectedRating;
}

function updateRatingDisplay() {
  const average = votes > 0 ? (totalRating / votes).toFixed(1) : 0.0;
  const currentRatingEl = document.getElementById('currentRating');
  const voteCountEl = document.getElementById('voteCount');

  if (currentRatingEl) currentRatingEl.textContent = average;
  if (voteCountEl) voteCountEl.textContent = votes;
}

// Time Option Selection
function selectTimeOption(element, days) {
  // Remove selection from all options
  document.querySelectorAll('.time-option').forEach(opt => {
    opt.classList.remove('selected');
  });

  // Add selection to clicked option
  element.classList.add('selected');
  selectedTime = days;

  // Clear custom input
  const customTimeEl = document.getElementById('customTime');
  if (customTimeEl) {
    customTimeEl.value = '';
  }
}

// Workshop Functions
// Workshop Functions
function submitWorkshop() {
  // Adicionar esta lógica antes do switch
  const trainingEl = document.getElementById('trainingInput');
  const methodEl = document.getElementById('methodInput');
  const customTimeEl = document.getElementById('customTime');
  const teamEl = document.getElementById('teamInput');

  // Coletar dados de todos os campos visíveis, independentemente do passo
  if (trainingEl) workshopData.training = trainingEl.value;
  if (methodEl) workshopData.method = methodEl.value;
  if (customTimeEl) {
    // Tratar a seleção de tempo, dando prioridade ao input customizado
    workshopData.timeframe = customTimeEl.value || (selectedTime ? selectedTime + ' dias' : '');
  }
  if (teamEl) workshopData.team = teamEl.value;

  // Verificação de campos para cada passo
  switch (currentStep) {
    case 1:
      if (!workshopData.training.trim()) {
        window.showErrorMessage('Por favor, digite o nome do treinamento.');
        return;
      }
      showStep(2);
      break;

    case 2:
      if (!workshopData.method.trim()) {
        window.showErrorMessage('Por favor, descreva o método de medição.');
        return;
      }
      showStep(3);
      break;

    case 3:
      if (!workshopData.timeframe) {
        window.showErrorMessage('Por favor, selecione ou digite um prazo.');
        return;
      }
      showStep(4);
      break;

    case 4:
      if (!workshopData.team.trim()) {
        window.showErrorMessage('Por favor, descreva como vai envolver a equipe.');
        return;
      }

      // Se todos os campos estiverem preenchidos, submeter
      // Sincronizar dados com window e submeter
      window.workshopData = workshopData;
      window.submitWorkshopData();
      // Opcional: reiniciar o formulário após o envio
      resetWorkshop();
      break;
 }
}
/*function submitWorkshop() {
  // Collect data from current step
  switch (currentStep) {
    case 1:
      const trainingEl = document.getElementById('trainingInput');
      if (!trainingEl) return;

      workshopData.training = trainingEl.value;
      if (!workshopData.training.trim()) {
        if (window.showErrorMessage) {
          window.showErrorMessage('Por favor, digite o nome do treinamento.');
        }
        return;
      }
      showStep(2);
      break;

    case 2:
      const methodEl = document.getElementById('methodInput');
      if (!methodEl) return;

      workshopData.method = methodEl.value;
      if (!workshopData.method.trim()) {
        if (window.showErrorMessage) {
          window.showErrorMessage('Por favor, descreva o método de medição.');
        }
        return;
      }
      showStep(3);
      break;

    case 3:
      const customTimeEl = document.getElementById('customTime');
      if (!customTimeEl) return;

      const customTime = customTimeEl.value;
      workshopData.timeframe = customTime || (selectedTime ? selectedTime + ' dias' : '');

      if (!workshopData.timeframe || workshopData.timeframe === 'null dias') {
        if (window.showErrorMessage) {
          window.showErrorMessage('Por favor, selecione ou digite um prazo.');
        }
        return;
      }
      showStep(4);
      break;

    case 4:
      const teamEl = document.getElementById('teamInput');
      if (!teamEl) return;

      workshopData.team = teamEl.value;
      if (!workshopData.team.trim()) {
        if (window.showErrorMessage) {
          window.showErrorMessage('Por favor, descreva como vai envolver a equipe.');
        }
        return;
      }

      // Sincronizar dados e submeter
      window.workshopData = workshopData;
      if (window.submitWorkshopData) {
        window.submitWorkshopData();
      }
      break;

    default:
      break;
  }
}*/

function resetWorkshop() {
  workshopData = {
    training: '',
    method: '',
    timeframe: '',
    team: ''
  };

  // Reset form fields
  const fields = ['trainingInput', 'methodInput', 'customTime', 'teamInput'];
  fields.forEach(fieldId => {
    const field = document.getElementById(fieldId);
    if (field) field.value = '';
  });

  // Remove time selection
  document.querySelectorAll('.time-option').forEach(opt => {
    opt.classList.remove('selected');
  });
  selectedTime = null;

  // Sincronizar com window
  window.workshopData = workshopData;

  showStep(1);
}

// Display commitments
function displayCommitments(commitments) {
  const container = document.getElementById('commitments-list');
  if (!container) return;

  if (!commitments || commitments.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: #6b7280;">Nenhum compromisso encontrado.</p>';
    return;
  }

  container.innerHTML = commitments.map(commitment => `
    <div class="commitment-item">
      <div class="commitment-text">${commitment.text}</div>
      <div class="commitment-meta">
        <span>${new Date(commitment.createdAt).toLocaleDateString('pt-BR')}</span>
        <button class="like-button ${commitment.userLiked ? 'liked' : ''}" 
                onclick="likeCommitment('${commitment._id}')">
          ❤️ ${commitment.likes}
        </button>
      </div>
    </div>
  `).join('');
}


function autoResizeTextarea(element) {
  element.style.height = 'auto'; // Reseta a altura para que a rolagem seja calculada corretamente
  element.style.height = element.scrollHeight + 'px'; // Define a altura com base no conteúdo
}

// Display workshops
function displayWorkshops(workshops) {
  const container = document.getElementById('workshops-list');
  if (!container) return;
  console.log(workshops);
  if (!workshops || workshops.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: #6b7280;">Nenhuma oficina encontrada.</p>';
    return;
  }

  const workshopsHtml = workshops.map(workshop => `
    <div class="workshop-card">
      <div class="workshop-header">
        <h4 class="workshop-title">${workshop.training}</h4>
        <span class="workshop-date">
          ${new Date(workshop.createdAt).toLocaleDateString('pt-BR')}
        </span>
      </div>
      <div class="workshop-body">
        <div class="workshop-meta-item">
          <strong>Método:</strong>
          <textarea class="workshop-text-display" readonly>${workshop.method}</textarea>
        </div>
        <div class="workshop-meta-item">
          <strong>Prazo:</strong>
          <span>${workshop.timeframe}</span>
        </div>
        <div class="workshop-meta-item">
          <strong>Envolver Equipe:</strong>
          <textarea class="workshop-text-display" readonly>${workshop.team}</textarea>
        </div>
      </div>
    </div>
  `).join('');

  container.innerHTML = workshopsHtml;

  setTimeout(() => {
    const textareas = container.querySelectorAll('.workshop-text-display');
    textareas.forEach(textarea => {
      autoResizeTextarea(textarea);
    });
  }, 100);
}

// Update like button
function updateLikeButton(commitmentId, likes, userLiked) {
  const button = document.querySelector(`button[onclick="likeCommitment('${commitmentId}')"]`);
  if (button) {
    button.innerHTML = `❤️ ${likes}`;
    button.classList.toggle('liked', userLiked);
  }
}

// Keyboard Shortcuts
document.addEventListener('keydown', function (e) {
  if (currentPage === 'thermometer') {
    if (e.key >= '1' && e.key <= '9') {
      selectNumber(parseInt(e.key, 10));
    } else if (e.key === '0') {
      selectNumber(10);
    } else if (e.key === 'Enter' && window.submitRating) {
      window.submitRating();
    }
  }

  // Navigation shortcuts (CORRIGIDO: = → ===)
  if (e.key === 'ArrowLeft' && currentPage === 'workshop' && currentStep > 1) {
    showStep(currentStep - 1);
  } else if (e.key === 'ArrowRight' && currentPage === 'workshop' && currentStep < 4) {
    showStep(currentStep + 1);
  }
});

// Auto-save functionality
function autoSave() {
  if (currentPage === 'workshop') {
    const data = {
      training: document.getElementById('trainingInput')?.value || '',
      method: document.getElementById('methodInput')?.value || '',
      timeframe: document.getElementById('customTime')?.value || '',
      team: document.getElementById('teamInput')?.value || '',
      step: currentStep
    };
    localStorage.setItem('workshopData', JSON.stringify(data));
  }
}

// Load saved data
function loadSavedData() {
  const saved = localStorage.getItem('workshopData');
  if (saved) {
    try {
      const data = JSON.parse(saved);
      const fields = [
        { id: 'trainingInput', value: data.training },
        { id: 'methodInput', value: data.method },
        { id: 'customTime', value: data.timeframe },
        { id: 'teamInput', value: data.team }
      ];

      fields.forEach(field => {
        const element = document.getElementById(field.id);
        if (element && field.value) {
          element.value = field.value;
        }
      });
    } catch (error) {
      console.error('Erro ao carregar dados salvos:', error);
    }
  }
}

// Auto-save every 30 seconds
setInterval(autoSave, 30000);

// Load saved data on page load
window.addEventListener('load', loadSavedData);

// Make functions global for HTML onclick events
window.showPage = showPage;
window.showStep = showStep;
window.selectNumber = selectNumber;
window.selectTimeOption = selectTimeOption;
window.submitWorkshop = submitWorkshop;
window.displayWorkshops = displayWorkshops;
window.displayCommitments = displayCommitments;
window.updateLikeButton = updateLikeButton;
window.resetWorkshop = resetWorkshop;

// Export variables for communication with api.js
window.selectedRating = selectedRating;
window.workshopData = workshopData;
