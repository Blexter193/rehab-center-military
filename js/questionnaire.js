// js/questionnaire.js

document.addEventListener('DOMContentLoaded', () => {
    // 1. Скрол ефект для Navbar
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            navbar.style.background = 'rgba(15, 23, 42, 0.95)';
            navbar.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.5)';
        } else {
            navbar.style.background = 'rgba(15, 23, 42, 0.8)';
            navbar.style.boxShadow = 'none';
        }
    });

    // 2. Логіка опитувальника
    const questionContainer = document.getElementById('question-container');
    const resultsContainer = document.getElementById('results-container');
    const progressBar = document.getElementById('progress-bar');

    let currentStepIndex = 0;
    const userAnswers = {};

    const questions = [
        {
            id: 'main_need',
            question: 'Що вас турбує найбільше зараз?',
            options: [
                { value: 'physical', label: 'Фізична травма, наслідки поранень', icon: '🩺' },
                { value: 'psycho', label: 'Емоційний стан, стрес, ПТСР', icon: '🧠' },
                { value: 'social', label: 'Юридичні або соціальні питання', icon: '🤝' }
            ]
        },
        {
            id: 'specific_need',
            question: 'Уточніть, будь ласка, яка саме допомога потрібна?',
            // Динамічні опції залежно від попередньої відповіді
            getOptions: (answers) => {
                if (answers.main_need === 'physical') {
                    return [
                        { value: 'prosthetics', label: 'Протезування' },
                        { value: 'rehab', label: 'Загальна фізична реабілітація' },
                        { value: 'neuro', label: 'Нейрореабілітація' }
                    ];
                } else if (answers.main_need === 'psycho') {
                    return [
                        { value: 'ptsd', label: 'Лікування ПТСР та контузій' },
                        { value: 'group', label: 'Групи підтримки (побратими)' },
                        { value: 'individual', label: 'Індивідуальна терапія' }
                    ];
                } else {
                    return [
                        { value: 'ubd', label: 'Отримання статусу УБД, пільги' },
                        { value: 'work', label: 'Пошук роботи, перекваліфікація' },
                        { value: 'business', label: 'Створення власного бізнесу' }
                    ];
                }
            }
        },
        {
            id: 'region',
            question: 'В якому регіоні вам зручно отримати допомогу?',
            options: [
                { value: 'kyiv', label: 'Київ та область' },
                { value: 'lviv', label: 'Львів та Західна Україна' },
                { value: 'dnipro', label: 'Дніпро та область' },
                { value: 'any', label: 'Будь-який регіон (або онлайн)' }
            ]
        }
    ];

    // База даних центрів для рекомендацій
    const database = [
        {
            id: 'superhumans',
            title: 'Superhumans Center',
            type: 'physical',
            specific: ['prosthetics', 'rehab'],
            region: ['lviv', 'any'],
            desc: 'Спеціалізована клініка протезування та реконструктивної хірургії. Повністю безкоштовно.',
            link: 'https://superhumans.com/'
        },
        {
            id: 'unbroken',
            title: 'Незламні (Unbroken)',
            type: 'physical',
            specific: ['prosthetics', 'rehab', 'neuro'],
            region: ['lviv', 'any'],
            desc: 'Національний реабілітаційний центр. Забезпечують комплексну фізичну та психологічну реабілітацію.',
            link: 'https://unbroken.org.ua/'
        },
        {
            id: 'nextstep',
            title: 'NextStep Ukraine',
            type: 'physical',
            specific: ['neuro', 'rehab'],
            region: ['kyiv', 'any'],
            desc: 'Центр нейрореабілітації. Допомагає при травмах спинного мозку та ЦНС.',
            link: 'https://rsukraine.org.ua/next-step-ukraine/'
        },
        {
            id: 'lisova',
            title: 'Лісова Поляна',
            type: 'psycho',
            specific: ['ptsd', 'individual'],
            region: ['kyiv', 'any'],
            desc: 'Державний центр психічного здоров\'я. Доказові методи лікування ПТСР та наслідків контузій.',
            link: 'https://www.lisovapoliana.com.ua/'
        },
        {
            id: 'veteranhub',
            title: 'Veteran Hub',
            type: 'psycho',
            specific: ['group', 'individual'],
            region: ['kyiv', 'any'],
            desc: 'Мережа центрів підтримки. Пропонують групи підтримки та безкоштовні консультації психологів.',
            link: 'https://veteranhub.com.ua/'
        },
        {
            id: 'legal100',
            title: 'ГО "Юридична Сотня"',
            type: 'social',
            specific: ['ubd'],
            region: ['any', 'kyiv', 'lviv', 'dnipro'],
            desc: 'Безкоштовна правова допомога. Консультації щодо пільг, УБД та виплат. Гаряча лінія 0 800 308 100.',
            link: 'https://legal100.org.ua/'
        },
        {
            id: 'veteranfund',
            title: 'Український ветеранський фонд',
            type: 'social',
            specific: ['business', 'work'],
            region: ['any', 'kyiv'],
            desc: 'Фінансування та підтримка ветеранського бізнесу, юридичні консультації для підприємців.',
            link: 'https://veteranfund.com.ua/'
        }
    ];

    function renderStep() {
        questionContainer.innerHTML = '';
        
        if (currentStepIndex >= questions.length) {
            showResults();
            return;
        }

        const q = questions[currentStepIndex];
        const progress = ((currentStepIndex + 1) / questions.length) * 100;
        progressBar.style.width = `${progress}%`;

        const title = document.createElement('h2');
        title.className = 'wizard-title';
        title.textContent = q.question;
        questionContainer.appendChild(title);

        const optionsGrid = document.createElement('div');
        optionsGrid.className = 'wizard-options';

        const options = q.options || q.getOptions(userAnswers);

        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'wizard-option-btn';
            btn.innerHTML = `${opt.icon ? `<span class="opt-icon">${opt.icon}</span>` : ''} <span>${opt.label}</span>`;
            
            btn.onclick = () => {
                userAnswers[q.id] = opt.value;
                currentStepIndex++;
                
                // Анімація переходу
                questionContainer.style.opacity = 0;
                setTimeout(() => {
                    renderStep();
                    questionContainer.style.opacity = 1;
                }, 300);
            };
            optionsGrid.appendChild(btn);
        });

        questionContainer.appendChild(optionsGrid);
    }

    function showResults() {
        questionContainer.style.display = 'none';
        resultsContainer.style.display = 'block';
        progressBar.parentElement.style.display = 'none';

        // Логіка підбору
        let matched = database.filter(item => {
            const matchType = item.type === userAnswers.main_need;
            const matchSpecific = item.specific.includes(userAnswers.specific_need);
            const matchRegion = item.region.includes(userAnswers.region) || item.region.includes('any') || userAnswers.region === 'any';
            return matchType && matchSpecific && matchRegion;
        });

        // Якщо за точними критеріями нічого не знайдено, пом'якшуємо пошук
        if (matched.length === 0) {
            matched = database.filter(item => item.type === userAnswers.main_need);
        }

        const title = document.createElement('h2');
        title.className = 'wizard-title mb-sm';
        title.textContent = 'Ось що ми можемо порекомендувати:';
        resultsContainer.appendChild(title);

        const subtitle = document.createElement('p');
        subtitle.className = 'text-muted mb-lg text-center';
        subtitle.textContent = 'Ми підібрали ці ресурси на основі ваших відповідей. Зв\'яжіться з ними безпосередньо для отримання допомоги.';
        resultsContainer.appendChild(subtitle);

        const grid = document.createElement('div');
        grid.className = 'cards-grid';

        matched.slice(0, 3).forEach(item => { // Показуємо макс 3 результати
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h3 style="margin-top:0">${item.title}</h3>
                <p class="text-sm text-muted mb-sm">${item.desc}</p>
                <a href="${item.link}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm mt-sm" style="display:block; text-align:center;">Отримати консультацію / Перейти на сайт</a>
            `;
            grid.appendChild(card);
        });

        resultsContainer.appendChild(grid);

        const restartBtn = document.createElement('button');
        restartBtn.className = 'btn btn-outline mt-lg';
        restartBtn.textContent = 'Пройти опитування ще раз';
        restartBtn.style.display = 'block';
        restartBtn.style.margin = '40px auto 0';
        restartBtn.onclick = () => {
            currentStepIndex = 0;
            resultsContainer.innerHTML = '';
            resultsContainer.style.display = 'none';
            questionContainer.style.display = 'block';
            progressBar.parentElement.style.display = 'block';
            renderStep();
        };
        resultsContainer.appendChild(restartBtn);
    }

    if (questionContainer) {
        renderStep();
    }
});
