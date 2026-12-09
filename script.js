const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const STORAGE='focusflow.settings.v1';
const defaults={focus:25,short:5,long:15,color:'coral',font:'sans',autoBreaks:false,autoFocus:false};
let settings={...defaults,...JSON.parse(localStorage.getItem(STORAGE)||'{}')};
let mode='focus',remaining=settings.focus*60,total=remaining,running=false,interval=null,completed=0;
const circumference=2*Math.PI*132;
$('#ringProgress').style.strokeDasharray=circumference;
function label(){return mode==='focus'?'TIME TO FOCUS':mode==='short'?'TAKE A SHORT BREAK':'TAKE A LONG BREAK'}
function display(){const m=Math.floor(remaining/60),s=remaining%60;$('#time').textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;document.title=`${$('#time').textContent} · FocusFlow`;$('#ringProgress').style.strokeDashoffset=circumference*(1-remaining/total);$('#sessionLabel').textContent=label();$('#sessionProgress').textContent=`SESSION ${(completed%4)+1} OF 4`}
function stop(){running=false;clearInterval(interval);interval=null;$('#startPause').textContent='START'}
function tick(){if(remaining>0){remaining--;display();return}stop();completed++;notify();if(mode==='focus'){switchMode(completed%4===0?'long':'short',settings.autoBreaks)}else{switchMode('focus',settings.autoFocus)}}
function start(){if(running)return;running=true;$('#startPause').textContent='PAUSE';interval=setInterval(tick,1000)}
function switchMode(next,autostart=false){stop();mode=next;remaining=(settings[next]||settings.focus)*60;total=remaining;$$('.mode').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));display();if(autostart)start()}
$('#startPause').onclick=()=>running?stop():start();
$$('.mode').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));
function notify(){try{const ctx=new(window.AudioContext||window.webkitAudioContext)(),osc=ctx.createOscillator(),gain=ctx.createGain();osc.connect(gain);gain.connect(ctx.destination);osc.frequency.value=660;gain.gain.value=.08;osc.start();osc.stop(ctx.currentTime+.25)}catch(e){}if('Notification'in window&&Notification.permission==='granted')new Notification('FocusFlow',{body:'Your timer session has finished.'});toast('Session complete!')}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2300)}
$('#openSettings').onclick=()=>{$('#settingsBackdrop').classList.remove('hidden');fillSettings()};
$('#closeSettings').onclick=()=>$('#settingsBackdrop').classList.add('hidden');
$('#settingsBackdrop').onclick=e=>{if(e.target===$('#settingsBackdrop'))$('#settingsBackdrop').classList.add('hidden')};
function fillSettings(){$('#focusDuration').value=settings.focus;$('#shortDuration').value=settings.short;$('#longDuration').value=settings.long;$('#autoBreaks').checked=settings.autoBreaks;$('#autoFocus').checked=settings.autoFocus;$$('[data-color]').forEach(b=>b.classList.toggle('selected',b.dataset.color===settings.color));$$('[data-font]').forEach(b=>b.classList.toggle('selected',b.dataset.font===settings.font))}
$$('[data-color]').forEach(b=>b.onclick=()=>{settings.color=b.dataset.color;applyTheme();fillSettings()});
$$('[data-font]').forEach(b=>b.onclick=()=>{settings.font=b.dataset.font;applyTheme();fillSettings()});
function applyTheme(){document.body.classList.remove('color-teal','color-violet','font-serif','font-mono');if(settings.color!=='coral')document.body.classList.add('color-'+settings.color);if(settings.font==='serif')document.body.classList.add('font-serif');if(settings.font==='mono')document.body.classList.add('font-mono')}
$('#applySettings').onclick=()=>{settings.focus=valid($('#focusDuration').value,25,180);settings.short=valid($('#shortDuration').value,5,60);settings.long=valid($('#longDuration').value,15,90);settings.autoBreaks=$('#autoBreaks').checked;settings.autoFocus=$('#autoFocus').checked;localStorage.setItem(STORAGE,JSON.stringify(settings));switchMode(mode);$('#settingsBackdrop').classList.add('hidden');toast('Settings applied')};
function valid(v,fallback,max){const n=Number(v);return Number.isFinite(n)&&n>=1&&n<=max?Math.round(n):fallback}
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#settingsBackdrop').classList.add('hidden');if(e.code==='Space'&&!e.target.matches('input,button')){e.preventDefault();running?stop():start()}});
applyTheme();display();
if('Notification'in window&&Notification.permission==='default')Notification.requestPermission();
