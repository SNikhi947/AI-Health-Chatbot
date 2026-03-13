const chatWindow = document.getElementById('chatWindow');
const userInput = document.getElementById('userInput');
const rateInput = document.getElementById('rate');
const voiceSelect = document.getElementById('voiceSelect');
const stopAllBtn = document.getElementById('stopAllBtn');
const micBtn = document.getElementById('micBtn');
const appLang = document.getElementById('appLang'); 

const synth = window.speechSynthesis;
let voices = [];

// 1. VOICE LOADING
function populateVoices() {
    voices = synth.getVoices();
    voiceSelect.innerHTML = '';
    const defaultOption = document.createElement('option');
    defaultOption.textContent = 'Auto-Detect';
    voiceSelect.appendChild(defaultOption);
    
    voices.forEach((voice) => {
        const option = document.createElement('option');
        option.textContent = `${voice.name} (${voice.lang})`;
        option.setAttribute('data-lang', voice.lang);
        option.setAttribute('data-name', voice.name);
        voiceSelect.appendChild(option);
    });
}
populateVoices();
if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = populateVoices;
}

// 2. SMART SPEAKING
function speakText(button) {
    synth.cancel();

    const wrapper = button.closest('.content-wrapper');
    const bubble = wrapper.querySelector('.bubble');
    if (!bubble) return;
    
    const textToRead = bubble.innerText;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = rateInput.value || 1;
    
    const currentLang = appLang.value; 
    
    if (currentLang === 'Kannada') {
        utterance.lang = 'kn-IN'; 
    } else if (currentLang === 'Telugu') {
        utterance.lang = 'te-IN'; 
    } else {
        utterance.lang = 'en-US';
    }

    const selectedOption = voiceSelect.selectedOptions[0];
    if (selectedOption && selectedOption.getAttribute('data-name')) {
        const selectedName = selectedOption.getAttribute('data-name');
        const selectedVoice = voices.find(v => v.name === selectedName);
        if (selectedVoice) utterance.voice = selectedVoice;
    }

    synth.speak(utterance);
    
    const originalContent = button.innerHTML;
    button.innerHTML = '<i class="fa-solid fa-volume-high"></i> Speaking...';
    button.classList.add('active');

    utterance.onend = () => { button.innerHTML = originalContent; button.classList.remove('active'); };
    utterance.onerror = () => { button.innerHTML = originalContent; button.classList.remove('active'); };
}

if (stopAllBtn) stopAllBtn.addEventListener('click', () => synth.cancel());

// 3. SEND MESSAGE
async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    const selectedLanguage = appLang.value;

    addMessage(text, 'user');
    userInput.value = '';
    
    // --- SHOW THINKING ANIMATION ---
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loading';
    loadingDiv.className = 'message bot-message';
    // Matches the CSS structure exactly
    loadingDiv.innerHTML = `
        <div class="avatar"><i class="fa-solid fa-user-doctor"></i></div>
        <div class="content-wrapper">
             <!-- Note: No bubble class here to avoid double padding with typing-indicator -->
             <div class="typing-indicator">
                <span></span><span></span><span></span>
             </div>
        </div>`;
    chatWindow.appendChild(loadingDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;

    try {
        const response = await fetch('http://127.0.0.1:8000/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                message: text,
                language: selectedLanguage 
            })
        });

        const data = await response.json();
        
        const loader = document.getElementById('loading');
        if(loader) loader.remove();
        
        addMessage(data.reply, 'bot');

    } catch (error) {
        const loader = document.getElementById('loading');
        if(loader) loader.remove();
        addMessage("Server Error. Is backend running?", 'bot');
    }
}

// 4. CHAT UI HELPERS
function addMessage(text, sender) {
    const div = document.createElement('div');
    div.classList.add('message', `${sender}-message`);
    const icon = sender === 'user' ? 'fa-user' : 'fa-user-doctor';
    
    let controlsHTML = '';
    if (sender === 'bot') {
        controlsHTML = `<div class="msg-controls"><button class="play-btn" onclick="speakText(this)"><i class="fa-solid fa-volume-high"></i> Listen</button></div>`;
    }

    div.innerHTML = `<div class="avatar"><i class="fa-solid ${icon}"></i></div><div class="content-wrapper"><div class="bubble">${formatText(text)}</div>${controlsHTML}</div>`;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function formatText(text) {
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/(\d+)\.\s/g, '<br><strong>$1.</strong> ').replace(/\n/g, '<br>');
}

userInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });
function clearChat() { chatWindow.innerHTML = ''; }

// 5. MIC BUTTON LOGIC (Fixed)
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US'; 
    
    recognition.onstart = () => {
        // Matches CSS: .mic-btn.listening
        micBtn.classList.add('listening');
        userInput.placeholder = "Listening...";
    };

    recognition.onend = () => {
        micBtn.classList.remove('listening');
        userInput.placeholder = "Type here...";
    };

    recognition.onresult = (e) => { 
        userInput.value = e.results[0][0].transcript; 
        setTimeout(sendMessage, 600); 
    };
    
    micBtn.onclick = () => recognition.start();
} else { 
    micBtn.style.display = 'none'; 
}

function findNearby(type) {
    const locationName = "Dr. T. Thimmaiah Institute of Technology, Oorgaum, Kolar Gold Fields";
    const query = `${type} near ${locationName}`;
    window.open(`https://www.google.com/maps/search/${encodeURIComponent(query)}`, '_blank');
}

function calculateBMI() {
    const w = parseFloat(document.getElementById('bmiWeight').value);
    const h = parseFloat(document.getElementById('bmiHeight').value);
    const r = document.getElementById('bmiResult');
    if(!w || !h) { r.innerText = "Enter details"; return; }
    const bmi = (w / ((h/100)*(h/100))).toFixed(1);
    r.innerText = `BMI: ${bmi}`;
    r.style.color = bmi < 18.5 || bmi > 25 ? '#e67e22' : '#27ae60';
}

async function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const element = document.getElementById('chatWindow');
    const canvas = await html2canvas(element, { scale: 2, backgroundColor: "#ffffff", useCORS: true });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = 210;
    const pdfHeight = 297;
    
    pdf.setFontSize(18);
    pdf.setTextColor(0, 150, 136); 
    pdf.text("HealthGuard Consultation Report", 15, 15);
    pdf.setFontSize(10);
    pdf.setTextColor(100);
    pdf.text(`Date: ${new Date().toLocaleString()}`, 15, 22);
    pdf.setLineWidth(0.5);
    pdf.line(15, 25, 195, 25);

    const imgProps = pdf.getImageProperties(imgData);
    const imgHeight = (imgProps.height * (pdfWidth - 20)) / imgProps.width;
    
    let heightLeft = imgHeight;
    let position = 30;

    pdf.addImage(imgData, 'PNG', 10, position, pdfWidth - 20, imgHeight);
    heightLeft -= (pdfHeight - 30);

    while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 10, position - 30, pdfWidth - 20, imgHeight);
        heightLeft -= pdfHeight;
    }

    pdf.save('Health_Report.pdf');
}