const modules = [
  ['Сети, коммутация и маршрутизация + AI', 'Модель OSI, Ethernet, IP-сети, коммутация, маршрутизация и корпоративные сети.'],
  ['Администрирование Linux + AI', 'Базовый и профессиональный курсы администрирования Linux.'],
  ['Безопасность систем и приложений + AI', 'Сетевая безопасность, защита Windows Server, Linux и приложений.'],
  ['Администрирование Windows Server 2025 + AI', 'Сетевые сервисы, Active Directory и групповые политики.'],
  ['Bash, Python, виртуализация и контейнеризация', 'Bash-скриптинг, Python для администрирования систем, VMware и Microsoft.'],
  ['Облачные технологии, DevOps и безопасность + AI', 'AWS, GitHub, Docker, Prometheus, Grafana и облачная безопасность.']
];
const faq = [
['Как понять, подходит ли мне профессия киберспециалиста?','Запишитесь на консультацию и предложим вам пробный урок, после которого вы четко поймете, подходит ли вам эта сфера.'],
['Какой документ/сертификат я получу после окончания Академии?','Диплом Академии ШАГ на двух языках: русском и английском, а также вы получите сертификаты от Cisco и AWS в случае сдачи на сертификацию.'],
['Хватит ли полученных знаний для дальнейшего трудоустройства?','Во время курса мы разбираем практические кейсы и формируем портфолио, ориентированное на работодателей, а также готовим вас к предстоящему собеседованию.'],
['Можно ли совмещать обучение с текущей работой или обучением в ВУЗе?','Наши курсы имеют гибкий формат, что позволяет совмещать их с вашим привычным графиком. Вы можете учиться офлайн, выбирая удобное для себя время и темп усвоения материала.'],
['Как оплатить курс?','Оплата проводится после заключения договора']
];
function renderAccordion(target, items, numbered) {
  const root = document.getElementById(target);
  items.forEach(([title, body], i) => {
    const detail = document.createElement('details');
    const summary = document.createElement('summary');
    if (numbered) { const n = document.createElement('span'); n.className = 'module-number'; n.textContent = String(i + 1).padStart(2,'0'); summary.append(n); }
    const text = document.createElement('span'); text.textContent = title; summary.append(text);
    const symbol = document.createElement('span'); symbol.className = 'disclosure'; symbol.textContent = '+'; symbol.setAttribute('aria-hidden','true'); summary.append(symbol);
    const content = document.createElement('p'); content.className = 'detail-body'; content.textContent = body;
    detail.append(summary, content); root.append(detail);
  });
}
renderAccordion('modules', modules, true);
renderAccordion('questions', faq, false);
const technologies = [
  ['VLAN', 'network-color'], ['Linux', 'linux-color'], ['Kali Linux', 'kalilinux-color'],
  ['Wireshark', 'wireshark-color'], ['SQL', 'database-color'],
  ['Nmap', 'https://nmap.org/images/nmap-logo-256x256.png'],
  ['Metasploit', 'metasploit-color'], ['VPN', 'shield-check-color'], ['DNS', 'globe-color'],
  ['DHCP', 'server-color'], ['Burp Suite', 'burpsuite-color'], ['SIEM', 'shield-check-color'],
  ['ChatGPT', 'openai-color'], ['Claude', 'claude-color'], ['AWS', 'aws-color'], ['Bash', 'gnubash-color'],
  ['Python', 'python-color'], ['TCP/IP', 'network-color'], ['AI-ассистенты исследователя', 'bot-color'],
  ['Разработка собственных AI-агентов защиты', 'bot-color']
];
technologies.forEach(([text, icon]) => {
  const tag = document.createElement('div');
  tag.className = 'technology-tag';
  const logo = document.createElement('img');
  logo.src = icon.startsWith('https:') ? icon : `assets/logos/${icon}.svg`;
  logo.alt = '';
  logo.width = 26;
  logo.height = 26;
  logo.loading = 'lazy';
  const label = document.createElement('span');
  label.textContent = text;
  tag.append(logo, label);
  document.getElementById('technologies').append(tag);
});
document.querySelectorAll('input[type="tel"]').forEach(input => {
  input.addEventListener('input', event => {
    if (event.inputType === 'deleteContentBackward' || event.inputType === 'deleteContentForward') return;
    let digits = input.value.replace(/\D/g,'');
    if (digits.startsWith('998')) digits = digits.slice(3);
    digits = digits.slice(0,9);
    if (!digits) {input.value='';return;}
    let value='+998 ('+digits.slice(0,2);
    if (digits.length>=2) value+=') ';
    if (digits.length>2) value+=digits.slice(2,5);
    if (digits.length>5) value+='-'+digits.slice(5,7);
    if (digits.length>7) value+='-'+digits.slice(7,9);
    input.value=value;
  });
});
document.querySelectorAll('.lead-form').forEach(form => {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const status=form.querySelector('.form-status');
    status.textContent='Отправка заявок пока не подключена.';
    status.hidden=false;
  });
});
