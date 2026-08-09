// Базовая математическая архитектура (значения не переводятся, только множители)
const conversionData = {
    data: {
        base: 'Byte',
        units: {
            'Bit': 0.125, 'Byte': 1, 'KB': 1024, 'MB': 1048576, 'GB': 1073741824, 'TB': 1099511627776
        }
    },
    length: {
        base: 'm',
        units: {
            'mm': 0.001, 'cm': 0.01, 'm': 1, 'km': 1000, 'in': 0.0254, 'ft': 0.3048, 'mi': 1609.344
        }
    },
    weight: {
        base: 'kg',
        units: {
            'mg': 0.000001, 'g': 0.001, 'kg': 1, 't': 1000, 'lb': 0.453592, 'oz': 0.0283495
        }
    },
    speed: {
        base: 'kmh',
        units: {
            'kmh': 1, 'mph': 1.60934, 'ms': 3.6
        }
    },
    time: {
        base: 's',
        units: {
            'ms': 0.001, 's': 1, 'm': 60, 'h': 3600
        }
    },
    currency: {
        base: 'USD',
        // Резервные статичные курсы (обновятся через API)
        units: {
            'USD': 1, 'EUR': 1.09, 'RUB': 0.011, 'GBP': 1.27, 'CNY': 0.14, 'JPY': 0.0067, 'KZT': 0.0022, 'BYN': 0.31
        }
    }
};

// Словарь переводов для всех текстов UI и названий единиц измерения
const i18n = {
    ru: {
        appTitle: "Конвертер",
        appDesc: "Мгновенный перевод величин",
        labelCategory: "Категория измерений",
        labelFrom: "Из:",
        labelTo: "В:",
        placeholderResult: "Результат",
        errorNum: "Введите корректное числовое значение",
        toastCopy: "Результат скопирован!",
        swapTitle: "Поменять местами",
        copyTitle: "Копировать результат",
        cats: {
            data: "Объем данных", length: "Длина", weight: "Масса", 
            speed: "Скорость", time: "Время (Периоды)", currency: "Валюты (Онлайн)"
        },
        units: {
            data: { Bit: "Бит", Byte: "Байт", KB: "Килобайт", MB: "Мегабайт", GB: "Гигабайт", TB: "Терабайт" },
            length: { mm: "Миллиметр", cm: "Сантиметр", m: "Метр", km: "Километр", "in": "Дюйм", ft: "Фут", mi: "Миля" },
            weight: { mg: "Миллиграмм", g: "Грамм", kg: "Килограмм", t: "Тонна", lb: "Фунт", oz: "Унция" },
            speed: { kmh: "Км/ч", mph: "Мили/ч", ms: "Метры/с" },
            time: { ms: "Миллисекунды", s: "Секунды", m: "Минуты", h: "Часы" },
            currency: { USD: "Доллар США", EUR: "Евро", RUB: "Рубль", GBP: "Фунт", CNY: "Юань", JPY: "Иена", KZT: "Тенге", BYN: "Бел. рубль" }
        }
    },
    en: {
        appTitle: "Converter", appDesc: "Instant unit translation", labelCategory: "Measurement Category",
        labelFrom: "From:", labelTo: "To:", placeholderResult: "Result", errorNum: "Enter a valid numeric value",
        toastCopy: "Result copied!", swapTitle: "Swap units", copyTitle: "Copy result",
        cats: { data: "Data Volume", length: "Length", weight: "Weight", speed: "Speed", time: "Time (Periods)", currency: "Currencies (Live)" },
        units: {
            data: { Bit: "Bit", Byte: "Byte", KB: "Kilobyte", MB: "Megabyte", GB: "Gigabyte", TB: "Terabyte" },
            length: { mm: "Millimeter", cm: "Centimeter", m: "Meter", km: "Kilometer", "in": "Inch", ft: "Foot", mi: "Mile" },
            weight: { mg: "Milligram", g: "Gram", kg: "Kilogram", t: "Tonne", lb: "Pound", oz: "Ounce" },
            speed: { kmh: "km/h", mph: "mph", ms: "m/s" },
            time: { ms: "Milliseconds", s: "Seconds", m: "Minutes", h: "Hours" },
            currency: { USD: "US Dollar", EUR: "Euro", RUB: "Russian Ruble", GBP: "British Pound", CNY: "Chinese Yuan", JPY: "Japanese Yen", KZT: "Kazakh Tenge", BYN: "Belarusian Ruble" }
        }
    },
    uk: {
        appTitle: "Конвертер", appDesc: "Миттєвий переклад величин", labelCategory: "Категорія вимірювань",
        labelFrom: "З:", labelTo: "В:", placeholderResult: "Результат", errorNum: "Введіть коректне числове значення",
        toastCopy: "Результат скопійовано!", swapTitle: "Поміняти місцями", copyTitle: "Скопіювати результат",
        cats: { data: "Обсяг даних", length: "Довжина", weight: "Маса", speed: "Швидкість", time: "Час (Періоди)", currency: "Валюти (Онлайн)" },
        units: {
            data: { Bit: "Біт", Byte: "Байт", KB: "Кілобайт", MB: "Мегабайт", GB: "Гігабайт", TB: "Терабайт" },
            length: { mm: "Міліметр", cm: "Сантиметр", m: "Метр", km: "Кілометр", "in": "Дюйм", ft: "Фут", mi: "Миля" },
            weight: { mg: "Міліграм", g: "Грам", kg: "Кілограм", t: "Тонна", lb: "Фунт", oz: "Унція" },
            speed: { kmh: "Км/год", mph: "Милі/год", ms: "Метри/с" },
            time: { ms: "Мілісекунди", s: "Секунди", m: "Хвилини", h: "Години" },
            currency: { USD: "Долар США", EUR: "Євро", RUB: "Рубль", GBP: "Фунт", CNY: "Юань", JPY: "Єна", KZT: "Тенге", BYN: "Біл. рубль" }
        }
    },
    be: {
        appTitle: "Канвертар", appDesc: "Імгненны пераклад велічынь", labelCategory: "Катэгорыя вымярэнняў",
        labelFrom: "З:", labelTo: "У:", placeholderResult: "Вынік", errorNum: "Увядзіце карэктнае лікавае значэнне",
        toastCopy: "Вынік скапіяваны!", swapTitle: "Памяняць месцамі", copyTitle: "Скапіяваць вынік",
        cats: { data: "Аб'ём даных", length: "Даўжыня", weight: "Маса", speed: "Хуткасць", time: "Час (Перыяды)", currency: "Валюты (Анлайн)" },
        units: {
            data: { Bit: "Біт", Byte: "Байт", KB: "Кілабайт", MB: "Мегабайт", GB: "Гігабайт", TB: "Тэрабайт" },
            length: { mm: "Міліметр", cm: "Сантыметр", m: "Метр", km: "Кіламетр", "in": "Дюйм", ft: "Фут", mi: "Міля" },
            weight: { mg: "Міліграм", g: "Грам", kg: "Кілаграм", t: "Тона", lb: "Фунт", oz: "Унцыя" },
            speed: { kmh: "Км/г", mph: "Мілі/г", ms: "Метры/с" },
            time: { ms: "Мілісекунды", s: "Секунды", m: "Хвіліны", h: "Гадзіны" },
            currency: { USD: "Долар ЗША", EUR: "Еўра", RUB: "Рубель", GBP: "Фунт", CNY: "Юань", JPY: "Іена", KZT: "Тэнге", BYN: "Бел. рубель" }
        }
    },
    kk: {
        appTitle: "Конвертер", appDesc: "Шамаларды лезде аудару", labelCategory: "Өлшем санаты",
        labelFrom: "Одан:", labelTo: "Оған:", placeholderResult: "Нәтиже", errorNum: "Дұрыс сандық мәнді енгізіңіз",
        toastCopy: "Нәтиже көшірілді!", swapTitle: "Орындарды ауыстыру", copyTitle: "Нәтижені көшіру",
        cats: { data: "Деректер көлемі", length: "Ұзындық", weight: "Салмақ", speed: "Жылдамдық", time: "Уақыт", currency: "Валюталар (Онлайн)" },
        units: {
            data: { Bit: "Бит", Byte: "Байт", KB: "Килобайт", MB: "Мегабайт", GB: "Гигабайт", TB: "Терабайт" },
            length: { mm: "Миллиметр", cm: "Сантиметр", m: "Метр", km: "Километр", "in": "Дюйм", ft: "Фут", mi: "Миля" },
            weight: { mg: "Миллиграмм", g: "Грамм", kg: "Килограмм", t: "Тонна", lb: "Фунт", oz: "Унция" },
            speed: { kmh: "Км/сағ", mph: "Миль/сағ", ms: "Метр/с" },
            time: { ms: "Миллисекунд", s: "Секунд", m: "Минут", h: "Сағат" },
            currency: { USD: "АҚШ доллары", EUR: "Еуро", RUB: "Рубль", GBP: "Фунт", CNY: "Юань", JPY: "Иена", KZT: "Теңге", BYN: "Бел. рубль" }
        }
    },
    zh: {
        appTitle: "转换器", appDesc: "即时单位转换", labelCategory: "测量类别",
        labelFrom: "从:", labelTo: "到:", placeholderResult: "结果", errorNum: "请输入有效的数值",
        toastCopy: "结果已复制！", swapTitle: "交换单位", copyTitle: "复制结果",
        cats: { data: "数据量", length: "长度", weight: "重量", speed: "速度", time: "时间", currency: "货币 (在线)" },
        units: {
            data: { Bit: "比特", Byte: "字节", KB: "千字节", MB: "兆字节", GB: "千兆字节", TB: "太字节" },
            length: { mm: "毫米", cm: "厘米", m: "米", km: "千米", "in": "英寸", ft: "英尺", mi: "英里" },
            weight: { mg: "毫克", g: "克", kg: "千克", t: "吨", lb: "磅", oz: "盎司" },
            speed: { kmh: "公里/小时", mph: "英里/小时", ms: "米/秒" },
            time: { ms: "毫秒", s: "秒", m: "分钟", h: "小时" },
            currency: { USD: "美元", EUR: "欧元", RUB: "俄罗斯卢布", GBP: "英镑", CNY: "人民币", JPY: "日元", KZT: "坚戈", BYN: "白俄罗斯卢布" }
        }
    },
    es: {
        appTitle: "Convertidor", appDesc: "Traducción instantánea de unidades", labelCategory: "Categoría de medición",
        labelFrom: "De:", labelTo: "A:", placeholderResult: "Resultado", errorNum: "Introduzca un valor numérico válido",
        toastCopy: "¡Resultado copiado!", swapTitle: "Intercambiar", copyTitle: "Copiar resultado",
        cats: { data: "Volumen de datos", length: "Longitud", weight: "Peso", speed: "Velocidad", time: "Tiempo", currency: "Monedas (En línea)" },
        units: {
            data: { Bit: "Bit", Byte: "Byte", KB: "Kilobyte", MB: "Megabyte", GB: "Gigabyte", TB: "Terabyte" },
            length: { mm: "Milímetro", cm: "Centímetro", m: "Metro", km: "Kilómetro", "in": "Pulgada", ft: "Pie", mi: "Milla" },
            weight: { mg: "Miligramo", g: "Gramo", kg: "Kilogramo", t: "Tonelada", lb: "Libra", oz: "Onza" },
            speed: { kmh: "km/h", mph: "mph", ms: "m/s" },
            time: { ms: "Milisegundos", s: "Segundos", m: "Minutos", h: "Horas" },
            currency: { USD: "Dólar", EUR: "Euro", RUB: "Rublo", GBP: "Libra", CNY: "Yuan", JPY: "Yen", KZT: "Tenge", BYN: "Rublo B." }
        }
    }
};

let currentLang = 'ru';

// DOM элементы
const categorySelect = document.getElementById('category');
const inputUnitSelect = document.getElementById('inputUnit');
const outputUnitSelect = document.getElementById('outputUnit');
const inputValueInput = document.getElementById('inputValue');
const outputValueInput = document.getElementById('outputValue');
const errorMessage = document.getElementById('errorMessage');
const swapBtn = document.getElementById('swapBtn');
const copyBtn = document.getElementById('copyBtn');
const toastMessage = document.getElementById('toastMessage');
const currencyStatus = document.getElementById('currencyStatus');
const dateDisplay = document.getElementById('currentDate');
const timeDisplay = document.getElementById('currentTime');
const langSelect = document.getElementById('langSelect');
const themeToggleBtn = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

function init() {
    startClock();
    fetchCurrencies();
    
    // Инициализация языка и темы
    updateUIStrings();
    populateUnitSelects(categorySelect.value);
    
    inputUnitSelect.value = 'MB';
    outputUnitSelect.value = 'GB';
    
    calculateConversion();
    setupEventListeners();
}

// Переключение языка
function updateUIStrings() {
    const texts = i18n[currentLang];
    
    document.getElementById('appTitle').textContent = texts.appTitle;
    document.getElementById('appDesc').textContent = texts.appDesc;
    
    // Осторожно обновляем label, не затирая статусную точку
    const labelCat = document.getElementById('labelCategory');
    labelCat.childNodes[0].nodeValue = texts.labelCategory + ' ';
    
    document.getElementById('labelFrom').textContent = texts.labelFrom;
    document.getElementById('labelTo').textContent = texts.labelTo;
    document.getElementById('outputValue').placeholder = texts.placeholderResult;
    errorMessage.textContent = texts.errorNum;
    toastMessage.textContent = texts.toastCopy;
    swapBtn.title = texts.swapTitle;
    copyBtn.title = texts.copyTitle;
    
    document.getElementById('cat_data').textContent = texts.cats.data;
    document.getElementById('cat_length').textContent = texts.cats.length;
    document.getElementById('cat_weight').textContent = texts.cats.weight;
    document.getElementById('cat_speed').textContent = texts.cats.speed;
    document.getElementById('cat_time').textContent = texts.cats.time;
    document.getElementById('cat_currency').textContent = texts.cats.currency;
    
    // Сохраняем текущий выбор единиц перед обновлением списков
    const currentIn = inputUnitSelect.value;
    const currentOut = outputUnitSelect.value;
    
    populateUnitSelects(categorySelect.value);
    
    if (inputUnitSelect.querySelector(`option[value="${currentIn}"]`)) inputUnitSelect.value = currentIn;
    if (outputUnitSelect.querySelector(`option[value="${currentOut}"]`)) outputUnitSelect.value = currentOut;
}

// Заполнение выпадающих списков с учетом языка
function populateUnitSelects(category) {
    const unitKeys = Object.keys(conversionData[category].units);
    const unitNames = i18n[currentLang].units[category];
    
    inputUnitSelect.innerHTML = '';
    outputUnitSelect.innerHTML = '';
    
    unitKeys.forEach(key => {
        const name = unitNames[key] || key;
        
        const option1 = document.createElement('option');
        option1.value = key;
        option1.textContent = name;
        
        const option2 = document.createElement('option');
        option2.value = key;
        option2.textContent = name;
        
        inputUnitSelect.appendChild(option1);
        outputUnitSelect.appendChild(option2);
    });
}

// Переключение светлой/темной темы
let isLight = false;
function toggleTheme() {
    isLight = !isLight;
    document.documentElement.classList.toggle('light-theme', isLight);
    
    if (isLight) {
        // Иконка луны
        themeIcon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>`;
    } else {
        // Иконка солнца
        themeIcon.innerHTML = `
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line>
            <line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line>
            <line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        `;
    }
}

// Живое время с локализацией
function startClock() {
    function updateClock() {
        const now = new Date();
        // Используем встроенную локаль браузера или выбранный язык, 
        // но принудительно задаем понятный числовой формат
        const localeString = currentLang === 'en' ? 'en-US' : (currentLang === 'zh' ? 'zh-CN' : 'ru-RU');
        
        dateDisplay.textContent = now.toLocaleDateString(localeString, { day: '2-digit', month: '2-digit', year: 'numeric' });
        timeDisplay.textContent = now.toLocaleTimeString(localeString, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    }
    
    updateClock();
    setInterval(updateClock, 1000);
}

// Загрузка валют
async function fetchCurrencies() {
    try {
        const response = await fetch('https://open.er-api.com/v6/latest/USD');
        if (!response.ok) throw new Error('API Error');
        
        const data = await response.json();
        const rates = data.rates;
        
        const myCurrencies = ['USD', 'EUR', 'RUB', 'GBP', 'CNY', 'JPY', 'KZT', 'BYN'];
        
        myCurrencies.forEach(code => {
            if (rates[code]) {
                conversionData.currency.units[code] = 1 / rates[code];
            }
        });
        
        currencyStatus.classList.add('online');
        
        if (categorySelect.value === 'currency') {
            calculateConversion();
        }
    } catch (error) {
        console.warn('API недоступно, используются статические курсы.', error);
        currencyStatus.classList.remove('online');
    }
}

function validateInput(value) {
    let normalized = value.replace(',', '.');
    normalized = normalized.replace(/[^\d.-]/g, '');
    const parts = normalized.split('.');
    if (parts.length > 2) {
        normalized = parts[0] + '.' + parts.slice(1).join('');
    }
    if (normalized.indexOf('-') > 0) {
        normalized = normalized.replace(/-/g, '');
    }
    return normalized;
}

function calculateConversion() {
    const rawValue = inputValueInput.value;
    
    if (rawValue.trim() === '' || rawValue === '-') {
        outputValueInput.value = '';
        hideError();
        return;
    }
    
    const cleanValue = validateInput(rawValue);
    const parsedValue = parseFloat(cleanValue);
    
    if (isNaN(parsedValue)) {
        showError();
        outputValueInput.value = '';
        return;
    }
    
    hideError();
    
    const category = categorySelect.value;
    const inputUnit = inputUnitSelect.value;
    const outputUnit = outputUnitSelect.value;
    
    const multipliers = conversionData[category].units;
    
    const valueInBase = parsedValue * multipliers[inputUnit];
    const finalValue = valueInBase / multipliers[outputUnit];
    
    let resultString = Number(finalValue.toFixed(8)).toString();
    
    if (resultString.length > 12 && !resultString.includes('e')) {
         resultString = finalValue.toPrecision(8).replace(/\.?0+e/, 'e');
    }
    
    outputValueInput.value = resultString;
}

function handleCategoryChange() {
    const currentCategory = categorySelect.value;
    populateUnitSelects(currentCategory);
    
    const options = Array.from(inputUnitSelect.options);
    if (options.length > 1) {
        if (currentCategory === 'time') {
            inputUnitSelect.value = 'h';
            outputUnitSelect.value = 'm';
        } else if (currentCategory === 'currency') {
            inputUnitSelect.value = 'USD';
            outputUnitSelect.value = 'RUB';
        } else {
            inputUnitSelect.value = options[Math.floor(options.length / 2)].value;
            outputUnitSelect.value = options[options.length - 1].value;
        }
    }
    calculateConversion();
}

function showError() {
    errorMessage.classList.add('visible');
    inputValueInput.style.borderColor = 'var(--error-color)';
}

function hideError() {
    errorMessage.classList.remove('visible');
    inputValueInput.style.borderColor = 'var(--border-color)';
}

function handleSwap() {
    const tempUnit = inputUnitSelect.value;
    inputUnitSelect.value = outputUnitSelect.value;
    outputUnitSelect.value = tempUnit;
    
    swapBtn.style.transform = 'rotate(180deg) scale(0.9)';
    setTimeout(() => {
        swapBtn.style.transform = '';
    }, 200);
    
    calculateConversion();
}

let toastTimeout;
function copyToClipboard() {
    if (!outputValueInput.value) return;
    
    navigator.clipboard.writeText(outputValueInput.value).then(() => {
        toastMessage.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toastMessage.classList.remove('show');
        }, 2000);
    }).catch(err => console.error('Ошибка копирования:', err));
}

function setupEventListeners() {
    langSelect.addEventListener('change', (e) => {
        currentLang = e.target.value;
        updateUIStrings();
    });
    
    themeToggleBtn.addEventListener('click', toggleTheme);
    
    categorySelect.addEventListener('change', handleCategoryChange);
    inputUnitSelect.addEventListener('change', calculateConversion);
    outputUnitSelect.addEventListener('change', calculateConversion);
    
    inputValueInput.addEventListener('input', function(e) {
        const cursorPosition = this.selectionStart;
        const oldVal = this.value;
        const newVal = validateInput(oldVal);
        
        if (oldVal !== newVal) {
            this.value = newVal;
            if (cursorPosition > 0) {
                this.setSelectionRange(cursorPosition - 1, cursorPosition - 1);
            }
        }
        calculateConversion();
    });
    
    swapBtn.addEventListener('click', handleSwap);
    copyBtn.addEventListener('click', copyToClipboard);
}

document.addEventListener('DOMContentLoaded', init);