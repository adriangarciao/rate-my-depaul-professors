// Content script for Rate My DePaul Professors
// Injects RateMyProfessors ratings into DePaul's class search pages

// Track processed elements to avoid duplicates
const processedElements = new WeakSet();

// Debounce function to limit API calls
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Format the rating display
function formatRating(rating) {
  if (rating === null || rating === undefined || rating === -1) {
    return 'N/A';
  }
  return rating.toFixed(1);
}

// Get color based on rating
function getRatingColor(rating) {
  if (rating === null || rating === undefined || rating === -1) {
    return '#888888';
  }
  if (rating >= 4.0) return '#4CD49A'; // Green
  if (rating >= 3.0) return '#FFD700'; // Yellow/Gold
  if (rating >= 2.0) return '#FFA500'; // Orange
  return '#F47878'; // Red
}

// Get difficulty color (inverted - lower is better)
function getDifficultyColor(difficulty) {
  if (difficulty === null || difficulty === undefined || difficulty === -1) {
    return '#888888';
  }
  if (difficulty <= 2.0) return '#4CD49A'; // Green (easy)
  if (difficulty <= 3.0) return '#FFD700'; // Yellow
  if (difficulty <= 4.0) return '#FFA500'; // Orange
  return '#F47878'; // Red (hard)
}

// Prevent clicks on RMP links from bubbling up to PeopleSoft row handlers
function stopRowNavigation(el) {
  el.addEventListener('click', e => e.stopPropagation());
}

// Create rating badge HTML
function createRatingBadge(professorData) {
  const container = document.createElement('div');
  container.className = 'rmp-rating-container';
  
  if (!professorData) {
    container.innerHTML = `
      <span class="rmp-badge rmp-not-found" title="Professor not found on RateMyProfessors">
        <span class="rmp-text">Not on RMP</span>
      </span>
    `;
    return container;
  }
  
  if (professorData.numRatings === 0) {
    const noRatingsLink = document.createElement('a');
    noRatingsLink.setAttribute('href', professorData.link);
    noRatingsLink.setAttribute('target', '_blank');
    noRatingsLink.className = 'rmp-badge rmp-no-ratings';
    noRatingsLink.title = 'No ratings yet on RateMyProfessors';
    noRatingsLink.innerHTML = '<span class="rmp-text">No ratings</span>';
    stopRowNavigation(noRatingsLink);
    container.appendChild(noRatingsLink);
    return container;
  }

  const ratingColor = getRatingColor(professorData.avgRating);
  const difficultyColor = getDifficultyColor(professorData.avgDifficulty);
  const wouldTakeAgain = professorData.wouldTakeAgainPercent >= 0
    ? `${Math.round(professorData.wouldTakeAgainPercent)}%`
    : 'N/A';

  const link = document.createElement('a');
  link.setAttribute('href', professorData.link);
  link.setAttribute('target', '_blank');
  link.className = 'rmp-badge';
  link.title = 'Click to view on RateMyProfessors';
  link.innerHTML = `
    <span class="rmp-rating" style="background-color: ${ratingColor}">
      ${formatRating(professorData.avgRating)}
    </span>
    <span class="rmp-details">
      <span class="rmp-quality">Quality: ${formatRating(professorData.avgRating)}/5</span>
      <span class="rmp-difficulty" style="color: ${difficultyColor}">Difficulty: ${formatRating(professorData.avgDifficulty)}/5</span>
      <span class="rmp-would-take">Would take again: ${wouldTakeAgain}</span>
      <span class="rmp-count">${professorData.numRatings} rating${professorData.numRatings !== 1 ? 's' : ''}</span>
    </span>
  `;
  stopRowNavigation(link);
  container.appendChild(link);

  return container;
}

// Create a compact rating badge for inline display
function createCompactBadge(professorData) {
  const badge = document.createElement('span');
  badge.className = 'rmp-compact-badge';
  
  if (!professorData) {
    const notFound = document.createElement('span');
    notFound.className = 'rmp-mini rmp-gray';
    notFound.title = 'Not found on RateMyProfessors';
    notFound.textContent = 'Not on RMP';
    badge.appendChild(notFound);
    return badge;
  }
  
  if (professorData.numRatings === 0) {
    const noRatingsLink = document.createElement('a');
    noRatingsLink.setAttribute('href', professorData.link);
    noRatingsLink.setAttribute('target', '_blank');
    noRatingsLink.className = 'rmp-mini rmp-gray';
    noRatingsLink.title = 'No ratings yet';
    noRatingsLink.textContent = 'NR';
    stopRowNavigation(noRatingsLink);
    badge.appendChild(noRatingsLink);
    return badge;
  }

  const ratingColor = getRatingColor(professorData.avgRating);
  const tooltipText = `Quality: ${formatRating(professorData.avgRating)}/5 | Difficulty: ${formatRating(professorData.avgDifficulty)}/5 | ${professorData.numRatings} ratings`;

  const link = document.createElement('a');
  link.setAttribute('href', professorData.link);
  link.setAttribute('target', '_blank');
  link.className = 'rmp-mini';
  link.style.backgroundColor = ratingColor;
  link.title = tooltipText;
  link.textContent = formatRating(professorData.avgRating);
  stopRowNavigation(link);
  badge.appendChild(link);

  if (professorData.topTags && professorData.topTags.length > 0) {
    for (const tagName of professorData.topTags) {
      const tag = document.createElement('span');
      tag.className = 'rmp-tag';
      tag.textContent = tagName;
      badge.appendChild(tag);
    }
  }

  return badge;
}

// Extract professor name from various element formats
function extractProfessorName(element) {
  let text = element.textContent || element.innerText;
  
  // Normalize whitespace (PeopleSoft spans can contain newlines/extra spaces)
  text = text.replace(/\s+/g, ' ').trim();

  // Skip if empty or just whitespace
  if (!text || text.length < 2) return null;
  
  // Skip common non-name patterns
  const skipPatterns = [
    /^staff$/i,
    /^tba$/i,
    /^to be announced$/i,
    /^instructor$/i,
    /^professor$/i,
    /^\d+$/,
    /^section/i,
    /^class/i,
    /^course/i
  ];
  
  for (const pattern of skipPatterns) {
    if (pattern.test(text)) return null;
  }
  
  // Try to extract name formats like "Last, First" or "First Last"
  // Remove any titles
  text = text.replace(/^(Dr\.|Prof\.|Professor|Mr\.|Mrs\.|Ms\.)\s*/i, '');
  
  // Handle "Last, First" format
  if (text.includes(',')) {
    const parts = text.split(',').map(p => p.trim());
    if (parts.length >= 2 && parts[0].length > 0 && parts[1].length > 0) {
      // Return as "First Last"
      return `${parts[1]} ${parts[0]}`;
    }
  }
  
  // Return as-is if it looks like a name (at least 2 characters, contains letters)
  if (/[a-zA-Z]{2,}/.test(text)) {
    return text;
  }
  
  return null;
}

// Process a single instructor element
async function processInstructorElement(element) {
  if (processedElements.has(element)) return;
  processedElements.add(element);
  
  const professorName = extractProfessorName(element);
  if (!professorName) return;
  
  // Add loading indicator
  const loadingSpan = document.createElement('span');
  loadingSpan.className = 'rmp-loading';
  loadingSpan.textContent = '...';
  element.appendChild(loadingSpan);
  
  try {
    // Request data from background script
    const response = await chrome.runtime.sendMessage({
      action: 'searchProfessor',
      professorName: professorName
    });
    
    // Remove loading indicator
    loadingSpan.remove();
    
    if (response.success) {
      // Create and append rating badge
      const badge = createCompactBadge(response.data);
      element.appendChild(badge);
    }
  } catch (error) {
    console.error('Error fetching professor data:', error);
    loadingSpan.remove();
  }
}

// Find and process instructor elements on the page
function findAndProcessInstructors() {
  // Common selectors for instructor names in university class search pages
  // These may need adjustment based on DePaul's specific HTML structure
  const selectors = [
    // Generic table cells that might contain instructor names
    'td.instructor',
    'td[data-label="Instructor"]',
    'td[data-label="instructor"]',
    '.instructor-name',
    '.professor-name',
    '.faculty-name',
    // PeopleSoft specific selectors (commonly used by universities)
    'span.PSHYPERLINK',
    'a[id*="INSTRUCTOR"]',
    'span[id*="INSTRUCTOR"]',
    'span[id*="DERIVED_CLSRCH_DESCR"]',
    // General patterns
    '[class*="instructor"]',
    '[class*="Instructor"]',
    '[class*="professor"]',
    '[class*="Professor"]',
    '[class*="faculty"]',
    '[class*="Faculty"]',
    // DePaul Campus Connect (PeopleSoft) - confirmed via DOM inspection
    'span[id*="SSR_CLSRCH_F_WK_SSR_INSTR_LONG"]',
  ];
  
  const processedNames = new Set();
  
  for (const selector of selectors) {
    try {
      const elements = document.querySelectorAll(selector);
      elements.forEach(element => {
        // Skip if already processed or is a child of processed element
        if (processedElements.has(element)) return;
        if (element.querySelector('.rmp-compact-badge, .rmp-loading')) return;
        
        const name = extractProfessorName(element);
        if (name && !processedNames.has(name.toLowerCase())) {
          processedNames.add(name.toLowerCase());
          processInstructorElement(element);
        }
      });
    } catch (e) {
      // Ignore invalid selector errors
    }
  }
}

// Observe DOM changes and process new instructor elements
function setupObserver() {
  const observer = new MutationObserver(
    debounce(() => {
      findAndProcessInstructors();
    }, 500)
  );
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  
  return observer;
}

// Initialize the extension
function initialize() {
  console.log('Rate My DePaul Professors: Initializing...');
  
  // Initial scan
  findAndProcessInstructors();
  
  // Set up observer for dynamic content
  setupObserver();
  
  // Re-scan periodically in case of delayed content loading
  setTimeout(findAndProcessInstructors, 2000);
  setTimeout(findAndProcessInstructors, 5000);
  
  console.log('Rate My DePaul Professors: Ready!');
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  initialize();
}
