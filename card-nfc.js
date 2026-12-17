(() => {
  const panel = document.getElementById('card-nfc-panel');
  const status = document.getElementById('card-nfc-status');
  const cancel = document.getElementById('card-nfc-cancel');
  const buttons = [...panel.querySelectorAll('[data-card-nfc]')];
  const supported = window.isSecureContext && typeof window.NDEFReader === 'function';
  let pending;

  function cancelWrite() {
    if (!pending) return;
    pending.abort();
    status.textContent = 'NFC setup canceled.';
  }

  for (const button of buttons) {
    button.disabled = !supported;
    button.addEventListener('click', async () => {
      if (pending) return;
      const target = panel.querySelector('[data-card-nfc-link="' + button.dataset.cardNfc + '"]');
      const attempt = new AbortController();
      pending = attempt;
      buttons.forEach(control => { control.disabled = true; });
      cancel.hidden = false;
      status.textContent = 'Hold the blank sticker against the back of your phone.';
      try {
        const reader = new window.NDEFReader();
        await reader.write({records:[{recordType:'url',data:target.href}]}, {
          overwrite:false,
          signal:attempt.signal
        });
        status.textContent = 'Sticker written. Tap it again to open ' + target.textContent.replace(/ link$/, '') + '.';
      } catch (error) {
        if (attempt.signal.aborted) return;
        status.textContent = error.name === 'NotAllowedError'
          ? 'Allow NFC access in your browser and try again.'
          : 'Couldn’t write the sticker. Check that NFC is on and try a blank, writable tag.';
      } finally {
        pending = undefined;
        cancel.hidden = true;
        buttons.forEach(control => { control.disabled = false; });
      }
    });
  }

  if (!supported) status.textContent = 'To write a sticker here, open Settings in Chrome on an NFC-capable Android phone. You can also copy a link below into an NFC writing app.';
  cancel.addEventListener('click', cancelWrite);
  document.getElementById('settings-dialog').addEventListener('close', cancelWrite);
  panel.addEventListener('toggle', () => { if (!panel.open) cancelWrite(); });
})();
