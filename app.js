const $ = (id) => document.getElementById(id);
const languageSelect = $("languageSelect");
const micButton = $("micButton");
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let currentTranscript = "";
let currentAnswer = "";
let currentLang = languageSelect.value;
let lastSpeech = "";

const messages = {
  "te-IN": {ready:"వినడానికి సిద్ధంగా ఉంది", listening:"వింటున్నాను...", speak:"మాట్లాడటానికి నొక్కండి", heard:"మీరు చెప్పింది", yes:"అవును, కొనసాగించు", retry:"మళ్లీ ప్రయత్నించండి", answer:"VoiceSaathi సమాధానం", repeat:"🔊 మళ్లీ వినండి", another:"మరో ప్రశ్న అడగండి", prompt:"మీరు చెప్పింది ఇదేనా?", welcome:"నమస్కారం! VoiceSaathi కి స్వాగతం. మీ భాషలో ఏదైనా అడగండి. నేను ఎలా సహాయం చేయగలను?", unclear:"మీ మాటలు స్పష్టంగా వినిపించలేదు. దయచేసి కొంచెం నిశ్శబ్ద ప్రదేశంలో మళ్లీ మాట్లాడండి.", offline:"ఇంటర్నెట్ కనెక్షన్ లేదు. కనెక్షన్ వచ్చిన తర్వాత మళ్లీ ప్రయత్నించండి."},
  "hi-IN": {ready:"सुनने के लिए तैयार", listening:"सुन रहा हूँ...", speak:"बोलने के लिए टैप करें", heard:"आपने कहा", yes:"हाँ, आगे बढ़ें", retry:"फिर कोशिश करें", answer:"VoiceSaathi का जवाब", repeat:"🔊 फिर सुनें", another:"एक और सवाल पूछें", prompt:"क्या आपने यही कहा?", welcome:"नमस्ते! VoiceSaathi में आपका स्वागत है। अपनी भाषा में सवाल पूछें। मैं आपकी कैसे मदद कर सकता हूँ?", unclear:"आपकी आवाज़ साफ़ सुनाई नहीं दी। कृपया शांत जगह पर फिर से बोलें।", offline:"इंटरनेट कनेक्शन नहीं है। कनेक्शन आने पर फिर कोशिश करें।"},
  "ta-IN": {ready:"கேட்கத் தயார்", listening:"கேட்கிறேன்...", speak:"பேச தட்டவும்", heard:"நீங்கள் சொன்னது", yes:"ஆம், தொடரவும்", retry:"மீண்டும் முயற்சிக்கவும்", answer:"VoiceSaathi பதில்", repeat:"🔊 மீண்டும் கேளுங்கள்", another:"மற்றொரு கேள்வி கேளுங்கள்", prompt:"நீங்கள் இதைத்தானே சொன்னீர்கள்?", welcome:"வணக்கம்! VoiceSaathi-க்கு வரவேற்கிறோம். உங்கள் மொழியில் கேள்வி கேளுங்கள். நான் எப்படி உதவலாம்?", unclear:"உங்கள் குரல் தெளிவாகக் கேட்கவில்லை. அமைதியான இடத்தில் மீண்டும் பேசுங்கள்.", offline:"இணைய இணைப்பு இல்லை. இணைப்பு கிடைத்ததும் மீண்டும் முயற்சிக்கவும்."},
  "kn-IN": {ready:"ಕೇಳಲು ಸಿದ್ಧವಾಗಿದೆ", listening:"ಕೇಳುತ್ತಿದ್ದೇನೆ...", speak:"ಮಾತನಾಡಲು ಟ್ಯಾಪ್ ಮಾಡಿ", heard:"ನೀವು ಹೇಳಿದ್ದು", yes:"ಹೌದು, ಮುಂದುವರಿಸಿ", retry:"ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ", answer:"VoiceSaathi ಉತ್ತರ", repeat:"🔊 ಮತ್ತೆ ಕೇಳಿ", another:"ಮತ್ತೊಂದು ಪ್ರಶ್ನೆ ಕೇಳಿ", prompt:"ನೀವು ಇದನ್ನೇ ಹೇಳಿದ್ದೀರಾ?", welcome:"ನಮಸ್ಕಾರ! VoiceSaathi ಗೆ ಸ್ವಾಗತ. ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಪ್ರಶ್ನೆ ಕೇಳಿ. ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?", unclear:"ನಿಮ್ಮ ಮಾತು ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಶಾಂತ ಸ್ಥಳದಲ್ಲಿ ಮತ್ತೆ ಮಾತನಾಡಿ.", offline:"ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವಿಲ್ಲ. ಸಂಪರ್ಕ ಬಂದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."},
  "en-IN": {ready:"Ready to listen", listening:"Listening...", speak:"Tap to speak", heard:"I heard", yes:"Yes, continue", retry:"Try again", answer:"VoiceSaathi says", repeat:"🔊 Repeat", another:"Ask another question", prompt:"Is this what you said?", welcome:"Namaskaram! Welcome to VoiceSaathi. Ask anything in your language. How can I help you today?", unclear:"I could not hear you clearly. Please speak again in a quieter place.", offline:"You are offline. Please reconnect and try again."}
};

function t(key){ return (messages[currentLang] || messages["en-IN"])[key] || messages["en-IN"][key] || key; }
function setStatus(text, listening=false){ $("statusText").textContent=text; $("statusDot").classList.toggle("listening",listening); micButton.classList.toggle("listening",listening); }
function speak(text){
  if(!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = currentLang;
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}
function updateLanguageUI(){
  currentLang=languageSelect.value;
  $("welcomeText").textContent=t("welcome");
  $("micLabel").textContent=t("speak");
  $("heardHeading").textContent=t("heard");
  $("confirmButton").textContent=t("yes");
  $("retryButton").textContent=t("retry");
  $("confirmPrompt").textContent=t("prompt");
  $("answerHeading").textContent=t("answer");
  $("repeatButton").textContent=t("repeat");
  $("anotherButton").textContent=t("another");
  setStatus(t("ready"));
}
languageSelect.addEventListener("change", updateLanguageUI);

function startListening(){
  $("errorMessage").hidden=true;
  if(!navigator.onLine){ showError(t("offline")); return; }
  if(!SpeechRecognition){ showError("Speech recognition is not supported in this browser. Try Google Chrome, or use the example question buttons for the demo."); return; }
  recognition = new SpeechRecognition();
  recognition.lang=currentLang;
  recognition.interimResults=false;
  recognition.maxAlternatives=3;
  recognition.continuous=false;
  recognition.onstart=()=>{ micButton.disabled=true; setStatus(t("listening"),true); };
  recognition.onresult=(event)=>{
    const result=event.results[0][0];
    currentTranscript=result.transcript.trim();
    $("transcriptText").textContent=currentTranscript;
    $("transcriptCard").hidden=false;
    $("answerCard").hidden=true;
    micButton.disabled=false;
    setStatus(t("ready"));
  };
  recognition.onerror=(event)=>{
    micButton.disabled=false; setStatus(t("ready"));
    const message=event.error==="not-allowed" ? "Microphone permission is blocked. Please allow microphone access in your browser settings." : t("unclear");
    showError(message);
  };
  recognition.onend=()=>{ micButton.disabled=false; if($("statusDot").classList.contains("listening")) setStatus(t("ready")); };
  try{ recognition.start(); }catch(e){ micButton.disabled=false; showError("Could not start the microphone. Please try again."); }
}
micButton.addEventListener("click",startListening);
$("retryButton").addEventListener("click",()=>{ $("transcriptCard").hidden=true; startListening(); });
$("confirmButton").addEventListener("click",()=>processQuestion(currentTranscript));
$("repeatButton").addEventListener("click",()=>speak(currentAnswer));
$("anotherButton").addEventListener("click",resetConversation);

function classify(text){
  const q=text.toLowerCase();
  if(/rain|weather|temperature|వర్ష|వాన|மழை|ಮಳೆ|बारिश|मौसम/.test(q)) return "weather";
  if(/price|market|rice|crop|పంట|ధర|బియ్యం|விலை|பயிர்|ಬೆಲೆ|ಬೆಳೆ|कीमत|फसल|धान/.test(q)) return "agriculture";
  if(/scheme|government|apply|eligib|పథక|ప్రభుత్వ|திட்டம்|அரசு|ಯೋಜನೆ|ಸರ್ಕಾರ|योजना|सरकार/.test(q)) return "schemes";
  return "general";
}
function makeAnswer(text){
  const type=classify(text);
  const answers={
    "te-IN":{
      weather:"ఇది డెమో సమాధానం. మీ గ్రామానికి సంబంధించిన ఖచ్చితమైన వాతావరణ సమాచారం కోసం అధికారిక వాతావరణ సేవను చూడండి. మీ గ్రామం పేరు చెబితే మరింత సహాయం చేయగలను.",
      agriculture:"ఇది నమూనా సమాచారం మాత్రమే. పంట ధరలు మార్కెట్ మరియు తేదీ ఆధారంగా మారుతాయి. అమ్మకానికి ముందు సమీప మార్కెట్ లేదా అధికారిక వ్యవసాయ మార్కెట్ ధరలను తనిఖీ చేయండి.",
      schemes:"ప్రభుత్వ పథకాల అర్హత వయస్సు, ఆదాయం, భూమి మరియు ఇతర వివరాలపై ఆధారపడి ఉంటుంది. తాజా వివరాల కోసం అధికారిక ప్రభుత్వ పోర్టల్ లేదా గ్రామ సచివాలయాన్ని సంప్రదించండి.",
      general:"మీ ప్రశ్నకు సహాయం చేయడానికి సిద్ధంగా ఉన్నాను. దయచేసి మీ ప్రశ్నను కొంచెం వివరంగా చెప్పండి."
    },
    "hi-IN":{
      weather:"यह डेमो जवाब है। अपने गाँव का सही मौसम जानने के लिए आधिकारिक मौसम सेवा देखें। आप अपने गाँव का नाम बता सकते हैं।",
      agriculture:"यह केवल नमूना जानकारी है। फसल की कीमतें मंडी और तारीख के अनुसार बदलती हैं। बेचने से पहले स्थानीय मंडी या आधिकारिक कृषि बाजार की कीमत जाँचें।",
      schemes:"सरकारी योजनाओं की पात्रता उम्र, आय, भूमि और अन्य जानकारी पर निर्भर करती है। ताज़ा जानकारी के लिए सरकारी पोर्टल या ग्राम कार्यालय से संपर्क करें।",
      general:"मैं आपकी मदद करने के लिए तैयार हूँ। कृपया अपना सवाल थोड़ा विस्तार से बताएं।"
    },
    "ta-IN":{
      weather:"இது ஒரு மாதிரி பதில். உங்கள் ஊரின் சரியான வானிலை தகவலுக்கு அதிகாரப்பூர்வ வானிலை சேவையைப் பார்க்கவும். உங்கள் ஊரின் பெயரைச் சொல்லலாம்.",
      agriculture:"இது மாதிரி தகவல் மட்டுமே. பயிர் விலைகள் சந்தை மற்றும் தேதியைப் பொறுத்து மாறும். விற்பதற்கு முன் உள்ளூர் சந்தை விலையைச் சரிபார்க்கவும்.",
      schemes:"அரசுத் திட்டத் தகுதி வயது, வருமானம், நிலம் போன்ற விவரங்களைப் பொறுத்தது. சமீபத்திய தகவலுக்கு அதிகாரப்பூர்வ அரசு தளத்தைப் பார்க்கவும்.",
      general:"உங்களுக்கு உதவ நான் தயாராக இருக்கிறேன். உங்கள் கேள்வியை இன்னும் கொஞ்சம் விளக்கமாகச் சொல்லுங்கள்."
    },
    "kn-IN":{
      weather:"ಇದು ಡೆಮೋ ಉತ್ತರ. ನಿಮ್ಮ ಗ್ರಾಮದ ನಿಖರ ಹವಾಮಾನಕ್ಕಾಗಿ ಅಧಿಕೃತ ಹವಾಮಾನ ಸೇವೆಯನ್ನು ಪರಿಶೀಲಿಸಿ. ನಿಮ್ಮ ಗ್ರಾಮದ ಹೆಸರನ್ನು ಹೇಳಬಹುದು.",
      agriculture:"ಇದು ಮಾದರಿ ಮಾಹಿತಿ ಮಾತ್ರ. ಬೆಳೆ ಬೆಲೆಗಳು ಮಾರುಕಟ್ಟೆ ಮತ್ತು ದಿನಾಂಕದ ಪ್ರಕಾರ ಬದಲಾಗುತ್ತವೆ. ಮಾರಾಟಕ್ಕೂ ಮೊದಲು ಸ್ಥಳೀಯ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಪರಿಶೀಲಿಸಿ.",
      schemes:"ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಅರ್ಹತೆ ವಯಸ್ಸು, ಆದಾಯ, ಭೂಮಿ ಮತ್ತು ಇತರ ವಿವರಗಳ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿದೆ. ಇತ್ತೀಚಿನ ಮಾಹಿತಿಗಾಗಿ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ತಾಣವನ್ನು ಪರಿಶೀಲಿಸಿ.",
      general:"ನಿಮಗೆ ಸಹಾಯ ಮಾಡಲು ನಾನು ಸಿದ್ಧನಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಸ್ವಲ್ಪ ವಿವರವಾಗಿ ಹೇಳಿ."
    },
    "en-IN":{
      weather:"This is a demo response. For accurate weather in your village, check an official weather service. Tell me your village name and I can help you identify what information to look for.",
      agriculture:"This is sample guidance only. Crop prices change by market and date. Before selling, check the nearest market or an official agricultural market-price service.",
      schemes:"Eligibility for government schemes depends on details such as age, income, land and location. Check the official government portal or local village office for current requirements.",
      general:"I am ready to help. Please tell me a little more about what you need."
    }
  };
  return (answers[currentLang]||answers["en-IN"])[type];
}
function processQuestion(question){
  currentTranscript=question;
  currentAnswer=makeAnswer(question);
  $("transcriptCard").hidden=true;
  $("answerCard").hidden=false;
  $("answerText").textContent=currentAnswer;
  setStatus(t("ready"));
  speak(currentAnswer);
  saveHistory(question,currentAnswer);
}
function resetConversation(){
  $("transcriptCard").hidden=true;$("answerCard").hidden=true;$("errorMessage").hidden=true;
  currentTranscript="";currentAnswer="";setStatus(t("ready"));
}
function showError(message){$("errorMessage").textContent=message;$("errorMessage").hidden=false;}
function saveHistory(question,answer){
  let history=JSON.parse(localStorage.getItem("voicesaathi-history")||"[]");
  history.unshift({question,answer,lang:currentLang,date:new Date().toLocaleString()});
  history=history.slice(0,8);
  localStorage.setItem("voicesaathi-history",JSON.stringify(history));
  renderHistory();
}
function renderHistory(){
  const history=JSON.parse(localStorage.getItem("voicesaathi-history")||"[]");
  const list=$("historyList");list.innerHTML="";
  if(!history.length){list.innerHTML='<p class="small-note">Your recent questions will appear here.</p>';return;}
  history.forEach((item)=>{
    const div=document.createElement("div");div.className="history-item";
    const strong=document.createElement("strong");strong.textContent=item.question;
    const p=document.createElement("p");p.textContent=item.answer;
    const btn=document.createElement("button");btn.textContent="▶ Replay answer";btn.addEventListener("click",()=>{currentLang=item.lang;languageSelect.value=item.lang;updateLanguageUI();currentAnswer=item.answer;speak(item.answer);});
    div.append(strong,p,btn);list.append(div);
  });
}
$("clearHistory").addEventListener("click",()=>{localStorage.removeItem("voicesaathi-history");renderHistory();});
document.querySelectorAll(".example-chip").forEach(button=>button.addEventListener("click",()=>processQuestion(button.dataset.question)));
window.addEventListener("offline",()=>showError(t("offline")));
window.addEventListener("online",()=>{$("errorMessage").hidden=true;});
updateLanguageUI();renderHistory();
