const API_BASE = import.meta.env.VITE_API_BASE_URL;

export async function fetchOverviewData() {
  try {
    const response = await fetch(`${API_BASE}/overview`);
    if (!response.ok) throw new Error('Failed to fetch overview data');
    return await response.json();
  } catch (error) {
    console.error('API Error (Overview):', error);
    return null;
  }
}

export async function fetchRandomQuote() {
  try {
    const response = await fetch(`${API_BASE}/random-quote`);
    if (!response.ok) throw new Error('Failed to fetch random quote data');
    return await response.json();
  } catch (error) {
    console.error('API Error (Random Quote):', error);
    return null;
  }
}

export async function analyzeEpisode(season, episodeNumber, character, mood) {
  try {
    const response = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ season, episode_number: episodeNumber, character, mood })
    });
    const body = await response.json();
    // The API explains a missing episode or a failed analysis in `detail`
    if (!response.ok) return { error: typeof body.detail === 'string' ? body.detail : 'The analysis failed.' };
    return body;
  } catch (error) {
    console.error('API Error (Analyze):', error);
    return { error: 'Could not reach the analysis server.' };
  }
}

export async function fetchEpisode(season, episode) {
  try {
    const response = await fetch(`${API_BASE}/episodes/${season}/${episode}`);
    if (!response.ok) throw new Error('Failed to fetch episode');
    return await response.json();
  } catch (error) {
    console.error('API Error (Episode):', error);
    return null;
  }
}

export async function fetchSeason(season) {
  try {
    const response = await fetch(`${API_BASE}/seasons/${season}`);
    if (!response.ok) throw new Error('Failed to fetch season');
    return await response.json();
  } catch (error) {
    console.error('API Error (Season):', error);
    return null;
  }
}

export async function fetchCharacters() {
  try {
    const response = await fetch(`${API_BASE}/characters`);
    if (!response.ok) throw new Error('Failed to fetch characters');
    return (await response.json()).characters;
  } catch (error) {
    console.error('API Error (Characters):', error);
    return [];
  }
}

// speaker limits the search to one character's lines; leave it empty for everyone
export async function searchQuotes(query, speaker = '', limit = 5) {
  try {
    const params = new URLSearchParams({ q: query, limit });
    if (speaker) params.set('speaker', speaker);
    const response = await fetch(`${API_BASE}/search?${params}`);
    if (!response.ok) throw new Error('Search failed');
    return await response.json();
  } catch (error) {
    console.error('API Error (Search):', error);
    return { results: [], total: 0, error: 'Could not reach the search server.' };
  }
}

// The API explains what went wrong in `detail`
async function request(path, options) {
  try {
    const response = await fetch(`${API_BASE}${path}`, options);
    const body = await response.json();
    if (!response.ok) return { error: typeof body.detail === 'string' ? body.detail : 'The request failed.' };
    return body;
  } catch (error) {
    console.error(`API Error (${path}):`, error);
    return { error: 'Could not reach the server.' };
  }
}

export const fetchTrend = (season) => request(`/trend?season=${season}`);
export const fetchTrendExplanation = (season) => request(`/trend/explain?season=${season}`);

// Three questions to offer for what is on screen, or null if there are none
export async function fetchSuggestions(screen) {
  const body = await request('/suggestions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ screen })
  });
  return body.questions ?? null;
}

export async function sendChatMessage(message, history, screen) {
  try {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history, screen })
    });
    if (!response.ok) throw new Error('Chat request failed');
    return await response.json();
  } catch (error) {
    console.error('API Error (Chat):', error);
    return { response: 'Sorry, I encountered an error connecting to the Dunder Mifflin AI server.', sources: [] };
  }
}