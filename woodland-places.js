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
      checkedAt = Date.now();
    } catch {
      status.textContent = forecast.children.length ? 'Couldn’t refresh. Showing the previous forecast.' : 'The forecast is unavailable right now. Try refreshing in a moment.';
    } finally {
      refresh.disabled = false;
    }
  }
  refresh.addEventListener('click', loadForecast);
  function updateWeather() {
    if (!weather.hidden && Date.now() - checkedAt > 600000) loadForecast();
  }
  window.addEventListener('hashchange', updateWeather);
  updateWeather();

  const frame = document.getElementById('tailor-wardrobe');
  const shop = document.getElementById('thimble-and-bow');
  let observer;
  function loadWardrobe() {
    if (!shop.hidden && !frame.hasAttribute('src')) frame.src = frame.dataset.src;
  }
  frame.addEventListener('load', () => {
    observer?.disconnect();
    try {
      const doc = frame.contentDocument;
      const wardrobe = doc?.getElementById('dressing-room');
      if (!wardrobe) return;
      const styles = doc.createElement('style');
      styles.textContent = 'body{margin:0;background:#fff7fb}.book{width:100%;max-width:none;margin:0;border:0;padding:0}.book>.masthead,.book>footer,.spread>aside,.fawn-help,.lace,#site-music{display:none!important}.spread{display:block!important}.spread>main{width:100%;max-width:none}.dressing-header h1{font-size:1.6rem}#dressing-room{margin:0}';
      doc.head.append(styles);
      const resize = () => { frame.style.height = Math.max(500, wardrobe.scrollHeight + 42) + 'px'; };
      observer = new ResizeObserver(resize);
      observer.observe(wardrobe);
      resize();
    } catch {
      // The standalone wardrobe link remains available.
    }
  });
  window.addEventListener('hashchange', loadWardrobe);
  loadWardrobe();
})();
