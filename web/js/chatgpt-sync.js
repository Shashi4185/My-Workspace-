// GitHub Pages is static. Firebase sync and the learning link remain available.
function render(){
 const status=document.getElementById('chatgptSyncStatus'),actions=document.getElementById('chatgptSyncActions');
 if(!status||!actions)return;
 status.textContent='Automatic ChatGPT conversation sync needs a separately hosted, authenticated backend. On GitHub Pages, submit a test to complete each topic. Firebase syncs progress when connected. Use Request retake to import a new test from ChatGPT.';
 actions.replaceChildren();
}
window.nnpChatGPT={render,sync:async()=>render()};
render();
