/* ЛР №9 — клиентская валидация и интерактивность
   Стиль и верстка сохранены из Лаб6. Этот файл добавляет:
   - JS-валидацию для формы "Заказ услуги" (без встроенной валидации браузера);
   - обработку формы "Обратный звонок" с HTML5-валидацией;
   - вывод данных/alert/localStorage;
   - два простых визуальных эффекта.
*/

// --------- Утилиты ---------
function $(selector, root=document){ return root.querySelector(selector); }
function $all(selector, root=document){ return Array.from(root.querySelectorAll(selector)); }

// --------- Форма "Заказ услуги" (JS-валидация) ---------
const orderForm = $('#orderServiceForm');
const orderResult = $('#orderServiceResult');

if (orderForm){
  const rules = {
    name: v => v.trim().length >= 2 || 'Имя должно быть не короче 2 символов.',
    email: v => /^\S+@\S+\.\S{2,}$/.test(v) || 'Введите корректный e-mail.',
    phone: v => /^\+?\d[\d\s\-\(\)]{9,}$/.test(v) || 'Введите телефон в формате +7 999 123-45-67.',
    service: v => v.trim().length > 0 || 'Пожалуйста, выберите услугу.',
    comment: v => v.length <= 500 || 'Комментарий не длиннее 500 символов.'
  };

  function validateField(input){
    const name = input.name;
    const value = input.value || '';
    if(!rules[name]) return true;
    const res = rules[name](value);
    // Выводим текст ошибки под полем (создаем <small> при необходимости)
    let hint = input.nextElementSibling;
    const isTextAreaOrSelect = input.tagName === 'SELECT' || input.tagName === 'TEXTAREA';
    // если после поля нет small (или есть другой элемент), создадим dedicated small
    if(!hint || hint.tagName.toLowerCase() !== 'small'){
      hint = document.createElement('small');
      hint.className = 'input-error';
      input.insertAdjacentElement('afterend', hint);
    }
    if(res !== true){
      hint.textContent = res;
      input.setAttribute('aria-invalid', 'true');
      return false;
    }else{
      hint.textContent = '';
      input.removeAttribute('aria-invalid');
      return true;
    }
  }

  orderForm.addEventListener('input', (e)=>{
    if(e.target.matches('input, select, textarea')) validateField(e.target);
  });

  orderForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const fields = $all('input, select, textarea', orderForm);
    let ok = true;
    for(const f of fields){ ok = validateField(f) && ok; }
    if(!ok) return;

    const data = Object.fromEntries(new FormData(orderForm).entries());

    // Вывод под формой
    orderResult.innerHTML = `
      <div class="form-result">
        <h4>Данные заявки</h4>
        <ul>
          <li><b>Имя:</b> ${data.name}</li>
          <li><b>E-mail:</b> ${data.email}</li>
          <li><b>Телефон:</b> ${data.phone}</li>
          <li><b>Услуга:</b> ${data.service}</li>
          <li><b>Комментарий:</b> ${data.comment || '—'}</li>
        </ul>
      </div>`;

    // Сохранение в localStorage
    try{
      const key = 'lr9_order_service_list';
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      list.push({ ...data, ts: Date.now() });
      localStorage.setItem(key, JSON.stringify(list));
    }catch(err){ console.warn('localStorage не доступен', err); }

    alert('Заявка отправлена! Данные показаны под формой и сохранены в localStorage.');
    orderForm.reset();
  });
}

// --------- Форма "Обратного звонка" (HTML5-валидация) ---------
const cbForm = $('#callbackForm');
const cbResult = $('#callbackResult');

if (cbForm){
  cbForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    if(!cbForm.checkValidity()){
      cbForm.reportValidity();
      return;
    }
    const data = Object.fromEntries(new FormData(cbForm).entries());
    cbResult.innerHTML = `
      <div class="form-result">
        <h4>Заявка на обратный звонок</h4>
        <ul>
          <li><b>Имя:</b> ${data.cb_name}</li>
          <li><b>E-mail:</b> ${data.cb_email}</li>
          <li><b>Телефон:</b> ${data.cb_phone}</li>
          <li><b>Тема:</b> ${data.cb_topic}</li>
        </ul>
      </div>`;
    alert('Спасибо! Мы вам перезвоним.');
    cbForm.reset();
  });
}

// --------- Эффекты (п.5) ---------
// 1) Клик по логотипу — меняем цвет и слегка масштабируем
const logo = document.querySelector('.logo img, .logo, header .logo');
if (logo){
  logo.style.transition = 'transform .25s ease, filter .25s ease';
  logo.addEventListener('click', ()=>{
    // фильтр "hue-rotate" слегка сдвигает оттенок, создавая эффект смены цвета
    const toggled = logo.dataset.toggled === '1';
    if (!toggled){
      logo.style.transform = 'scale(1.06)';
      logo.style.filter = 'hue-rotate(30deg)';
      logo.dataset.toggled = '1';
    } else {
      logo.style.transform = '';
      logo.style.filter = '';
      logo.dataset.toggled = '0';
    }
  });
}

// 2) "Плавающая" карточка сервисов при наведении (мягкое смещение/тень)
$all('.service-item').forEach(card=>{
  card.style.transition = 'transform .25s ease, box-shadow .25s ease';
  card.addEventListener('mouseenter', ()=>{
    card.style.transform = 'translateY(-4px)';
    card.style.boxShadow = '0 8px 18px rgba(0,0,0,.15)';
  });
  card.addEventListener('mouseleave', ()=>{
    card.style.transform = '';
    card.style.boxShadow = '';
  });
});


/* === LR9: переключение темы сайта === */
(function(){
  const btn = document.getElementById('themeToggle');
  const KEY = 'lr9_theme';
  const saved = localStorage.getItem(KEY);
  if(saved === 'dark'){ document.body.classList.add('dark-theme'); }

  function apply(next){
    if(next === 'dark'){ document.body.classList.add('dark-theme'); }
    else { document.body.classList.remove('dark-theme'); }
    localStorage.setItem(KEY, next);
  }

  if(btn){
    btn.addEventListener('click', ()=>{
      const dark = document.body.classList.toggle('dark-theme');
      localStorage.setItem(KEY, dark ? 'dark' : 'light');
    });
  }
})();


/* === LR9: кнопка с иконкой для смены темы === */
(function(){
  const iconBtn = document.getElementById('themeToggleIcon');
  if(!iconBtn) return;
  const KEY = 'lr9_theme';
  const saved = localStorage.getItem(KEY);
  if(saved === 'dark'){ document.body.classList.add('dark-theme'); iconBtn.textContent = '☀️'; }
  iconBtn.addEventListener('click', ()=>{
    const dark = document.body.classList.toggle('dark-theme');
    localStorage.setItem(KEY, dark ? 'dark' : 'light');
    iconBtn.textContent = dark ? '☀️' : '🌙';
  });
})();
