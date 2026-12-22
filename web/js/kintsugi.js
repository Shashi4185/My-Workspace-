(()=>{
const themes=[null,[null,null,'111316 1e2024 f8efdf bdb6a9 e9b553','f0e9db fffbf3 2f2820 75654f 926008']];
function draw(el,i,L,small=false){
 const c=el.getContext('2d'),w=el.width=small?480:Math.max(2,el.clientWidth*2),h=el.height=small?220:Math.max(2,el.clientHeight*2);
 let seed=434;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const [bg,panel,ink,soft,a]=themes[i][L?3:2].split(' ').map(v=>'#'+v);
 const mobile=!small&&w<1300, x=w*(small?.55:mobile?.65:.77),y=h*(mobile?.22:.47),r=Math.min(w*.28,h*(mobile?.23:.48));
 const pi=Math.PI;
 function dot(X,Y,R,v){c.fillStyle=v;c.beginPath();c.arc(X,Y,R,0,2*pi);c.fill()}
 function line(pts,v,b=1){c.strokeStyle=v;c.lineWidth=b;c.beginPath();pts.forEach(q=>c.lineTo(...q));c.stroke()}
 function poly(pts,v){c.fillStyle=v;c.beginPath();pts.forEach(q=>c.lineTo(...q));c.closePath();c.fill()}
 function grad(x1,y1,x2,y2,...vs){let g=c.createLinearGradient(x1,y1,x2,y2);vs.forEach((v,k)=>g.addColorStop(k/(vs.length-1),v));return g}
 c.fillStyle=panel;c.fillRect(0,0,w,h);
 if(i===1||i===9){let rows=[];for(let b=-1;b<=6;b++){let row=[];for(let j=-1;j<=12;j++)row.push([(j+rand()*.7)*w/10,(b+rand()*.7)*h/5]);rows.push(row)}
 for(let b=1;b<rows.length;b++)for(let j=1;j<rows[b].length;j++){let A=rows[b-1][j-1],B=rows[b-1][j],C=rows[b][j],D=rows[b][j-1];for(let tri of [[A,B,C],[A,C,D]]){poly(tri,i===1?soft+'25':grad(...A,...C,'hsla('+(270+rand()*90)+',85%,65%,.85)',a+'30'));poly(tri,panel+Math.floor(20+rand()*150).toString(16));if(i===9)line(tri,'#ffffff48',1)}}
 if(i===1){function crack(X,Y,t,n){if(n<=0)return;let T=t+(rand()-.5)*1.55,U=X+Math.cos(T)*r*.19,V=Y+Math.sin(T)*r*.19;line([[X,Y],[U,V]],a,1+rand()*3);if(rand()<.22)crack(U,V,t+1.2,Math.floor(n*.45));crack(U,V,t*.55+T*.45,n-1)}for(let b=0;b<5;b++)crack(x,y,b*1.26,16)}}}
const root=document.documentElement, toggle=document.querySelector('#colourMode');
function colours(on){
 root.classList.toggle('colour',on);
 toggle.textContent=on?'◉  Colour on':'○  Colour off';
 toggle.setAttribute('aria-pressed',String(on));
}
colours(true);
try{colours(localStorage.getItem('nnp-colour')!=='off')}catch{}
toggle.onclick=()=>{colours(!root.classList.contains('colour'));try{localStorage.setItem('nnp-colour',root.classList.contains('colour')?'on':'off')}catch{}};
let art;
function render(){if(art?.isConnected)draw(art,1,root.dataset.theme==='light')}
const resize=new ResizeObserver(render);
new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['data-theme']});
window.paintKintsugi=()=>{resize.disconnect();art=document.querySelector('.focus-resume canvas');if(art)resize.observe(art)};
})();