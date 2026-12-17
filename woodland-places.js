(() => {
  const weather = document.getElementById('firefly-weather');
  const status = document.getElementById('firefly-weather-status');
  const forecast = document.getElementById('firefly-forecast');
  const refresh = document.getElementById('firefly-refresh');
  const dateLabel = new Intl.DateTimeFormat('en-BB', {weekday:'short', day:'numeric', month:'short', timeZone:'UTC'});
  const conditions = code => {
    if (code === 0) return 'Clear';
    if (code === 1 || code === 2) return 'Partly cloudy';
    if (code === 3) return 'Cloudy';
    if (code === 45 || code === 48) return 'Fog';
    if (code >= 95) return 'Thunderstorms';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'Snow';
    if (code >= 51 && code <= 82) return 'Rain or showers';
    return 'Conditions unavailable';
  };
  const weatherLine = document.getElementById('news-weather-line');
  let checkedAt = 0;
  async function loadForecast() {
    if (refresh.disabled) return;
    refresh.disabled = true;
    status.textContent = 'Checking the forecast…';
    try {
      const query = new URLSearchParams({
        latitude:'13.10', longitude:'-59.62', timezone:'America/Barbados',
        current:'temperature_2m,weather_code',
        daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
        forecast_days:'5'
      });
      const response = await fetch('https://api.open-meteo.com/v1/forecast?' + query, {signal:AbortSignal.timeout(12000)});
      if (!response.ok) throw new Error('Forecast unavailable');
      const {current, daily} = await response.json();
      const days = daily.time.map((day, i) => {
        const item = document.createElement('li');
        const title = document.createElement('strong');
        const details = document.createElement('span');
        title.textContent = dateLabel.format(new Date(day + 'T12:00:00Z'));
        const rain = daily.precipitation_probability_max[i];
        details.textContent = conditions(daily.weather_code[i]) + ' · ' + Math.round(daily.temperature_2m_min[i])
          + '–' + Math.round(daily.temperature_2m_max[i]) + ' °C' + (rain == null ? '' : ' · ' + rain + '% chance of rain');
        item.append(title, details);
        return item;
      });
      forecast.replaceChildren(...days);
      status.textContent = 'Now in Bridgetown · ' + Math.round(current.temperature_2m) + ' °C · ' + conditions(current.weather_code);
      weatherLine.textContent = '“Pip here! It’s ' + Math.round(current.temperature_2m) + ' °C in Bridgetown, Barbados, with ' + conditions(current.weather_code).toLowerCase() + '.”';
      checkedAt = Date.now();
    } catch {
      weatherLine.textContent = '“Pip here. The latest conditions are unavailable for now.”';
      status.textContent = forecast.children.length ? 'Couldn’t refresh. Showing the previous forecast.' : 'The forecast is unavailable right now. Try refreshing in a moment.';
    } finally {
      refresh.disabled = false;
    }
  }
  refresh.addEventListener('click', loadForecast);
  document.getElementById('news-station').addEventListener('dewdrop-tv-on', () => {
    if (Date.now() - checkedAt > 600000) loadForecast();
  });
  function updateWeather() {
    if (!weather.hidden && Date.now() - checkedAt > 600000) loadForecast();
  }
  window.addEventListener('hashchange', updateWeather);
  updateWeather();

  const shop = document.getElementById('thimble-and-bow');
  const rooms = ['outside','shop','fitting'];
  function showTailorRoom(name, focus = false) {
    for (const room of rooms) document.getElementById('tailor-' + room).hidden = room !== name;
    if (focus) document.querySelector('#tailor-' + name + ' button')?.focus();
  }
  for (const button of shop.querySelectorAll('[data-tailor-room]')) {
    button.addEventListener('click', () => showTailorRoom(button.dataset.tailorRoom, true));
  }
  window.addEventListener('hashchange', () => {
    if (location.hash === '#thimble-and-bow') showTailorRoom('outside');
  });
})();
