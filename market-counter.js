(() => {
  const line = document.getElementById('market-cashier-line');
  const replies = {
    browse:['“The aisle menu is just beside my till. Try Produce if you’re after something fresh, or search for an ingredient by name.”'],
    checkout:['“Add the groceries you want to your cart, then bring it to me. I’ll scan each item and ring it all up together.”'],
    chat:[
      '“Someone asked if we had any seedless strawberries. I told them I’d ask the strawberries.”',
      '“The bakery mouse just bought a bag of flour twice his size. He insisted he could carry it home himself.”',
      '“I keep a tiny notebook of grocery lists people forget. My favourite so far just says: honey, and something to do on Tuesday.”'
    ]
  };
  let chat = 0;
  for (const button of document.querySelectorAll('[data-market-topic]')) button.addEventListener('click', () => {
    const topic = button.dataset.marketTopic;
    const options = replies[topic];
    const text = options[topic === 'chat' ? chat++ % options.length : 0];
    if (window.woodlandDialogue) window.woodlandDialogue.speak(line,text,{pitch:375});
    else line.textContent = text;
  });
})();
