'use strict';
/* Decybele LAB v2: aplikacja bez zewnętrznych bibliotek, działa na GitHub Pages i lokalnie. */
const $ = (id) => document.getElementById(id);
const P = { kW: 1e3, W: 1, mW: 1e-3, 'µW': 1e-6 };
const U = { V: 1, mV: 1e-3, 'µV': 1e-6 };
const DB = { dBW:{type:'power',ref:1}, dBm:{type:'power',ref:1e-3}, 'dBµW':{type:'power',ref:1e-6}, dBV:{type:'voltage',ref:1}, dBmV:{type:'voltage',ref:1e-3}, 'dBµV':{type:'voltage',ref:1e-6} };
const UNITS = [...Object.keys(P),...Object.keys(U),...Object.keys(DB)];
const roundText = (v,prec=7) => { if(!Number.isFinite(v)) return '—'; if(v===0) return '0'; if(Math.abs(v)<1e-5||Math.abs(v)>=1e9) return v.toExponential(4).replace('.',','); return v.toLocaleString('pl-PL',{maximumSignificantDigits:prec}); };
const parseNum = (s) => {const z=String(s??'').trim().replace(/[\s\u00a0\u202f]/g,'').replace(',','.').replace(/−/g,'-'); if(!z || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(z)) return NaN;return Number(z);};
const log = Math.log10;
const family=(s)=>s in P?'power':s in U?'voltage':DB[s]?.type;
function baseToUnit(base,unit){if(unit in P)return base/P[unit];if(unit in U)return base/U[unit];let d=DB[unit];if(!d)throw Error('Nieznana jednostka');if(base<=0)return NaN;return (d.type==='power'?10:20)*log(base/d.ref);}
function unitToBase(value,unit){if(unit in P)return value*P[unit];if(unit in U)return value*U[unit];let d=DB[unit];if(!d)throw Error('Nieznana jednostka');return d.ref*10**(value/(d.type==='power'?10:20));}
function convert(value,from,to,resistance){
 if(!Number.isFinite(value))throw Error('Podaj poprawną liczbę.');
 if(from in P || from in U){if(value<0)throw Error('Moc i wartość skuteczna napięcia nie mogą być ujemne.');}
 let typeFrom=family(from),typeTo=family(to);
 if(!typeFrom||!typeTo)throw Error('Nieobsługiwana jednostka.');
 let phys=unitToBase(value,from),note='';
 if(!Number.isFinite(phys))throw Error('Wartość poza zakresem obliczeń.');
 if(typeFrom!==typeTo){if(!Number.isFinite(resistance)||resistance<=0)throw Error('Do zamiany mocy na napięcie podaj R > 0 Ω.');
   if(typeFrom==='power'){phys=Math.sqrt(phys*resistance);note=`Krok 1: U = √(P · R), gdzie R = ${roundText(resistance)} Ω. `;}
   else {phys=phys*phys/resistance;note=`Krok 1: P = U² / R, gdzie R = ${roundText(resistance)} Ω. `;}
 }
 const result=baseToUnit(phys,to);
 if(!Number.isFinite(result))throw Error('Dla wartości 0 poziom w dB nie jest skończony (−∞ dB).');
 return {value:result,note:note+`Krok 2: ${roundText(value)} ${from} → ${roundText(result)} ${to}.`};
}
let serial=0;
function taskLin(v,from,to){const res=convert(v,from,to,50);return {id:++serial,kind:family(from)==='power'?'MOC → dB':'NAPIĘCIE → dB',label:`${roundText(v)} ${from} → ${to}`,unit:to,expected:res.value,steps:`<b>1.</b> Zamień jednostki tak, aby pasowały do odniesienia ${to}.<br><b>2.</b> ${family(from)==='power'?'L = 10 · log₁₀(P/P₀)':'L = 20 · log₁₀(U/U₀)'}.<br><b>Wynik:</b> ${roundText(res.value)} ${to}.`};}
function taskDb(v,from,to){const res=convert(v,from,to,50);return {id:++serial,kind:family(from)==='power'?'dB → MOC':'dB → NAPIĘCIE',label:`${roundText(v)} ${from} → ${to}`,unit:to,expected:res.value,steps:`<b>1.</b> Odwróć logarytm: ${family(from)==='power'?'P = P₀ · 10^(L/10)':'U = U₀ · 10^(L/20)'}.<br><b>2.</b> Przelicz wynik na ${to}.<br><b>Wynik:</b> ${roundText(res.value)} ${to}.`};}
function taskLink(v,unit,g,t,to){let val=v*g/t, result=convert(val,unit,to,50);return {id:++serial,kind:'BILANS ŁĄCZA',label:`${roundText(v)} ${unit} × ${roundText(g)} / ${roundText(t)} → ${to}`,unit:to,expected:result.value,steps:`<b>1.</b> ${roundText(v)} ${unit} × ${roundText(g)} / ${roundText(t)} = <b>${roundText(val)} ${unit}</b>.<br><b>2.</b> ${to} = ${family(unit)==='power'?'10 log₁₀':'20 log₁₀'}(poziom / odniesienie).<br><b>Wynik:</b> ${roundText(result.value)} ${to}.`};}
function taskConcept(){return {id:++serial,kind:'PYTANIE Z HACZYKIEM',label:'20 mW → dBµV (bez informacji o R)',unit:'tekst',expected:null,answerType:'text',steps:'Na zdjęciu zapis wygląda jak <b>20 mW → dBµV</b>. To przejście z mocy na napięcie i <b>nie ma jednego wyniku bez R</b>: P = U²/R. Przy R = 50 Ω: U = √(0,02 · 50) = 1 V = 120 dBµV. Przy R = 75 Ω: U ≈ 1,225 V = 121,76 dBµV. Jeśli na zdjęciu chodziło o 20 mV, otrzymamy 86,02 dBµV.'};}
function sheet1(){return [taskLin(5.12,'mW','dBm'),taskLin(312.5,'µV','dBµV'),taskLin(6.25,'kW','dBW'),taskLin(.256,'mW','dBm'),taskDb(-34,'dBm','mW'),taskDb(-17,'dBm','mW'),taskDb(72,'dBµV','µV'),taskDb(148,'dBµV','V'),taskLink(256,'mW',128,10.24,'dBm'),taskLink(125,'µV',512,31.25,'dBµV')];}
function sheet2(){return [taskLin(.01,'kW','dBm'),taskLin(160,'µW','dBµW'),taskLin(3.2,'mW','dBm'),taskLin(25,'mV','dBµV'),taskDb(26,'dBµV','µV'),taskDb(34,'dBV','mV'),taskDb(-33,'dBW','mW'),taskDb(1,'dBm','µW'),taskLink(.05,'mV',1250,640,'dBµV'),taskLink(200,'W',400,625,'dBm')];}
function photo(){return [taskDb(16,'dBm','mW'),taskLin(10,'W','dBm'),taskLin(.25,'mW','dBm'),taskConcept(),taskLin(1,'V','dBµV'),taskDb(50,'dBm','W'),taskLin(.25,'mV','dBµV'),taskLin(10,'µV','dBµV'),taskDb(14,'dBV','V'),taskDb(26,'dBµV','mV')];}
function teacher(){let a=taskLin(250,'mW','dBm');a.kind='METODA PROWADZĄCEGO';a.steps='<b>Metoda szybka:</b> 250 = 5 × 5 × 10 mW, więc 0 + 7 + 7 + 10 ≈ <b>24 dBm</b>.<br><b>Dokładnie:</b> 10 · log₁₀(250) = 23,9794 dBm.';let b=taskDb(86,'dBµV','mV');b.kind='METODA PROWADZĄCEGO';b.steps='<b>Metoda szybka:</b> 86 = 20 + 20 + 20 + 20 + 6 dB, więc napięcie = 1 µV × 10 × 10 × 10 × 10 × 2 ≈ <b>20 mV</b>.<br><b>Dokładnie:</b> 10^(86/20) µV = 19,9526 mV.';return [a,b,taskLin(125,'mW','dBm'),taskLin(625,'µW','dBµW'),taskLin(40,'mV','dBµV'),taskDb(66,'dBµV','mV')];}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function mixedOne(){let v,from,to,arr=['power','voltage','powback','voltback','link'];let group=pick(arr);if(group==='link'){let q=pick([[256,'mW',128,10.24,'dBm'],[125,'µV',512,31.25,'dBµV'],[.05,'mV',1250,640,'dBµV'],[200,'W',400,625,'dBm'],[50,'mW',200,25,'dBm'],[.2,'mV',32,8,'dBµV'],[5,'mW',125,25,'dBm']]);return taskLink(...q)}
 if(group==='power'){v=pick([.01,.125,.25,.256,.5,1,3.2,5.12,6.25,10,25,40,125,160,250,312.5,500]);from=pick(['mW','µW','W','kW']);to=pick(['dBm','dBW','dBµW']);return taskLin(v,from,to)}
 if(group==='voltage'){v=pick([.05,.125,.25,.3125,.5,1,2.5,10,25,50,125,312.5,500]);from=pick(['µV','mV','V']);to=pick(['dBµV','dBV','dBmV']);return taskLin(v,from,to)}
 if(group==='powback'){v=pick([-34,-33,-26,-20,-17,-10,-6,0,1,3,10,16,20,24,30,40,50]);from=pick(['dBm','dBW','dBµW']);to=pick(['µW','mW','W']);return taskDb(v,from,to)}
 v=pick([-40,-20,-6,0,6,14,20,26,34,60,66,72,86,100,120,148]);from=pick(['dBµV','dBV','dBmV']);to=pick(['µV','mV','V']);return taskDb(v,from,to);
}
function getSet(name){return name==='sheet1'?sheet1():name==='sheet2'?sheet2():name==='photo'?photo():name==='teacher'?teacher():name==='links'?[taskLink(256,'mW',128,10.24,'dBm'),taskLink(125,'µV',512,31.25,'dBµV'),taskLink(.05,'mV',1250,640,'dBµV'),taskLink(200,'W',400,625,'dBm'),taskLink(50,'mW',200,25,'dBm'),taskLink(.2,'mV',32,8,'dBµV')]:Array.from({length:10},mixedOne);}
function validAnswer(task,raw){if(task.answerType==='text'){let s=raw.trim().toLocaleLowerCase('pl').replaceAll('ą','a').replaceAll('ę','e');return /(brak|rezystanc|opor|nie da|niewystarcz|r\s*=|zalezy)/.test(s)}let v=parseNum(raw);if(!Number.isFinite(v))return false;let abs=Math.abs(v-task.expected);return task.unit.startsWith('dB') ? abs<=.27 : abs<=Math.max(1e-10,Math.abs(task.expected)*.025);}
function displayAnswer(task){return task.answerType==='text'?'brak danych (potrzebna rezystancja R)':`${roundText(task.expected,8)} ${task.unit}`;}
function errorMessage(task,raw){if(task.answerType==='text')return 'Wpisz „brak danych” albo „potrzebna rezystancja”.';if(!Number.isFinite(parseNum(raw)))return 'Wpisz liczbę (np. 19,95 lub 2e-3).';return ''}
const getStore = ()=> {try{return JSON.parse(localStorage.getItem('decybele_lab_v2_stats'))||{correct:0,attempts:0,best:0}}catch{return {correct:0,attempts:0,best:0}}};
let stats=getStore();const saveStats=()=>{try{localStorage.setItem('decybele_lab_v2_stats',JSON.stringify(stats))}catch{}};
function paintStats(){$('statCorrect').textContent=stats.correct;$('statAttempts').textContent=stats.attempts;let pct=stats.attempts?Math.round(100*stats.correct/stats.attempts):0;$('statPct').textContent=`Skuteczność: ${pct}%`;$('progressBar').style.width=pct+'%';}
let currentSet='mixed',trainTasks=[],trainIdx=0,alreadyGraded=false;
function renderTrain(){let q=trainTasks[trainIdx];if(!q){trainTasks=getSet(currentSet);trainIdx=0;q=trainTasks[0]};alreadyGraded=false;$('taskNumber').textContent=`ZADANIE ${String(trainIdx+1).padStart(2,'0')} / ${currentSet==='mixed'?'∞':trainTasks.length}`;$('taskKind').textContent=q.kind;$('taskText').textContent=q.label;$('taskUnit').textContent=q.answerType==='text'?'opis':q.unit;$('trainAnswer').value='';$('trainAnswer').placeholder=q.answerType==='text'?'np. brak danych':'Wpisz liczbę';$('trainingFeedback').className='feedback hidden';$('taskNote').textContent=q.answerType==='text'?'To zadanie sprawdza, czy zauważasz brakującą informację.':'Możesz użyć przecinka, kropki albo notacji naukowej, np. 1,2e-3.';$('progressLabel').textContent=({mixed:'MIX',sheet1:'ARKUSZ 1',sheet2:'ARKUSZ 2',photo:'ZDJĘCIE',teacher:'MENTAL',links:'ŁĄCZE'})[currentSet];}
function showFeedback(grade){let q=trainTasks[trainIdx],raw=$('trainAnswer').value;let error=grade?errorMessage(q,raw):'';if(error){$('trainingFeedback').className='feedback wrong';$('trainingFeedback').textContent=error;return;}if(grade&&alreadyGraded)return;let good=grade?validAnswer(q,raw):true;if(grade){stats.attempts++;if(good)stats.correct++;saveStats();paintStats();alreadyGraded=true;}let h=grade?(good?'✓ Poprawnie!':'✕ Spróbuj zapamiętać metodę.'):'Rozwiązanie krok po kroku';$('trainingFeedback').className='feedback'+(grade&&!good?' wrong':'');$('trainingFeedback').innerHTML=`<h3>${h}</h3><p>Odpowiedź: <b>${displayAnswer(q)}</b></p><div class="steps">${q.steps}</div>`;}
function nextTrain(){if(currentSet==='mixed'){trainTasks=[mixedOne()];trainIdx=0;}else{trainIdx++;if(trainIdx>=trainTasks.length)trainIdx=0;}renderTrain();$('trainAnswer').focus();}

// Egzamin w dziesięć zadań: niezależne sprawdzanie wszystkich odpowiedzi.
let examTasks=[],timerHandle=null,remaining=720,examSubmitted=false;
function stopTimer(){if(timerHandle!==null){clearInterval(timerHandle);timerHandle=null;}}
function printTime(){let mm=Math.floor(Math.max(remaining,0)/60),ss=Math.max(remaining,0)%60;$('timer').textContent=String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0');}
function beginExam(){stopTimer();const kind=$('examSet').value;examTasks=getSet(kind);if(examTasks.length!==10)examTasks=Array.from({length:10},mixedOne);remaining=720;examSubmitted=false;printTime();$('examArea').classList.remove('hidden');$('examWelcome').classList.add('hidden');$('examResults').classList.add('hidden');$('submitExam').disabled=false;$('examTitle').textContent=({sheet1:'Kartkówka pierwsza',sheet2:'Kartkówka druga',photo:'Zadania ze zdjęcia',mixed:'Losowy arkusz'})[kind];$('examQuestions').innerHTML='';examTasks.forEach((q,i)=>{const el=document.createElement('div');el.className='exam-question';el.innerHTML=`<label for="examq${i}"><small>${String(i+1).padStart(2,'0')} / 10 · ${q.kind}</small><br>${q.label}</label><input id="examq${i}" type="text" inputmode="decimal" placeholder="${q.answerType==='text'?'Opis':'Liczba'}" autocomplete="off"><div class="exam-mark hidden" id="examMark${i}"></div>`;$('examQuestions').appendChild(el);});$('examAnswered').textContent='0 / 10 uzupełnionych';$('examQuestions').querySelectorAll('input').forEach(e=>e.addEventListener('input',()=>{$('examAnswered').textContent=`${[...$('examQuestions').querySelectorAll('input')].filter(x=>x.value.trim()).length} / 10 uzupełnionych`;}));timerHandle=setInterval(()=>{if(remaining>0){remaining--;printTime()}else{stopTimer();$('timer').textContent='00:00 · czas minął';}},1000);$('examq0').focus();}
function gradeExam(){if(examSubmitted||!examTasks.length)return;examSubmitted=true;stopTimer();let ok=0;examTasks.forEach((q,i)=>{const inp=$('examq'+i),correct=validAnswer(q,inp.value),box=inp.closest('.exam-question'),mark=$('examMark'+i);if(correct)ok++;box.classList.add(correct?'correct':'incorrect');mark.classList.remove('hidden');mark.innerHTML=`<b>${correct?'✓ +1 punkt':'✕ 0 punktów'}</b><br>Odpowiedź: ${displayAnswer(q)}<br>${q.steps}`;inp.disabled=true;});stats.best=Math.max(stats.best,ok);saveStats();$('submitExam').disabled=true;$('examResults').classList.remove('hidden');$('examResults').innerHTML=`<div class="exam-result-panel"><strong>${ok}/10</strong><p>${ok===10?'Perfekcyjnie.':ok>=8?'Bardzo dobry wynik!':'Przejrzyj rozwiązania i spróbuj ponownie.'} Odpowiedzi i obliczenia znajdziesz pod każdym zadaniem. Najlepszy wynik: ${stats.best}/10.</p></div>`;$('examResults').scrollIntoView({behavior:'smooth',block:'nearest'});}

function setupCalculator(){for(let el of [$('calcFrom'),$('calcTo')]){for(let u of UNITS){let op=document.createElement('option');op.value=u;op.textContent=u;el.appendChild(op);}}$('calcFrom').value='mW';$('calcTo').value='dBm';}
function doCalculator(){let v=parseNum($('calcValue').value),r=parseNum($('calcR').value),a=$('calcFrom').value,b=$('calcTo').value;try{let out=convert(v,a,b,r);$('calcResult').textContent=`${roundText(out.value,9)} ${b}`;$('calcExplanation').textContent=out.note;}catch(e){$('calcResult').textContent='Sprawdź dane';$('calcExplanation').textContent=e.message;}}
function calcLink(){let start=parseNum($('linkValue').value),g=parseNum($('linkGain').value),t=parseNum($('linkLoss').value),unit=$('linkInputUnit').value;if([start,g,t].some(x=>!Number.isFinite(x))||g<=0||t<=0||start<=0){$('linkOutput').textContent='Wprowadź dodatnie wartości dla wejścia, wzmocnienia i tłumienia.';return;}let val=start*g/t,kind=family(unit),dunit=kind==='power'?'dBm':'dBµV',res=convert(val,unit,dunit,50).value;$('linkOutput').textContent=`${roundText(start)} ${unit} × ${roundText(g)} / ${roundText(t)} = ${roundText(val)} ${unit} → ${roundText(res)} ${dunit} (${kind==='power'?'10 log':'20 log'}).`;}

// Nawigacja i obsługa interakcji
for(let b of document.querySelectorAll('[data-tab]'))b.addEventListener('click',()=>{const tab=b.dataset.tab;document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===tab));});
$('trainingSet').addEventListener('change',()=>{currentSet=$('trainingSet').value;trainTasks=getSet(currentSet);trainIdx=0;renderTrain();});
$('nextTask').addEventListener('click',nextTrain);
$('checkAnswer').addEventListener('click',()=>showFeedback(true));
$('showSolution').addEventListener('click',()=>showFeedback(false));
$('trainAnswer').addEventListener('keydown',e=>{if(e.key==='Enter')showFeedback(true)});
$('clearStats').addEventListener('click',()=>{if(confirm('Wyzerować statystyki treningu?')){stats={correct:0,attempts:0,best:0};saveStats();paintStats();}});
$('startExam').addEventListener('click',beginExam);
$('submitExam').addEventListener('click',gradeExam);
$('calcButton').addEventListener('click',doCalculator);
$('linkButton').addEventListener('click',calcLink);
$('calcValue').addEventListener('keydown',e=>{if(e.key==='Enter')doCalculator();});
$('calcFrom').addEventListener('change',doCalculator);
$('calcTo').addEventListener('change',doCalculator);
setupCalculator();paintStats();trainTasks=getSet('mixed');trainIdx=0;renderTrain();doCalculator();calcLink();

// Dostępne do prostych testów regresyjnych w Node/Chromium, bez ingerencji w UI.
window.DBLabTest={convert,taskLin,taskDb,taskLink,sheet1,sheet2,photo,teacher,validAnswer};
