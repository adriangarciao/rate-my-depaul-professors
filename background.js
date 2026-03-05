// Background service worker for Rate My DePaul Professors
// Handles communication with RateMyProfessors GraphQL API

const RMP_GRAPHQL_URL = 'https://www.ratemyprofessors.com/graphql';
const DEPAUL_SCHOOL_ID = 'U2Nob29sLTEzODk='; // Base64 encoded "School-1389"

// Authorization header required by RMP
const AUTH_TOKEN = 'dGVzdDp0ZXN0';

// Cache for professor data to reduce API calls
const professorCache = new Map();

// GraphQL query to search for a professor at DePaul
const SEARCH_PROFESSOR_QUERY = `
query SearchTeacherQuery($query: TeacherSearchQuery!) {
  newSearch {
    teachers(query: $query) {
      edges {
        node {
          id
          legacyId
          firstName
          lastName
          department
          school {
            id
            name
          }
          avgRating
          avgDifficulty
          numRatings
          wouldTakeAgainPercent
          teacherRatingTags {
            tagName
            tagCount
          }
        }
      }
    }
  }
}`;

// GraphQL query to get detailed professor info
const GET_PROFESSOR_QUERY = `
query GetProfessorQuery($id: ID!) {
  node(id: $id) {
    ... on Teacher {
      id
      legacyId
      firstName
      lastName
      department
      school {
        id
        name
      }
      avgRating
      avgDifficulty
      numRatings
      wouldTakeAgainPercent
      teacherRatingTags {
        tagName
        tagCount
      }
    }
  }
}`;

// Search for a professor by name
async function searchProfessor(professorName) {
  // Check cache first
  const cacheKey = professorName.toLowerCase().trim();
  if (professorCache.has(cacheKey)) {
    return professorCache.get(cacheKey);
  }

  try {
    const response = await fetch(RMP_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${AUTH_TOKEN}`,
      },
      body: JSON.stringify({
        query: SEARCH_PROFESSOR_QUERY,
        variables: {
          query: {
            text: professorName,
            schoolID: DEPAUL_SCHOOL_ID
          }
        }
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.errors) {
      console.error('GraphQL errors:', data.errors);
      return null;
    }

    const teachers = data?.data?.newSearch?.teachers?.edges || [];
    
    if (teachers.length === 0) {
      // Cache the "not found" result too
      professorCache.set(cacheKey, null);
      return null;
    }

    // Find the best match — require all name parts to appear in the full name
    const nameParts = professorName.toLowerCase().split(/\s+/).filter(Boolean);
    let bestMatch = null;

    for (const edge of teachers) {
      const teacher = edge.node;
      const fullName = `${teacher.firstName} ${teacher.lastName}`.toLowerCase();
      if (nameParts.every(part => fullName.includes(part))) {
        bestMatch = teacher;
        break;
      }
    }

    // Fallback: accept first result only if the last name matches
    if (!bestMatch) {
      const lastName = nameParts[nameParts.length - 1];
      const candidate = teachers[0].node;
      if (candidate.lastName.toLowerCase().includes(lastName)) {
        bestMatch = candidate;
      }
    }

    // No confident match found
    if (!bestMatch) {
      professorCache.set(cacheKey, null);
      return null;
    }

    // Top 3 tags sorted by frequency
    const topTags = (bestMatch.teacherRatingTags || [])
      .slice()
      .sort((a, b) => b.tagCount - a.tagCount)
      .slice(0, 3)
      .map(t => t.tagName);

    // Format the result
    const result = {
      id: bestMatch.id,
      legacyId: bestMatch.legacyId,
      firstName: bestMatch.firstName,
      lastName: bestMatch.lastName,
      department: bestMatch.department,
      avgRating: bestMatch.avgRating,
      avgDifficulty: bestMatch.avgDifficulty,
      numRatings: bestMatch.numRatings,
      wouldTakeAgainPercent: bestMatch.wouldTakeAgainPercent,
      topTags,
      link: `https://www.ratemyprofessors.com/professor/${bestMatch.legacyId}`
    };

    // Cache the result
    professorCache.set(cacheKey, result);
    
    return result;
  } catch (error) {
    console.error('Error searching for professor:', error);
    return null;
  }
}

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'searchProfessor') {
    searchProfessor(request.professorName)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    
    // Return true to indicate async response
    return true;
  }
  
  if (request.action === 'clearCache') {
    professorCache.clear();
    sendResponse({ success: true });
    return false;
  }
});

console.log('Rate My DePaul Professors background script loaded');
