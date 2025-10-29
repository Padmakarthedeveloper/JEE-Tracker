// Application data structure
const APP_DATA = {
  "subjects": {
    "Physics": {
      "checkboxTypes": ["Cengage", "Theory"],
      "subcategories": {
        "Ray Optics": {
          "color": "#FF6B6B",
          "topics": ["Geometrical Optics-1", "Geometrical Optics-2", "Wave Optics", "Diffraction"]
        },
        "Modern Physics": {
          "color": "#4ECDC4", 
          "topics": [ "Dual Nature", "Atomic Physics", "Nuclear Physics", "Semiconductors"]
        },
        "Electrostatics": {
          "color": "#45B7D1",
          "topics": ["Coulomb's Law", "Gauss's Law", "Electric Potential", "Capacitance"]
        },
        "Current Electricity": {
          "color": "#96CEB4",
          "topics": ["Current Electricity", "Heating effects of current", "Appliances"]
        },
        "Mechanics 1": {
          "color": "#FECA57",
          "topics": ["Mathematics in Physics", "Units and Dimensions", "Motion in 1 D", "Motion in 2 D", "Laws of Motion", "Friction", "Work Power Energy", "Circular Motion"]
        },
        "Mechanics 2": {
          "color": "#FF9FF3",
          "topics": ["System of Particles", "Impulse and Collision", "Rotational-1", "Rotational-2", "Gravitation", "Fluid Mechanics", "Elasticity", "Surface Tension"]
        },
        "Waves": {
          "color": "#54A0FF",
          "topics": ["Linear and Angular waves", "Travelling waves", "Superposition of waves", "Sound"]
        },
        "Thermodynamics": {
          "color": "#5F27CD",
          "topics": ["Thermometry", "Transmission of Heat", "KTG", "Thermodynamics"]
        },
        "Magnetism & EMI": {
          "color": "#00D2D3",
          "topics": ["Magnetic Field", "Magnetic Sources", "Permanent Magnets", "Electromagnetic Induction", "Electromagnetic Inductance", "Alternating Current", "Electromagnetic Waves", "Communication systems"]
        }
      }
    },
    "Chemistry": {
      "checkboxTypes": ["Modern ABC", "Theory"],
      "subcategories": {
        "Physical": {
          "color": "#FF6B6B",
          "topics": ["States of matter", "Thermodynamics", "Chemical Equilibrium", "Ionic Equilibrium", "Redox Reactions", "Electrochemistry", "Solutions", "Chemical Kinetics"]
        },
        "Organic": {
          "color": "#4ECDC4",
          "checkboxTypes": ["Lecture", "PYQs"],
          "topics": ["General Organic Chemistry", "Hydrocarbons", "Haloalkanes and Haloarenes", "Alcohols Phenols Ethers", "Aldehydes Ketones", "Carboxylic Acids", "Amines", "Biomolecules", "Polymers"]
        },
        "Inorganic": {
          "color": "#45B7D1",
          "topics": ["Chemical Bonding", "Periodicity", "P Block 13&14", "P block 15,16,17,18", "D and F block elements", "Coordination compounds", "Atomic Structure", "Mole Concept"]
        }
      }
    },
    "Mathematics": {
      "checkboxTypes": ["Theory", "Cengage"],
      "subcategories": {
        "Calculus": {
          "color": "#FF6B6B",
          "topics": ["Functions", "Limits", "Continuity and Differentiability", "Differentiation", "Application of Derivative", "Monotonicity", "Indefinite Integration", "Definite Integration", "Areas", "Differential equations"]
        },
        "Algebra": {
          "color": "#4ECDC4",
          "checkboxTypes": ["Theory", "PYQs"],
          "topics": ["Theory of Equations", "Set theory", "Complex numbers", "Sequence and series", "Permutation and Combination", "Probability", "Binomial theorem", "Matrices", "Determinants"]
        },
        "2D Geometry": {
          "color": "#45B7D1", 
          "topics": ["Straight lines", "Circles", "Parabola", "Ellipse", "Hyperbola"]
        },
        "3D Geometry": {
          "color": "#96CEB4",
          "topics": ["Vector algebra", "Vector 3d"]
        },
        "Misc": {
          "color": "#FECA57",
          "checkboxTypes": ["Theory", "PYQs"],
          "topics": ["Trigonometric ratios", "Trigonometric equations", "Inverse Trigonometric Functions", "Statistics"]
        }
      }
    }
  }
};

// Application state
let appState = {
  topics: {},
  collapsedSubjects: {},
  collapsedSubcategories: {}
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
  loadFromLocalStorage();
  renderApplication();
  setupEventListeners();
  updateCounters();
});

// Local Storage Functions
function saveToLocalStorage() {
  localStorage.setItem('studyTrackerState', JSON.stringify(appState));
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem('studyTrackerState');
  if (saved) {
    appState = { ...appState, ...JSON.parse(saved) };
  }
  initializeTopics();
}

function initializeTopics() {
  Object.keys(APP_DATA.subjects).forEach(subject => {
    Object.keys(APP_DATA.subjects[subject].subcategories).forEach(subcategory => {
      APP_DATA.subjects[subject].subcategories[subcategory].topics.forEach(topic => {
        const topicId = `${subject}-${subcategory}-${topic}`;
        if (!appState.topics[topicId]) {
          let checkboxTypes = APP_DATA.subjects[subject].subcategories[subcategory].checkboxTypes;
          if (!checkboxTypes || checkboxTypes.length === 0) {
            checkboxTypes = APP_DATA.subjects[subject].checkboxTypes;
          }

          appState.topics[topicId] = {
            subject,
            subcategory,
            topic,
            checkboxes: checkboxTypes.reduce((acc, type) => ({ ...acc, [type]: false }), {}),
            lastStudied: null,
            questions: 0,
            notes: ''
          };
        }
      });
    });
  });
}

// Render Functions
function renderApplication() {
  const container = document.getElementById('subjectsContainer');
  container.innerHTML = '';
  
  Object.keys(APP_DATA.subjects).forEach(subject => {
    container.appendChild(createSubjectElement(subject));
  });
  
  // Re-attach event listeners after rendering
  attachEventListeners();
}

function createSubjectElement(subject) {
  const subjectData = APP_DATA.subjects[subject];
  const isCollapsed = appState.collapsedSubjects[subject];
  
  const subjectDiv = document.createElement('div');
  subjectDiv.className = 'subject';
  
  const progress = calculateSubjectProgress(subject);
  
  subjectDiv.innerHTML = `
    <div class="subject-header" data-subject="${subject}">
      <button class="collapse-btn ${isCollapsed ? 'collapsed' : ''}">▼</button>
      <h2 class="subject-title">${subject}</h2>
      <div class="subject-progress-container">
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${progress}%"></div>
        </div>
        <div class="progress-text">${progress.toFixed(1)}% Complete</div>
      </div>
    </div>
    <div class="subcategories ${isCollapsed ? 'hidden' : ''}">
      ${Object.keys(subjectData.subcategories).map(subcategory => 
        createSubcategoryElement(subject, subcategory)
      ).join('')}
    </div>
  `;
  
  return subjectDiv;
}

function createSubcategoryElement(subject, subcategory) {
  const subcategoryData = APP_DATA.subjects[subject].subcategories[subcategory];
  const subcategoryId = `${subject}-${subcategory}`;
  const isCollapsed = appState.collapsedSubcategories[subcategoryId];
  
  const progress = calculateSubcategoryProgress(subject, subcategory);
  const sortedTopics = getSortedTopics(subject, subcategory);
  
  return `
    <div class="subcategory">
      <div class="subcategory-header" style="border-left:5px solid ${subcategoryData.color}" data-subcategory="${subcategoryId}">
        <button class="collapse-btn ${isCollapsed ? 'collapsed' : ''}">▼</button>
        <h3 class="subcategory-title">${subcategory}</h3>
        <div class="subcategory-progress-container">
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${progress}%"></div>
          </div>
          <div class="progress-text">${progress.toFixed(1)}%</div>
        </div>
      </div>
      <div class="topics ${isCollapsed ? 'hidden' : ''}" style="border-left:5px solid ${subcategoryData.color}" data-subcategory="${subcategoryId}">
        ${sortedTopics.map(topic => createTopicElement(subject, subcategory, topic)).join('')}
      </div>
    </div>
  `;
}

function createTopicElement(subject, subcategory, topic) {
  const topicId = `${subject}-${subcategory}-${topic}`;
  const topicData = appState.topics[topicId];
  const checkboxTypes = APP_DATA.subjects[subject].subcategories[subcategory].checkboxTypes || 
                       APP_DATA.subjects[subject].checkboxTypes;
  
  const progress = calculateTopicProgress(topicId);
  const dateValue = topicData.lastStudied || '';
  
  return `
    <div class="topic" data-topic-id="${topicId}">
      <div class="topic-main">
        <div class="topic-title">${topic}</div>
        <div class="topic-checkboxes">
          ${checkboxTypes.map(type => `
            <div class="checkbox-group">
              <input type="checkbox" id="${topicId}-${type}" 
                     ${topicData.checkboxes[type] ? 'checked' : ''} 
                     data-topic-id="${topicId}" data-type="${type}">
              <label class="checkbox-label" for="${topicId}-${type}">${type}</label>
            </div>
          `).join('')}
        </div>
        <input type="date" class="topic-date" value="${dateValue}" 
               data-topic-id="${topicId}">
        <div class="topic-progress-mini">
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${progress}%"></div>
          </div>
        </div>
      </div>
      <div class="topic-secondary">
        <input type="number" class="questions-input" placeholder="Questions" 
               value="${topicData.questions || ''}" 
               data-topic-id="${topicId}" min="0">
        <button class="toggle-notes-btn" data-topic-id="${topicId}">Notes</button>
      </div>
      <div class="notes-area" id="notes-${topicId}">
        <textarea class="notes-textarea" placeholder="Add notes about weak areas..."
                  data-topic-id="${topicId}">${topicData.notes || ''}</textarea>
      </div>
    </div>
  `;
}

// Event Handlers
function setupEventListeners() {
  // Search functionality
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', handleSearch);
  }
  
  // Export/Import functionality
  const exportBtn = document.getElementById('exportBtn');
  const importBtn = document.getElementById('importBtn');
  const importFile = document.getElementById('importFile');
  
  if (exportBtn) exportBtn.addEventListener('click', exportData);
  if (importBtn) {
    importBtn.addEventListener('click', () => {
      if (importFile) importFile.click();
    });
  }
  if (importFile) importFile.addEventListener('change', importData);
}

function attachEventListeners() {
  // Subject collapse/expand
  document.querySelectorAll('.subject-header').forEach(header => {
    header.addEventListener('click', (e) => {
      const subject = header.dataset.subject;
      if (subject) toggleSubject(subject);
    });
  });
  
  // Subcategory collapse/expand
  document.querySelectorAll('.subcategory-header').forEach(header => {
    header.addEventListener('click', (e) => {
      const subcategoryId = header.dataset.subcategory;
      if (subcategoryId) toggleSubcategory(subcategoryId);
    });
  });
  
  // Checkboxes
  document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', (e) => {
      const topicId = e.target.dataset.topicId;
      const type = e.target.dataset.type;
      if (topicId && type) updateCheckbox(topicId, type);
    });
  });
  
  // Date inputs
  document.querySelectorAll('.topic-date').forEach(dateInput => {
    dateInput.addEventListener('change', (e) => {
      const topicId = e.target.dataset.topicId;
      if (topicId) updateDate(topicId, e.target.value);
    });
  });
  
  // Question inputs
  document.querySelectorAll('.questions-input').forEach(questionInput => {
    questionInput.addEventListener('input', (e) => {
      const topicId = e.target.dataset.topicId;
      if (topicId) updateQuestions(topicId, e.target.value);
    });
  });
  
  // Notes buttons
  document.querySelectorAll('.toggle-notes-btn').forEach(notesBtn => {
    notesBtn.addEventListener('click', (e) => {
      const topicId = e.target.dataset.topicId;
      if (topicId) toggleNotes(topicId);
    });
  });
  
  // Notes textareas
  document.querySelectorAll('.notes-textarea').forEach(textarea => {
    textarea.addEventListener('input', (e) => {
      const topicId = e.target.dataset.topicId;
      if (topicId) updateNotes(topicId, e.target.value);
    });
  });
}

function handleSearch(e) {
  const query = e.target.value.toLowerCase().trim();
  const topics = document.querySelectorAll('.topic');
  
  if (query === '') {
    // Show all topics
    topics.forEach(topicEl => {
      topicEl.style.display = 'block';
    });
    return;
  }
  
  topics.forEach(topicEl => {
    const topicTitle = topicEl.querySelector('.topic-title');
    if (topicTitle) {
      const titleText = topicTitle.textContent.toLowerCase();
      const shouldShow = titleText.includes(query);
      
      topicEl.style.display = shouldShow ? 'block' : 'none';
      
      // Show parent subcategory and subject if any topic matches
      if (shouldShow) {
        const subcategory = topicEl.closest('.subcategory');
        const subject = subcategory.closest('.subject');
        
        if (subcategory) {
          const subcategoryTopics = subcategory.querySelector('.topics');
          const subcategoryBtn = subcategory.querySelector('.collapse-btn');
          if (subcategoryTopics) subcategoryTopics.classList.remove('hidden');
          if (subcategoryBtn) subcategoryBtn.classList.remove('collapsed');
        }
        
        if (subject) {
          const subjectSubcategories = subject.querySelector('.subcategories');
          const subjectBtn = subject.querySelector('.collapse-btn');
          if (subjectSubcategories) subjectSubcategories.classList.remove('hidden');
          if (subjectBtn) subjectBtn.classList.remove('collapsed');
        }
      }
    }
  });
}

function toggleSubject(subject) {
  appState.collapsedSubjects[subject] = !appState.collapsedSubjects[subject];
  saveToLocalStorage();
  renderApplication();
}

function toggleSubcategory(subcategoryId) {
  appState.collapsedSubcategories[subcategoryId] = !appState.collapsedSubcategories[subcategoryId];
  saveToLocalStorage();
  renderApplication();
}

function toggleNotes(topicId) {
  const notesArea = document.getElementById(`notes-${topicId}`);
  if (notesArea) {
    notesArea.classList.toggle('active');
  }
}

function updateCheckbox(topicId, type) {
  if (appState.topics[topicId]) {
    appState.topics[topicId].checkboxes[type] = !appState.topics[topicId].checkboxes[type];
    saveToLocalStorage();
    updateProgress();
  }
}

function updateDate(topicId, date) {
  if (appState.topics[topicId]) {
    appState.topics[topicId].lastStudied = date;
    saveToLocalStorage();
    renderApplication(); // Re-render to sort topics
  }
}

function updateQuestions(topicId, questions) {
  if (appState.topics[topicId]) {
    appState.topics[topicId].questions = parseInt(questions) || 0;
    saveToLocalStorage();
    updateCounters();
  }
}

function updateNotes(topicId, notes) {
  if (appState.topics[topicId]) {
    appState.topics[topicId].notes = notes;
    saveToLocalStorage();
  }
}

// Progress Calculation Functions
function calculateTopicProgress(topicId) {
  const topic = appState.topics[topicId];
  if (!topic) return 0;
  
  const checkboxes = Object.values(topic.checkboxes);
  const completed = checkboxes.filter(Boolean).length;
  return checkboxes.length > 0 ? (completed / checkboxes.length) * 100 : 0;
}

function calculateSubcategoryProgress(subject, subcategory) {
  const topics = Object.keys(appState.topics).filter(topicId => 
    appState.topics[topicId].subject === subject && 
    appState.topics[topicId].subcategory === subcategory
  );
  
  if (topics.length === 0) return 0;
  
  const totalProgress = topics.reduce((sum, topicId) => 
    sum + calculateTopicProgress(topicId), 0
  );
  
  return totalProgress / topics.length;
}

function calculateSubjectProgress(subject) {
  const subcategories = Object.keys(APP_DATA.subjects[subject].subcategories);
  
  if (subcategories.length === 0) return 0;
  
  const totalProgress = subcategories.reduce((sum, subcategory) => 
    sum + calculateSubcategoryProgress(subject, subcategory), 0
  );
  
  return totalProgress / subcategories.length;
}

function updateProgress() {
  // Update all progress bars without full re-render
  Object.keys(APP_DATA.subjects).forEach(subject => {
    Object.keys(APP_DATA.subjects[subject].subcategories).forEach(subcategory => {
      APP_DATA.subjects[subject].subcategories[subcategory].topics.forEach(topic => {
        const topicId = `${subject}-${subcategory}-${topic}`;
        const topicEl = document.querySelector(`[data-topic-id="${topicId}"]`);
        
        if (topicEl) {
          const progress = calculateTopicProgress(topicId);
          const progressFill = topicEl.querySelector('.progress-fill');
          if (progressFill) {
            progressFill.style.width = `${progress}%`;
          }
        }
      });
      
      // Update subcategory progress
      const subcategoryEl = document.querySelector(`[data-subcategory="${subject}-${subcategory}"]`);
      if (subcategoryEl) {
        const progress = calculateSubcategoryProgress(subject, subcategory);
        const progressFill = subcategoryEl.querySelector('.progress-fill');
        const progressText = subcategoryEl.querySelector('.progress-text');
        if (progressFill) progressFill.style.width = `${progress}%`;
        if (progressText) progressText.textContent = `${progress.toFixed(1)}%`;
      }
    });
    
    // Update subject progress
    const subjectEl = document.querySelector(`[data-subject="${subject}"]`);
    if (subjectEl) {
      const progress = calculateSubjectProgress(subject);
      const progressFill = subjectEl.querySelector('.progress-fill');
      const progressText = subjectEl.querySelector('.progress-text');
      if (progressFill) progressFill.style.width = `${progress}%`;
      if (progressText) progressText.textContent = `${progress.toFixed(1)}% Complete`;
    }
  });
}

// Counter Functions
function updateCounters() {
  const counters = {
    total: 0,
    Physics: 0,
    Chemistry: 0,
    Mathematics: 0
  };
  
  Object.values(appState.topics).forEach(topic => {
    const questions = topic.questions || 0;
    counters.total += questions;
    counters[topic.subject] += questions;
  });
  
  const totalEl = document.getElementById('totalQuestions');
  const physicsEl = document.getElementById('physicsQuestions');
  const chemistryEl = document.getElementById('chemistryQuestions');
  const mathEl = document.getElementById('mathematicsQuestions');
  
  if (totalEl) totalEl.textContent = counters.total;
  if (physicsEl) physicsEl.textContent = counters.Physics;
  if (chemistryEl) chemistryEl.textContent = counters.Chemistry;
  if (mathEl) mathEl.textContent = counters.Mathematics;
}

// Sorting Function
function getSortedTopics(subject, subcategory) {
  const topics = APP_DATA.subjects[subject].subcategories[subcategory].topics;
  
  return topics.sort((a, b) => {
    const topicIdA = `${subject}-${subcategory}-${a}`;
    const topicIdB = `${subject}-${subcategory}-${b}`;
    
    const dateA = appState.topics[topicIdA]?.lastStudied;
    const dateB = appState.topics[topicIdB]?.lastStudied;
    
    // If both have dates, sort by date (earliest first)
    if (dateA && dateB) {
      return new Date(dateA) - new Date(dateB);
    }
    
    // Topics without dates go to the end
    if (dateA && !dateB) return -1;
    if (!dateA && dateB) return 1;
    
    // If neither has a date, maintain original order
    return 0;
  });
}

// Export/Import Functions
function exportData() {
  const dataStr = JSON.stringify(appState, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  
  const link = document.createElement('a');
  link.href = URL.createObjectURL(dataBlob);
  link.download = `study-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(event) {
    try {
      const importedState = JSON.parse(event.target.result);
      appState = { ...appState, ...importedState };
      saveToLocalStorage();
      renderApplication();
      updateCounters();
      alert('Data imported successfully!');
    } catch (error) {
      alert('Error importing data. Please check the file format.');
    }
  };
  reader.readAsText(file);
  
  // Reset the file input
  e.target.value = '';
}