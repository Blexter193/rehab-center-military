// main.js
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

    // 2. Логіка пошуку та фільтрації для таблиці порівняння
    const searchInput = document.getElementById('search-input');
    const regionFilter = document.getElementById('region-filter');
    const typeFilter = document.getElementById('type-filter');
    const tableBody = document.getElementById('table-body');

    if (searchInput && tableBody && regionFilter && typeFilter) {
        const rows = tableBody.getElementsByTagName('tr');

        function filterTable() {
            const searchTerm = searchInput.value.toLowerCase();
            const selectedRegion = regionFilter.value;
            const selectedType = typeFilter.value;
            
            for (let i = 0; i < rows.length; i++) {
                const row = rows[i];
                const nameCell = row.getElementsByTagName('td')[0];
                const rowRegion = row.getAttribute('data-region');
                const rowType = row.getAttribute('data-type');
                
                if (nameCell) {
                    const textValue = nameCell.textContent || nameCell.innerText;
                    
                    const matchesSearch = textValue.toLowerCase().includes(searchTerm);
                    const matchesRegion = selectedRegion === 'all' || rowRegion === selectedRegion;
                    const matchesType = selectedType === 'all' || rowType === selectedType;

                    if (matchesSearch && matchesRegion && matchesType) {
                        row.style.display = "";
                    } else {
                        row.style.display = "none";
                    }
                }
            }
        }

        searchInput.addEventListener('keyup', filterTable);
        regionFilter.addEventListener('change', filterTable);
        typeFilter.addEventListener('change', filterTable);
    }

    // 3. Логіка модального вікна (Деталі)
    const modal = document.getElementById('details-modal');
    if (modal) {
        const closeBtn = document.querySelector('.close-modal');
        const modalTitle = document.getElementById('modal-title');
        const modalDesc = document.getElementById('modal-desc');
        const modalLink = document.getElementById('modal-link');
        
        // Дані про центри
        const centersData = {
            'superhumans': {
                title: 'Superhumans Center',
                desc: 'Сучасна клініка протезування, реконструктивної хірургії та реабілітації. Вони забезпечують індивідуальний підхід, створення біонічних протезів та психологічну підтримку. Всі послуги для військових безкоштовні.',
                link: 'https://superhumans.com/'
            },
            'unbroken': {
                title: 'Незламні (Unbroken)',
                desc: 'Національний реабілітаційний центр, що працює на базі Першого медичного об\'єднання Львова. Вони виконують складні операції, виготовляють протези та забезпечують комплексну фізичну та психологічну реабілітацію.',
                link: 'https://unbroken.org.ua/'
            },
            'lisova': {
                title: 'Лісова Поляна',
                desc: 'Державний центр психічного здоров\'я та реабілітації ветеранів. Спеціалізуються на лікуванні наслідків контузій, ПТСР та психологічних травм за допомогою доказових методів терапії.',
                link: 'https://www.lisovapoliana.com.ua/'
            },
            'shlyah': {
                title: 'Реабілітаційний центр "Шлях додому"',
                desc: 'Громадська ініціатива, що допомагає ветеранам адаптуватися до цивільного життя. Проводять групи підтримки, допомагають з навчанням та пошуком роботи.',
                link: 'https://veteranhub.com.ua/'
            }
        };

        // Відкриття модалки
        const detailButtons = document.querySelectorAll('.btn-details');
        detailButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const centerId = this.getAttribute('data-id');
                const data = centersData[centerId];
                
                if (data) {
                    modalTitle.textContent = data.title;
                    modalDesc.textContent = data.desc;
                    modalLink.href = data.link;
                    modal.style.display = 'block';
                }
            });
        });

        // Закриття модалки
        if (closeBtn) {
            closeBtn.onclick = function() {
                modal.style.display = 'none';
            }
        }
        window.onclick = function(event) {
            if (event.target == modal) {
                modal.style.display = 'none';
            }
        }
    }
});
