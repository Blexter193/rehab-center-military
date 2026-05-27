// js/chatbot.js

document.addEventListener('DOMContentLoaded', () => {
    const messagesContainer = document.getElementById('chat-messages');
    const optionsContainer = document.getElementById('chat-options');

    // База даних
    const database = [
        { id: 'superhumans', title: 'Superhumans Center', type: 'physical', specific: ['prosthetics', 'rehab'], region: ['lviv', 'any'], desc: 'Спеціалізована клініка протезування. Безкоштовно.', link: 'https://superhumans.com/' },
        { id: 'unbroken', title: 'Незламні (Unbroken)', type: 'physical', specific: ['prosthetics', 'rehab', 'neuro'], region: ['lviv', 'any'], desc: 'Національний реабілітаційний центр. Комплексна реабілітація.', link: 'https://unbroken.org.ua/' },
        { id: 'nextstep', title: 'NextStep Ukraine', type: 'physical', specific: ['neuro', 'rehab'], region: ['kyiv', 'any'], desc: 'Спеціалізований центр нейрореабілітації.', link: 'https://rsukraine.org.ua/next-step-ukraine/' },
        { id: 'lisova', title: 'Лісова Поляна', type: 'psycho', specific: ['ptsd', 'individual'], region: ['kyiv', 'any'], desc: 'Лікування наслідків контузій та ПТСР.', link: 'https://www.lisovapoliana.com.ua/' },
        { id: 'veteranhub', title: 'Veteran Hub', type: 'psycho', specific: ['group', 'individual'], region: ['kyiv', 'any'], desc: 'Групи підтримки та психологічні консультації.', link: 'https://veteranhub.com.ua/' },
        { id: 'legal100', title: 'ГО "Юридична Сотня"', type: 'social', specific: ['ubd'], region: ['any', 'kyiv', 'lviv', 'dnipro'], desc: 'Правова допомога, пільги, оформлення УБД.', link: 'https://legal100.org.ua/' },
        { id: 'veteranfund', title: 'Український ветеранський фонд', type: 'social', specific: ['business', 'work'], region: ['any', 'kyiv'], desc: 'Фінансування ветеранського бізнесу, юридичні консультації.', link: 'https://veteranfund.com.ua/' }
    ];

    let userAnswers = {};

    function addMessage(text, isBot = true, isHTML = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-message ${isBot ? 'bot-message' : 'user-message'}`;
        
        const bubble = document.createElement('div');
        bubble.className = 'message-bubble';
        
        if (isHTML) {
            bubble.innerHTML = text;
        } else {
            bubble.textContent = text;
        }
        
        msgDiv.appendChild(bubble);
        messagesContainer.appendChild(msgDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function showOptions(options, callback) {
        optionsContainer.innerHTML = '';
        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'chat-option-btn';
            btn.textContent = opt.label;
            btn.onclick = () => {
                addMessage(opt.label, false);
                optionsContainer.innerHTML = '';
                
                // Typing animation
                const typingMsg = document.createElement('div');
                typingMsg.className = 'chat-message bot-message typing-indicator';
                typingMsg.innerHTML = '<div class="message-bubble"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>';
                messagesContainer.appendChild(typingMsg);
                messagesContainer.scrollTop = messagesContainer.scrollHeight;

                setTimeout(() => {
                    typingMsg.remove();
                    callback(opt.value);
                }, 1200);
            };
            optionsContainer.appendChild(btn);
        });
    }

    function startChat() {
        const userName = localStorage.getItem('currentUser') || 'друже';
        setTimeout(() => {
            addMessage(`Вітаю, ${userName}! Я ваш віртуальний асистент. Я тут, щоб допомогти вам знайти потрібний центр або фахівця.`);
            setTimeout(() => {
                addMessage(`Що вас турбує найбільше зараз?`);
                showOptions([
                    { value: 'physical', label: 'Фізична травма, поранення' },
                    { value: 'psycho', label: 'Емоційний стан, стрес, ПТСР' },
                    { value: 'social', label: 'Юридичні або соціальні питання' }
                ], handleMainNeed);
            }, 800);
        }, 500);
    }

    function handleMainNeed(val) {
        userAnswers.main_need = val;
        addMessage(`Зрозумів. Уточніть, будь ласка, яка саме допомога потрібна?`);
        
        let opts = [];
        if (val === 'physical') {
            opts = [
                { value: 'prosthetics', label: 'Протезування' },
                { value: 'rehab', label: 'Загальна фізична реабілітація' },
                { value: 'neuro', label: 'Нейрореабілітація' }
            ];
        } else if (val === 'psycho') {
            opts = [
                { value: 'ptsd', label: 'Лікування ПТСР' },
                { value: 'group', label: 'Групи підтримки' },
                { value: 'individual', label: 'Індивідуальна терапія' }
            ];
        } else {
            opts = [
                { value: 'ubd', label: 'Отримання статусу УБД' },
                { value: 'work', label: 'Пошук роботи' },
                { value: 'business', label: 'Власний бізнес' }
            ];
        }
        showOptions(opts, handleSpecificNeed);
    }

    function handleSpecificNeed(val) {
        userAnswers.specific_need = val;
        addMessage(`В якому регіоні вам зручно отримати допомогу?`);
        showOptions([
            { value: 'kyiv', label: 'Київ' },
            { value: 'lviv', label: 'Львів' },
            { value: 'dnipro', label: 'Дніпро' },
            { value: 'any', label: 'Будь-який (або онлайн)' }
        ], showResults);
    }

    function showResults(val) {
        userAnswers.region = val;
        
        let matched = database.filter(item => {
            const matchType = item.type === userAnswers.main_need;
            const matchSpecific = item.specific.includes(userAnswers.specific_need);
            const matchRegion = item.region.includes(userAnswers.region) || item.region.includes('any') || userAnswers.region === 'any';
            return matchType && matchSpecific && matchRegion;
        });

        if (matched.length === 0) {
            matched = database.filter(item => item.type === userAnswers.main_need);
        }

        addMessage(`Ось що я зміг знайти для вас, на основі ваших відповідей:`);
        
        setTimeout(() => {
            let htmlContent = `<div style="display:flex; flex-direction:column; gap:16px;">`;
            matched.slice(0, 3).forEach(item => {
                htmlContent += `
                    <div style="background:var(--bg-surface); padding:16px; border-radius:12px; border:1px solid var(--border);">
                        <h4 style="margin-bottom:8px; color:var(--primary); font-size:1.1rem;">${item.title}</h4>
                        <p style="font-size:0.9rem; margin-bottom:12px; color:var(--text-body);">${item.desc}</p>
                        <a href="${item.link}" target="_blank" style="display:inline-block; padding:8px 16px; background:var(--bg-surface-hover); border-radius:6px; font-size:0.85rem; border:1px solid var(--primary); color:white; text-decoration:none; text-align:center; width:100%; box-sizing:border-box;">Перейти на сайт</a>
                    </div>
                `;
            });
            htmlContent += `</div>`;
            
            addMessage(htmlContent, true, true);
            
            setTimeout(() => {
                showOptions([
                    { value: 'restart', label: 'Почати нове опитування' }
                ], () => {
                    messagesContainer.innerHTML = '';
                    startChat();
                });
            }, 1000);
        }, 800);
    }

    startChat();
});
