(() => {
  const chat = document.getElementById('bramble-chat');
  const toggle = document.getElementById('bramble-librarian-chat');
  const dialogue = document.getElementById('bramble-chat-line');
  const more = document.getElementById('bramble-chat-more');
  const lines = [
    '“Then you’ve come to the right place. The kettle’s just boiled. Pull up a chair.”',
    '“Someone returned a book with a pressed clover tucked inside. I left it on the same page for the next reader.”',
    '“My favourite hour is just before closing. You can hear the floorboards settle and the rain on the window.”',
    '“You’re always welcome to stop by, even if you don’t have a single book to return.”'
  ];
  let line = 0;
  function closeChat() {
    window.woodlandDialogue.stop(dialogue);
    chat.hidden = true;
    toggle.setAttribute('aria-expanded','false');
  }
  toggle.addEventListener('click', () => {
    chat.hidden = false;
    toggle.setAttribute('aria-expanded','true');
    line = 0;
    window.woodlandDialogue.speak(dialogue,lines[line],{pitch:220});
    more.focus();
  });
  more.addEventListener('click', () => {
    line = (line + 1) % lines.length;
    window.woodlandDialogue.speak(dialogue,lines[line],{pitch:220});
  });
  document.getElementById('bramble-chat-end').addEventListener('click', () => {
    closeChat();
    toggle.focus();
  });
  window.addEventListener('hashchange', closeChat);
})();
