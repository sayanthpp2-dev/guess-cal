(function(){
var nSel=document.getElementById('n'),mat=document.getElementById('mat'),msg=document.getElementById('msg');
for(var i=2;i<=6;i++){var o=document.createElement('option');o.value=i;o.textContent=i;nSel.appendChild(o);}
nSel.value=3;
var sub=['₀','₁','₂','₃','₄','₅','₆'];
function build(n,A,b,x0){
  var h='<tr><th></th>';
  for(var j=0;j<n;j++)h+='<th>x'+(j+1)+'</th>';
  h+='<th>RHS</th><th>Guess</th></tr>';
  for(var i=0;i<n;i++){
    h+='<tr><th>Eq '+(i+1)+'</th>';
    for(var j=0;j<n;j++)h+='<td><input type="number" step="any" data-r="'+i+'" data-c="'+j+'" aria-label="Coefficient row '+(i+1)+' column '+(j+1)+'" value="'+(A?A[i][j]:'')+'"></td>';
    h+='<td><input class="b" type="number" step="any" data-b="'+i+'" aria-label="Right-hand side of equation '+(i+1)+'" value="'+(b?b[i]:'')+'"></td>';
    h+='<td><input type="number" step="any" data-g="'+i+'" aria-label="Initial guess for x'+(i+1)+'" value="'+(x0?x0[i]:0)+'"></td></tr>';
  }
  mat.innerHTML=h;
}
function example(){
  nSel.value=3;
  build(3,[[10,-1,2],[-1,11,-1],[2,-1,10]],[6,25,-11],[0,0,0]);
  msg.textContent='';
}
function read(){
  var n=+nSel.value,A=[],b=[],x=[];
  for(var i=0;i<n;i++){
    A.push([]);
    for(var j=0;j<n;j++){
      var v=mat.querySelector('[data-r="'+i+'"][data-c="'+j+'"]').value;
      if(v===''||isNaN(+v))return {err:'Fill every coefficient in equation '+(i+1)+', column '+(j+1)+'.'};
      A[i].push(+v);
    }
    var bv=mat.querySelector('[data-b="'+i+'"]').value;
    if(bv===''||isNaN(+bv))return {err:'Enter the right-hand side for equation '+(i+1)+'.'};
    b.push(+bv);
    var g=mat.querySelector('[data-g="'+i+'"]').value;
    x.push(g===''?0:+g);
  }
  return {n:n,A:A,b:b,x:x};
}
function fmt(v){return Number.isFinite(v)?(+v.toFixed(6)).toString():String(v);}
function solve(){
  document.getElementById('resBox').hidden=true;
  var d=read();
  if(d.err){msg.className='err';msg.textContent=d.err;return;}
  var tol=+document.getElementById('tol').value,max=Math.floor(+document.getElementById('max').value);
  if(!(tol>0)){msg.className='err';msg.textContent='Tolerance must be greater than 0.';return;}
  if(!(max>=1)){msg.className='err';msg.textContent='Max iterations must be at least 1.';return;}
  var n=d.n,A=d.A,b=d.b,x=d.x.slice();
  for(var i=0;i<n;i++){if(A[i][i]===0){msg.className='err';msg.textContent='The diagonal coefficient in equation '+(i+1)+' is 0. Reorder the equations so no diagonal entry is 0.';return;}}
  var dom=true;
  for(i=0;i<n;i++){var s=0;for(var j=0;j<n;j++)if(j!==i)s+=Math.abs(A[i][j]);if(Math.abs(A[i][i])<s)dom=false;}
  var rows=[[0].concat(x.slice(),['-'])],conv=false,k;
  for(k=1;k<=max;k++){
    var maxd=0;
    for(i=0;i<n;i++){
      var sum=b[i];
      for(j=0;j<n;j++)if(j!==i)sum-=A[i][j]*x[j];
      var nv=sum/A[i][i];
      maxd=Math.max(maxd,Math.abs(nv-x[i]));
      x[i]=nv;
    }
    rows.push([k].concat(x.slice(),[maxd]));
    if(!Number.isFinite(maxd)||maxd>1e12){msg.className='err';msg.textContent='The values are growing without limit, so the method is diverging. Reorder the equations or use a diagonally dominant system.';show(rows,n,null);return;}
    if(maxd<tol){conv=true;break;}
  }
  msg.className='';
  msg.textContent=conv?'Converged after '+k+' iterations.':'Reached '+max+' iterations without meeting the tolerance. Increase max iterations or check the system.';
  if(!dom)msg.textContent+=' Note: the matrix is not diagonally dominant, so convergence is not guaranteed.';
  show(rows,n,x);
}
function show(rows,n,x){
  var s='';
  if(x){s='<ul>';for(var i=0;i<n;i++)s+='<li><b>x'+(i+1)+'</b> = '+fmt(x[i])+'</li>';s+='</ul>';}
  else s='<p>No solution found.</p>';
  document.getElementById('sol').innerHTML=s;
  var h='<tr><th>Iteration</th>';
  for(i=0;i<n;i++)h+='<th>x'+(i+1)+'</th>';
  h+='<th>Max change</th></tr>';
  rows.forEach(function(r){h+='<tr>'+r.map(function(v){return '<td>'+(typeof v==='number'?fmt(v):v)+'</td>';}).join('')+'</tr>';});
  document.getElementById('rt').innerHTML=h;
  document.getElementById('resBox').hidden=false;
}
document.getElementById('setSize').onclick=function(){build(+nSel.value);msg.textContent='';document.getElementById('resBox').hidden=true;};
document.getElementById('example').onclick=example;
document.getElementById('solve').onclick=solve;
document.getElementById('clear').onclick=function(){build(+nSel.value);msg.textContent='';document.getElementById('resBox').hidden=true;};
example();
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduce){
  var fw=document.querySelector('.floaters');
  for(var q=0;q<28;q++){
    var f=document.createElement('div'),sz=6+Math.random()*8;
    f.className='fl';
    f.style.width=f.style.height=sz+'px';
    f.style.left=(Math.random()*100)+'%';
    f.style.animationDuration=(9+Math.random()*10)+'s';
    f.style.animationDelay=(-Math.random()*14)+'s';
    fw.appendChild(f);
  }
  document.addEventListener('pointerdown',function(e){
    for(var p=0;p<12;p++){
      var s=document.createElement('div');
      s.className='burst';
      s.style.left=(e.clientX-4)+'px';
      s.style.top=(e.clientY-4)+'px';
      document.body.appendChild(s);
      var a=Math.random()*Math.PI*2,dist=40+Math.random()*70;
      var an=s.animate([{transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1},{transform:'translate('+Math.cos(a)*dist+'px,'+Math.sin(a)*dist+'px) rotate('+(Math.random()*360)+'deg) scale(.3)',opacity:0}],{duration:600+Math.random()*300,easing:'ease-out'});
      an.onfinish=(function(el){return function(){el.remove();};})(s);
    }
  });
}
})();
