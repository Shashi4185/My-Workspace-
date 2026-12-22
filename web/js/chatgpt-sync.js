// GitHub Pages is static. Firebase sync and the learning link remain available.
function render(){
 const status=document.getElementById('chatgptSyncStatus'),actions=document.getElementById('chatgptSyncActions');
 if(!status||!actions)return;
 status.textContent='Automatic ChatGPT conversation sync needs a separately hosted, authenticated backend. On GitHub Pages, use Resume Learning and update your completed topics here; Firebase saves your changes.';
 actions.replaceChildren();
}
window.nnpChatGPT={render,sync:async()=>render()};
render();
