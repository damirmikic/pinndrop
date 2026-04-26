const jsonInput = document.querySelector('#jsonInput');
const fixtureTable = document.querySelector('#fixtureTable');
const eventList = document.querySelector('#eventList');
const leagueCount = document.querySelector('#leagueCount');
const eventCount = document.querySelector('#eventCount');
const avgSpread = document.querySelector('#avgSpread');
const leagueForm = document.querySelector('#leagueForm');

const samplePayload = {
  leagues: [
    {
      name: 'UEFA Europa League',
      events: [
        {
          home: 'Liverpool',
          away: 'Roma',
          prices: { home: 1.72, draw: 3.9, away: 4.8 },
          liquidity: 8.4,
        },
        {
          home: 'Atalanta',
          away: 'Leverkusen',
          prices: { home: 2.45, draw: 3.2, away: 2.85 },
          liquidity: 6.8,
        },
        {
          home: 'Sporting',
          away: 'Benfica',
          prices: { home: 2.22, draw: 3.35, away: 3.1 },
          liquidity: 5.1,
        },
      ],
    },
  ],
};

function normalizeEvents(payload) {
  return (payload.leagues || []).flatMap((league) => {
    const events = league.events || [];
    return events.map((event) => {
      const participants = event.participants || [];
      const home = event.home || participants[0]?.name || 'Home';
      const away = event.away || participants[1]?.name || 'Away';
      const periods = event.periods || [];
      const moneyLine = periods[0]?.moneyLine || {};
      const prices = event.prices || {
        home: moneyLine.home,
        draw: moneyLine.draw,
        away: moneyLine.away,
      };

      return {
        league: league.name || league.leagueCode || 'League',
        home,
        away,
        prices,
        liquidity: event.liquidity || Math.random() * 8 + 2,
      };
    });
  });
}

function render(payload) {
  const events = normalizeEvents(payload);
  const avgHomePrice =
    events.length > 0
      ? events.reduce((sum, event) => sum + Number(event.prices.home || 0), 0) / events.length
      : 0;

  leagueCount.textContent = String((payload.leagues || []).length);
  eventCount.textContent = String(events.length);
  avgSpread.textContent = avgHomePrice.toFixed(2);

  fixtureTable.innerHTML = events
    .map(
      (event) => `
        <tr>
          <td>${event.home} vs ${event.away}</td>
          <td>${Number(event.prices.home || 0).toFixed(2)}</td>
          <td>${Number(event.prices.draw || 0).toFixed(2)}</td>
          <td>${Number(event.prices.away || 0).toFixed(2)}</td>
        </tr>`,
    )
    .join('');

  eventList.innerHTML = [...events]
    .sort((a, b) => b.liquidity - a.liquidity)
    .slice(0, 5)
    .map(
      (event) =>
        `<li><span>${event.home} vs ${event.away}</span><strong>${event.liquidity.toFixed(1)}x</strong></li>`,
    )
    .join('');
}

leagueForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const leagueCode = new FormData(leagueForm).get('leagueCode');
  const cmd = `python fetch_leagues.py --league-code ${leagueCode}`;
  alert(`Run in terminal:\n${cmd}\n\nThen paste the JSON response into the text box.`);
});

jsonInput.addEventListener('input', () => {
  try {
    const payload = JSON.parse(jsonInput.value);
    render(payload);
    jsonInput.style.borderColor = 'var(--success)';
  } catch {
    jsonInput.style.borderColor = 'rgba(255, 111, 111, 0.8)';
  }
});

jsonInput.value = JSON.stringify(samplePayload, null, 2);
render(samplePayload);
