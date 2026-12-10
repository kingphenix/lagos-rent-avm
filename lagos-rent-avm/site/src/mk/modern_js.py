def M(old,new):
    global s
    assert s.count(old)==1,old; s=s.replace(old,new)
M('document.getElementById("rLo").textContent=ng(a);document.getElementById("rHi").textContent=ng(b)}',
  'const fm=b<5?(v=>(v*100).toFixed(1)+"%"):ng;window.__rScale={a,b,lo,hi,fm};document.getElementById("rLo").textContent=fm(a);document.getElementById("rHi").textContent=fm(b)}')
M('drawPage(p);if(h!==p||!location.hash){}window.scrollTo(0,0)}','drawPage(p);if(h!==p||!location.hash){}window.scrollTo(0,0);if(typeof pageEnter==="function")pageEnter(p)}')
i=s.index('route();let rt;')
s=s[:i]+open('mk/modern.js').read()+open('mk/motion2.js').read()+'\n'+s[i:]
M('<svg width="${rw}" height="12" viewBox="0 0 ${rw} 12">','<svg width="${rw}" height="12" viewBox="0 0 ${rw} 12" overflow="visible">')
s=s.replace('The patina line','The thin red line').replace('the patina line','the thin red line')
