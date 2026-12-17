(() => {
  const master = document.getElementById('woodland-master-volume');
  const chatter = document.getElementById('woodland-chatter-volume');
  for (const slider of [master,chatter]) {
    try { slider.value = localStorage.getItem(slider.id) ?? slider.value; } catch {}
    slider.addEventListener('input', () => {
      try { localStorage.setItem(slider.id,slider.value); } catch {}
      window.dispatchEvent(new Event('woodland-volume-change'));
    });
  }
  window.woodlandVolume = {
    master: () => Number(master.value)/100,
    chatter: () => Number(chatter.value)/100
  };
})();
