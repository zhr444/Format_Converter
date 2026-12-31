// =========================================================
// Format Converter PRO — Core Logic, i18n, Live API, History
// =========================================================

const STORAGE_KEYS = {
    theme: 'fc_pro_theme',
    lang: 'fc_pro_lang',
    state: 'fc_pro_state',
    history: 'fc_pro_history',
    ratesCache: 'fc_pro_rates_cache'
};

// Порядок языков для macOS 27 Liquid Glass меню
const LANGUAGE_LIST = [
    { id: 'ru', htmlLang: 'ru', code: 'RU', flag: '🇷🇺', name: 'Русский' },
    { id: 'en', htmlLang: 'en', code: 'EN', flag: '🇬🇧', name: 'English' },
    { id: 'es', htmlLang: 'es', code: 'ES', flag: '🇪🇸', name: 'Español' },
    { id: 'fr', htmlLang: 'fr', code: 'FR', flag: '🇫🇷', name: 'Français' },
    { id: 'zh-CN', htmlLang: 'zh-CN', code: 'ZH-CN', flag: '🇨🇳', name: '简体中文' },
    { id: 'zh-TW', htmlLang: 'zh-TW', code: 'ZH-TW', flag: '🇹🇼', name: '繁體中文' },
    { id: 'kk', htmlLang: 'kk', code: 'KK', flag: '🇰🇿', name: 'Қазақша' },
    { id: 'by', htmlLang: 'be', code: 'BY', flag: '🇧🇾', name: 'Беларуская' },
    { id: 'uk', htmlLang: 'uk', code: 'UK', flag: '🇺🇦', name: 'Українська' },
    { id: 'uz', htmlLang: 'uz', code: 'UZ', flag: '🇺🇿', name: "O'zbekcha" }
];

// Математическая архитектура:
// Для линейных величин — множитель относительно базовой единицы.
// Для температуры — нелинейные формулы через Цельсий.
const conversionData = {
    data: {
        base: 'Byte',
        defaultFrom: 'MB',
        defaultTo: 'GB',
        allowNegative: false,
        units: {
            Bit: 0.125,
            Byte: 1,
            KB: 1024,
            MB: 1048576,
            GB: 1073741824,
            TB: 1099511627776,
            PB: 1125899906842624
        }
    },
    length: {
        base: 'm',
        defaultFrom: 'km',
        defaultTo: 'mi',
        allowNegative: false,
        units: {
            mm: 0.001,
            cm: 0.01,
            m: 1,
            km: 1000,
            in: 0.0254,
            ft: 0.3048,
            yd: 0.9144,
            mi: 1609.344
        }
    },
    weight: {
        base: 'kg',
        defaultFrom: 'kg',
        defaultTo: 'lb',
        allowNegative: false,
        units: {
            mg: 0.000001,
            g: 0.001,
            kg: 1,
            t: 1000,
            lb: 0.45359237,
            oz: 0.028349523125
        }
    },
    speed: {
        base: 'kmh',
        defaultFrom: 'kmh',
        defaultTo: 'mph',
        allowNegative: false,
        units: {
            kmh: 1,
            mph: 1.609344,
            ms: 3.6,
            kn: 1.852
        }
    },
    time: {
        base: 's',
        defaultFrom: 'h',
        defaultTo: 'm',
        allowNegative: false,
        units: {
            ms: 0.001,
            s: 1,
            m: 60,
            h: 3600,
            d: 86400,
            wk: 604800
        }
    },
    temperature: {
        base: 'C',
        defaultFrom: 'C',
        defaultTo: 'F',
        allowNegative: true,
        isCustomFormula: true,
        units: {
            C: 1,
            F: 1,
            K: 1
        }
    },
    currency: {
        base: 'USD',
        defaultFrom: 'USD',
        defaultTo: 'RUB',
        allowNegative: false,
        // Резервные курсы (обновляются автоматически через API и кэшируются)
        units: {
            USD: 1,
            EUR: 1.08,
            RUB: 0.0108,
            GBP: 1.27,
            CNY: 0.138,
            JPY: 0.0065,
            KZT: 0.0020,
            BYN: 0.305,
            UAH: 0.024,
            UZS: 0.000078
        }
    }
};

// Полный словарь локализации (10 языков)
const i18n = {
    ru: {
        locale: 'ru-RU',
        appTitle: 'Конвертер',
        appDesc: 'Мгновенный перевод величин, времени и валют',
        labelCategory: 'Категория измерений',
        labelFrom: 'Из',
        labelTo: 'В',
        clear: 'Очистить',
        copy: 'Копировать',
        copied: 'Скопировано',
        placeholderResult: 'Результат',
        errorNum: 'Введите корректное числовое значение',
        toastCopy: 'Результат скопирован!',
        toastSaved: 'Сохранено в историю',
        toastRatesOk: 'Курсы валют обновлены',
        toastRatesErr: 'Нет сети — используются резервные курсы',
        swapTitle: 'Поменять местами (Ctrl+Shift+S)',
        copyTitle: 'Копировать результат',
        saveTitle: 'Сохранить в историю',
        themeTitle: 'Сменить тему',
        langTitle: 'Выбрать язык',
        refreshTitle: 'Обновить курсы',
        negateTitle: 'Сменить знак (±)',
        deleteItemTitle: 'Удалить из истории',
        statusOnline: 'Онлайн',
        statusOffline: 'Оффлайн',
        statusCached: 'Кэш',
        historyTitle: 'Недавние расчёты',
        cats: {
            data: 'Данные',
            length: 'Длина',
            weight: 'Масса',
            speed: 'Скорость',
            time: 'Время',
            temperature: 'Температура',
            currency: 'Валюты'
        },
        units: {
            data: { Bit: 'Бит (bit)', Byte: 'Байт (B)', KB: 'Килобайт (KB)', MB: 'Мегабайт (MB)', GB: 'Гигабайт (GB)', TB: 'Терабайт (TB)', PB: 'Петабайт (PB)' },
            length: { mm: 'Миллиметр (мм)', cm: 'Сантиметр (см)', m: 'Метр (м)', km: 'Километр (км)', in: 'Дюйм (in)', ft: 'Фут (ft)', yd: 'Ярд (yd)', mi: 'Миля (mi)' },
            weight: { mg: 'Миллиграмм (мг)', g: 'Грамм (г)', kg: 'Килограмм (кг)', t: 'Тонна (т)', lb: 'Фунт (lb)', oz: 'Унция (oz)' },
            speed: { kmh: 'Км/ч', mph: 'Мили/ч (mph)', ms: 'Метры/с (м/с)', kn: 'Узлы (kn)' },
            time: { ms: 'Миллисекунды', s: 'Секунды', m: 'Минуты', h: 'Часы', d: 'Дни', wk: 'Недели' },
            temperature: { C: 'Цельсий (°C)', F: 'Фаренгейт (°F)', K: 'Кельвин (K)' },
            currency: { USD: 'USD — Доллар', EUR: 'EUR — Евро', RUB: 'RUB — Рубль', GBP: 'GBP — Фунт', CNY: 'CNY — Юань', JPY: 'JPY — Иена', KZT: 'KZT — Тенге', BYN: 'BYN — Бел. рубль', UAH: 'UAH — Гривна', UZS: 'UZS — Сум' }
        }
    },
    en: {
        locale: 'en-US',
        appTitle: 'Converter',
        appDesc: 'Instant conversion of units, time & currencies',
        labelCategory: 'Measurement Category',
        labelFrom: 'From',
        labelTo: 'To',
        clear: 'Clear',
        copy: 'Copy',
        copied: 'Copied',
        placeholderResult: 'Result',
        errorNum: 'Enter a valid numeric value',
        toastCopy: 'Result copied!',
        toastSaved: 'Saved to history',
        toastRatesOk: 'Exchange rates updated',
        toastRatesErr: 'Offline — using fallback rates',
        swapTitle: 'Swap units (Ctrl+Shift+S)',
        copyTitle: 'Copy result',
        saveTitle: 'Save to history',
        themeTitle: 'Toggle theme',
        langTitle: 'Select language',
        refreshTitle: 'Refresh rates',
        negateTitle: 'Toggle sign (±)',
        deleteItemTitle: 'Remove from history',
        statusOnline: 'Live',
        statusOffline: 'Offline',
        statusCached: 'Cached',
        historyTitle: 'Recent Conversions',
        cats: {
            data: 'Data',
            length: 'Length',
            weight: 'Weight',
            speed: 'Speed',
            time: 'Time',
            temperature: 'Temp',
            currency: 'Currency'
        },
        units: {
            data: { Bit: 'Bit', Byte: 'Byte (B)', KB: 'Kilobyte (KB)', MB: 'Megabyte (MB)', GB: 'Gigabyte (GB)', TB: 'Terabyte (TB)', PB: 'Petabyte (PB)' },
            length: { mm: 'Millimeter (mm)', cm: 'Centimeter (cm)', m: 'Meter (m)', km: 'Kilometer (km)', in: 'Inch (in)', ft: 'Foot (ft)', yd: 'Yard (yd)', mi: 'Mile (mi)' },
            weight: { mg: 'Milligram (mg)', g: 'Gram (g)', kg: 'Kilogram (kg)', t: 'Tonne (t)', lb: 'Pound (lb)', oz: 'Ounce (oz)' },
            speed: { kmh: 'km/h', mph: 'mph', ms: 'm/s', kn: 'Knots (kn)' },
            time: { ms: 'Milliseconds', s: 'Seconds', m: 'Minutes', h: 'Hours', d: 'Days', wk: 'Weeks' },
            temperature: { C: 'Celsius (°C)', F: 'Fahrenheit (°F)', K: 'Kelvin (K)' },
            currency: { USD: 'USD — US Dollar', EUR: 'EUR — Euro', RUB: 'RUB — Ruble', GBP: 'GBP — Pound', CNY: 'CNY — Yuan', JPY: 'JPY — Yen', KZT: 'KZT — Tenge', BYN: 'BYN — BY Ruble', UAH: 'UAH — Hryvnia', UZS: 'UZS — Som' }
        }
    },
    es: {
        locale: 'es-ES',
        appTitle: 'Convertidor',
        appDesc: 'Conversión instantánea de unidades, tiempo y divisas',
        labelCategory: 'Categoría de medición',
        labelFrom: 'De',
        labelTo: 'A',
        clear: 'Limpiar',
        copy: 'Copiar',
        copied: 'Copiado',
        placeholderResult: 'Resultado',
        errorNum: 'Introduzca un valor numérico válido',
        toastCopy: '¡Resultado copiado!',
        toastSaved: 'Guardado en el historial',
        toastRatesOk: 'Tasas actualizadas',
        toastRatesErr: 'Sin conexión — tasas de respaldo',
        swapTitle: 'Intercambiar (Ctrl+Shift+S)',
        copyTitle: 'Copiar resultado',
        saveTitle: 'Guardar en historial',
        themeTitle: 'Cambiar tema',
        langTitle: 'Seleccionar idioma',
        refreshTitle: 'Actualizar tasas',
        negateTitle: 'Cambiar signo (±)',
        deleteItemTitle: 'Eliminar del historial',
        statusOnline: 'En línea',
        statusOffline: 'Sin red',
        statusCached: 'Caché',
        historyTitle: 'Conversiones recientes',
        cats: {
            data: 'Datos',
            length: 'Longitud',
            weight: 'Peso',
            speed: 'Velocidad',
            time: 'Tiempo',
            temperature: 'Temp',
            currency: 'Divisas'
        },
        units: {
            data: { Bit: 'Bit', Byte: 'Byte (B)', KB: 'Kilobyte (KB)', MB: 'Megabyte (MB)', GB: 'Gigabyte (GB)', TB: 'Terabyte (TB)', PB: 'Petabyte (PB)' },
            length: { mm: 'Milímetro (mm)', cm: 'Centímetro (cm)', m: 'Metro (m)', km: 'Kilómetro (km)', in: 'Pulgada (in)', ft: 'Pie (ft)', yd: 'Yarda (yd)', mi: 'Milla (mi)' },
            weight: { mg: 'Miligramo (mg)', g: 'Gramo (g)', kg: 'Kilogramo (kg)', t: 'Tonelada (t)', lb: 'Libra (lb)', oz: 'Onza (oz)' },
            speed: { kmh: 'km/h', mph: 'mph', ms: 'm/s', kn: 'Nudos (kn)' },
            time: { ms: 'Milisegundos', s: 'Segundos', m: 'Minutos', h: 'Horas', d: 'Días', wk: 'Semanas' },
            temperature: { C: 'Celsius (°C)', F: 'Fahrenheit (°F)', K: 'Kelvin (K)' },
            currency: { USD: 'USD — Dólar', EUR: 'EUR — Euro', RUB: 'RUB — Rublo', GBP: 'GBP — Libra', CNY: 'CNY — Yuan', JPY: 'JPY — Yen', KZT: 'KZT — Tenge', BYN: 'BYN — Rublo B.', UAH: 'UAH — Grivna', UZS: 'UZS — Som' }
        }
    },
    fr: {
        locale: 'fr-FR',
        appTitle: 'Convertisseur',
        appDesc: "Conversion instantanée d'unités, de temps et de devises",
        labelCategory: 'Catégorie de mesure',
        labelFrom: 'De',
        labelTo: 'Vers',
        clear: 'Effacer',
        copy: 'Copier',
        copied: 'Copié',
        placeholderResult: 'Résultat',
        errorNum: 'Veuillez saisir une valeur numérique valide',
        toastCopy: 'Résultat copié !',
        toastSaved: "Enregistré dans l'historique",
        toastRatesOk: 'Taux de change mis à jour',
        toastRatesErr: 'Hors ligne — taux de secours actifs',
        swapTitle: 'Inverser les unités (Ctrl+Shift+S)',
        copyTitle: 'Copier le résultat',
        saveTitle: "Enregistrer dans l'historique",
        themeTitle: 'Changer de thème',
        langTitle: 'Choisir la langue',
        refreshTitle: 'Actualiser les taux',
        negateTitle: 'Changer le signe (±)',
        deleteItemTitle: "Supprimer de l'historique",
        statusOnline: 'En ligne',
        statusOffline: 'Hors ligne',
        statusCached: 'Cache',
        historyTitle: 'Conversions récentes',
        cats: {
            data: 'Données',
            length: 'Longueur',
            weight: 'Masse',
            speed: 'Vitesse',
            time: 'Temps',
            temperature: 'Temp',
            currency: 'Devises'
        },
        units: {
            data: { Bit: 'Bit', Byte: 'Octet (B)', KB: 'Kilooctet (KB)', MB: 'Mégaoctet (MB)', GB: 'Gigaoctet (GB)', TB: 'Téraoctet (TB)', PB: 'Pétaoctet (PB)' },
            length: { mm: 'Millimètre (mm)', cm: 'Centimètre (cm)', m: 'Mètre (m)', km: 'Kilomètre (km)', in: 'Pouce (in)', ft: 'Pied (ft)', yd: 'Yard (yd)', mi: 'Mile (mi)' },
            weight: { mg: 'Milligramme (mg)', g: 'Gramme (g)', kg: 'Kilogramme (kg)', t: 'Tonne (t)', lb: 'Livre (lb)', oz: 'Once (oz)' },
            speed: { kmh: 'km/h', mph: 'mph', ms: 'm/s', kn: 'Nœuds (kn)' },
            time: { ms: 'Millisecondes', s: 'Secondes', m: 'Minutes', h: 'Heures', d: 'Jours', wk: 'Semaines' },
            temperature: { C: 'Celsius (°C)', F: 'Fahrenheit (°F)', K: 'Kelvin (K)' },
            currency: { USD: 'USD — Dollar US', EUR: 'EUR — Euro', RUB: 'RUB — Rouble', GBP: 'GBP — Livre', CNY: 'CNY — Yuan', JPY: 'JPY — Yen', KZT: 'KZT — Tenge', BYN: 'BYN — Rouble BY', UAH: 'UAH — Hryvnia', UZS: 'UZS — Sum' }
        }
    },
    'zh-CN': {
        locale: 'zh-CN',
        appTitle: '单位转换器',
        appDesc: '实时换算数据、时间、温度与汇率',
        labelCategory: '测量类别',
        labelFrom: '从',
        labelTo: '到',
        clear: '清空',
        copy: '复制',
        copied: '已复制',
        placeholderResult: '结果',
        errorNum: '请输入有效的数值',
        toastCopy: '结果已复制！',
        toastSaved: '已保存到历史记录',
        toastRatesOk: '汇率已更新',
        toastRatesErr: '离线模式 — 使用备用汇率',
        swapTitle: '交换单位 (Ctrl+Shift+S)',
        copyTitle: '复制结果',
        saveTitle: '保存到历史',
        themeTitle: '切换主题',
        langTitle: '选择语言',
        refreshTitle: '刷新汇率',
        negateTitle: '切换正负号 (±)',
        deleteItemTitle: '从历史记录删除',
        statusOnline: '在线',
        statusOffline: '离线',
        statusCached: '缓存',
        historyTitle: '最近记录',
        cats: {
            data: '数据',
            length: '长度',
            weight: '重量',
            speed: '速度',
            time: '时间',
            temperature: '温度',
            currency: '货币'
        },
        units: {
            data: { Bit: '比特 (bit)', Byte: '字节 (B)', KB: '千字节 (KB)', MB: '兆字节 (MB)', GB: '吉字节 (GB)', TB: '太字节 (TB)', PB: '拍字节 (PB)' },
            length: { mm: '毫米 (mm)', cm: '厘米 (cm)', m: '米 (m)', km: '千米 (km)', in: '英寸 (in)', ft: '英尺 (ft)', yd: '码 (yd)', mi: '英里 (mi)' },
            weight: { mg: '毫克 (mg)', g: '克 (g)', kg: '千克 (kg)', t: '吨 (t)', lb: '磅 (lb)', oz: '盎司 (oz)' },
            speed: { kmh: '公里/小时', mph: '英里/小时', ms: '米/秒', kn: '节 (kn)' },
            time: { ms: '毫秒', s: '秒', m: '分钟', h: '小时', d: '天', wk: '周' },
            temperature: { C: '摄氏度 (°C)', F: '华氏度 (°F)', K: '开尔文 (K)' },
            currency: { USD: 'USD — 美元', EUR: 'EUR — 欧元', RUB: 'RUB — 卢布', GBP: 'GBP — 英镑', CNY: 'CNY — 人民币', JPY: 'JPY — 日元', KZT: 'KZT — 坚戈', BYN: 'BYN — 白俄卢布', UAH: 'UAH — 格里夫纳', UZS: 'UZS — 苏姆' }
        }
    },
    'zh-TW': {
        locale: 'zh-TW',
        appTitle: '單位轉換器',
        appDesc: '即時換算資料、時間、溫度與匯率',
        labelCategory: '測量類別',
        labelFrom: '從',
        labelTo: '到',
        clear: '清空',
        copy: '複製',
        copied: '已複製',
        placeholderResult: '結果',
        errorNum: '請輸入有效的數值',
        toastCopy: '結果已複製！',
        toastSaved: '已儲存至歷史紀錄',
        toastRatesOk: '匯率已更新',
        toastRatesErr: '離線模式 — 使用備用匯率',
        swapTitle: '交換單位 (Ctrl+Shift+S)',
        copyTitle: '複製結果',
        saveTitle: '儲存至歷史紀錄',
        themeTitle: '切換主題',
        langTitle: '選擇語言',
        refreshTitle: '重新整理匯率',
        negateTitle: '切換正負號 (±)',
        deleteItemTitle: '從歷史紀錄刪除',
        statusOnline: '線上',
        statusOffline: '離線',
        statusCached: '快取',
        historyTitle: '最近紀錄',
        cats: {
            data: '資料',
            length: '長度',
            weight: '重量',
            speed: '速度',
            time: '時間',
            temperature: '溫度',
            currency: '貨幣'
        },
        units: {
            data: { Bit: '位元 (bit)', Byte: '位元組 (B)', KB: '千位元組 (KB)', MB: '百萬位元組 (MB)', GB: '吉位元組 (GB)', TB: '兆位元組 (TB)', PB: '拍位元組 (PB)' },
            length: { mm: '毫米 (mm)', cm: '公分 (cm)', m: '公尺 (m)', km: '公里 (km)', in: '英吋 (in)', ft: '英尺 (ft)', yd: '碼 (yd)', mi: '英里 (mi)' },
            weight: { mg: '毫克 (mg)', g: '公克 (g)', kg: '公斤 (kg)', t: '公噸 (t)', lb: '磅 (lb)', oz: '盎司 (oz)' },
            speed: { kmh: '公里/小時', mph: '英里/小時', ms: '公尺/秒', kn: '節 (kn)' },
            time: { ms: '毫秒', s: '秒', m: '分鐘', h: '小時', d: '天', wk: '週' },
            temperature: { C: '攝氏 (°C)', F: '華氏 (°F)', K: '克耳文 (K)' },
            currency: { USD: 'USD — 美元', EUR: 'EUR — 歐元', RUB: 'RUB — 盧布', GBP: 'GBP — 英鎊', CNY: 'CNY — 人民幣', JPY: 'JPY — 日圓', KZT: 'KZT — 堅戈', BYN: 'BYN — 白俄盧布', UAH: 'UAH — 格里夫納', UZS: 'UZS — 蘇姆' }
        }
    },
    kk: {
        locale: 'kk-KZ',
        appTitle: 'Конвертер',
        appDesc: 'Шамаларды, уақытты және валютаны лезде аудару',
        labelCategory: 'Өлшем санаты',
        labelFrom: 'Қайдан',
        labelTo: 'Қайда',
        clear: 'Тазалау',
        copy: 'Көшіру',
        copied: 'Көшірілді',
        placeholderResult: 'Нәтиже',
        errorNum: 'Дұрыс сандық мәнді енгізіңіз',
        toastCopy: 'Нәтиже көшірілді!',
        toastSaved: 'Тарихқа сақталды',
        toastRatesOk: 'Валюта бағамдары жаңартылды',
        toastRatesErr: 'Желі жоқ — резервтік бағамдар',
        swapTitle: 'Орындарды ауыстыру (Ctrl+Shift+S)',
        copyTitle: 'Нәтижені көшіру',
        saveTitle: 'Тарихқа сақтау',
        themeTitle: 'Тақырыпты ауыстыру',
        langTitle: 'Тілді таңдау',
        refreshTitle: 'Бағамдарды жаңарту',
        negateTitle: 'Таңбаны ауыстыру (±)',
        deleteItemTitle: 'Тарихтан жою',
        statusOnline: 'Онлайн',
        statusOffline: 'Офлайн',
        statusCached: 'Кэш',
        historyTitle: 'Соңғы есептеулер',
        cats: {
            data: 'Деректер',
            length: 'Ұзындық',
            weight: 'Салмақ',
            speed: 'Жылдамдық',
            time: 'Уақыт',
            temperature: 'Температура',
            currency: 'Валюталар'
        },
        units: {
            data: { Bit: 'Бит', Byte: 'Байт', KB: 'Килобайт', MB: 'Мегабайт', GB: 'Гигабайт', TB: 'Терабайт', PB: 'Петабайт' },
            length: { mm: 'Миллиметр', cm: 'Сантиметр', m: 'Метр', km: 'Километр', in: 'Дюйм', ft: 'Фут', yd: 'Ярд', mi: 'Миля' },
            weight: { mg: 'Миллиграмм', g: 'Грамм', kg: 'Килограмм', t: 'Тонна', lb: 'Фунт', oz: 'Унция' },
            speed: { kmh: 'Км/сағ', mph: 'Миль/сағ', ms: 'Метр/с', kn: 'Торап' },
            time: { ms: 'Миллисекунд', s: 'Секунд', m: 'Минут', h: 'Сағат', d: 'Күн', wk: 'Апта' },
            temperature: { C: 'Цельсий (°C)', F: 'Фаренгейт (°F)', K: 'Кельвин (K)' },
            currency: { USD: 'USD — Доллар', EUR: 'EUR — Еуро', RUB: 'RUB — Рубль', GBP: 'GBP — Фунт', CNY: 'CNY — Юань', JPY: 'JPY — Иена', KZT: 'KZT — Теңге', BYN: 'BYN — Бел. рубль', UAH: 'UAH — Гривна', UZS: 'UZS — Сум' }
        }
    },
    by: {
        locale: 'be-BY',
        appTitle: 'Канвертар',
        appDesc: 'Імгненны пераклад велічынь, часу і валют',
        labelCategory: 'Катэгорыя вымярэнняў',
        labelFrom: 'З',
        labelTo: 'У',
        clear: 'Ачысціць',
        copy: 'Капіяваць',
        copied: 'Скапіявана',
        placeholderResult: 'Вынік',
        errorNum: 'Увядзіце карэктнае лікавае значэнне',
        toastCopy: 'Вынік скапіяваны!',
        toastSaved: 'Захавана ў гісторыю',
        toastRatesOk: 'Курсы валют абноўлены',
        toastRatesErr: 'Няма сеткі — рэзервовыя курсы',
        swapTitle: 'Памяняць месцамі (Ctrl+Shift+S)',
        copyTitle: 'Скапіяваць вынік',
        saveTitle: 'Захаваць у гісторыю',
        themeTitle: 'Змяніць тэму',
        langTitle: 'Выбраць мову',
        refreshTitle: 'Абнавіць курсы',
        negateTitle: 'Змяніць знак (±)',
        deleteItemTitle: 'Выдаліць з гісторыі',
        statusOnline: 'Анлайн',
        statusOffline: 'Афлайн',
        statusCached: 'Кэш',
        historyTitle: 'Апошнія разлікі',
        cats: {
            data: 'Даныя',
            length: 'Даўжыня',
            weight: 'Маса',
            speed: 'Хуткасць',
            time: 'Час',
            temperature: 'Тэмпература',
            currency: 'Валюты'
        },
        units: {
            data: { Bit: 'Біт', Byte: 'Байт', KB: 'Кілабайт', MB: 'Мегабайт', GB: 'Гігабайт', TB: 'Тэрабайт', PB: 'Петабайт' },
            length: { mm: 'Міліметр', cm: 'Сантыметр', m: 'Метр', km: 'Кіламетр', in: 'Цаля', ft: 'Фут', yd: 'Ярд', mi: 'Міля' },
            weight: { mg: 'Міліграм', g: 'Грам', kg: 'Кілаграм', t: 'Тона', lb: 'Фунт', oz: 'Унцыя' },
            speed: { kmh: 'Км/г', mph: 'Мілі/г', ms: 'Метры/с', kn: 'Вузлы' },
            time: { ms: 'Мілісекунды', s: 'Секунды', m: 'Хвіліны', h: 'Гадзіны', d: 'Дні', wk: 'Тыдні' },
            temperature: { C: 'Цэльсій (°C)', F: 'Фарэнгейт (°F)', K: 'Кельвін (K)' },
            currency: { USD: 'USD — Долар', EUR: 'EUR — Еўра', RUB: 'RUB — Рубель', GBP: 'GBP — Фунт', CNY: 'CNY — Юань', JPY: 'JPY — Іена', KZT: 'KZT — Тэнге', BYN: 'BYN — Бел. рубель', UAH: 'UAH — Грыўня', UZS: 'UZS — Сум' }
        }
    },
    uk: {
        locale: 'uk-UA',
        appTitle: 'Конвертер',
        appDesc: 'Миттєвий переклад величин, часу та валют',
        labelCategory: 'Категорія вимірювань',
        labelFrom: 'З',
        labelTo: 'В',
        clear: 'Очистити',
        copy: 'Копіювати',
        copied: 'Скопійовано',
        placeholderResult: 'Результат',
        errorNum: 'Введіть коректне числове значення',
        toastCopy: 'Результат скопійовано!',
        toastSaved: 'Збережено в історію',
        toastRatesOk: 'Курси валют оновлено',
        toastRatesErr: 'Немає мережі — резервні курси',
        swapTitle: 'Поміняти місцями (Ctrl+Shift+S)',
        copyTitle: 'Скопіювати результат',
        saveTitle: 'Зберегти в історію',
        themeTitle: 'Змінити тему',
        langTitle: 'Вибрати мову',
        refreshTitle: 'Оновити курси',
        negateTitle: 'Змінити знак (±)',
        deleteItemTitle: 'Видалити з історії',
        statusOnline: 'Онлайн',
        statusOffline: 'Офлайн',
        statusCached: 'Кеш',
        historyTitle: 'Останні розрахунки',
        cats: {
            data: 'Дані',
            length: 'Довжина',
            weight: 'Маса',
            speed: 'Швидкість',
            time: 'Час',
            temperature: 'Температура',
            currency: 'Валюти'
        },
        units: {
            data: { Bit: 'Біт (bit)', Byte: 'Байт (B)', KB: 'Кілобайт (KB)', MB: 'Мегабайт (MB)', GB: 'Гігабайт (GB)', TB: 'Терабайт (TB)', PB: 'Петабайт (PB)' },
            length: { mm: 'Міліметр (мм)', cm: 'Сантиметр (см)', m: 'Метр (м)', km: 'Кілометр (км)', in: 'Дюйм (in)', ft: 'Фут (ft)', yd: 'Ярд (yd)', mi: 'Миля (mi)' },
            weight: { mg: 'Міліграм (мг)', g: 'Грам (г)', kg: 'Кілограм (кг)', t: 'Тонна (т)', lb: 'Фунт (lb)', oz: 'Унція (oz)' },
            speed: { kmh: 'Км/год', mph: 'Милі/год', ms: 'Метри/с', kn: 'Вузли' },
            time: { ms: 'Мілісекунди', s: 'Секунди', m: 'Хвилини', h: 'Години', d: 'Дні', wk: 'Тижні' },
            temperature: { C: 'Цельсій (°C)', F: 'Фаренгейт (°F)', K: 'Кельвін (K)' },
            currency: { USD: 'USD — Долар', EUR: 'EUR — Євро', RUB: 'RUB — Рубль', GBP: 'GBP — Фунт', CNY: 'CNY — Юань', JPY: 'JPY — Єна', KZT: 'KZT — Тенге', BYN: 'BYN — Біл. рубль', UAH: 'UAH — Гривня', UZS: 'UZS — Сум' }
        }
    },
    uz: {
        locale: 'uz-UZ',
        appTitle: 'Konverter',
        appDesc: 'Birliklar, vaqt va valyutalarni tezkor oʻgirish',
        labelCategory: 'Oʻlchov toifasi',
        labelFrom: 'Dan',
        labelTo: 'Ga',
        clear: 'Tozalash',
        copy: 'Nusxalash',
        copied: 'Nusxalandi',
        placeholderResult: 'Natija',
        errorNum: 'Toʻgʻri raqamli qiymat kiriting',
        toastCopy: 'Natija nusxalandi!',
        toastSaved: 'Tarixga saqlandi',
        toastRatesOk: 'Valyuta kurslari yangilandi',
        toastRatesErr: 'Tarmoq yoʻq — zaxira kurslar',
        swapTitle: 'Oʻrnini almashtirish (Ctrl+Shift+S)',
        copyTitle: 'Natijani nusxalash',
        saveTitle: 'Tarixga saqlash',
        themeTitle: 'Mavzuni oʻzgartirish',
        langTitle: 'Tilni tanlash',
        refreshTitle: 'Kurslarni yangilash',
        negateTitle: 'Belgi almashtirish (±)',
        deleteItemTitle: 'Tarixdan oʻchirish',
        statusOnline: 'Onlayn',
        statusOffline: 'Oflayn',
        statusCached: 'Kesh',
        historyTitle: 'Soʻnggi hisoblar',
        cats: {
            data: 'Maʼlumot',
            length: 'Uzunlik',
            weight: 'Vazn',
            speed: 'Tezlik',
            time: 'Vaqt',
            temperature: 'Harorat',
            currency: 'Valyuta'
        },
        units: {
            data: { Bit: 'Bit', Byte: 'Bayt', KB: 'Kilobayt', MB: 'Megabayt', GB: 'Gigabayt', TB: 'Terabayt', PB: 'Petabayt' },
            length: { mm: 'Millimetr', cm: 'Santimetr', m: 'Metr', km: 'Kilometr', in: 'Dyuym', ft: 'Fut', yd: 'Yard', mi: 'Mil' },
            weight: { mg: 'Milligramm', g: 'Gramm', kg: 'Kilogramm', t: 'Tonna', lb: 'Funt', oz: 'Untsiya' },
            speed: { kmh: 'Km/soat', mph: 'Mil/soat', ms: 'Metr/s', kn: 'Uzel' },
            time: { ms: 'Millisoniya', s: 'Soniya', m: 'Daqiqa', h: 'Soat', d: 'Kun', wk: 'Hafta' },
            temperature: { C: 'Selsiy (°C)', F: 'Farengeyt (°F)', K: 'Kelvin (K)' },
            currency: { USD: 'USD — Dollar', EUR: 'EUR — Yevro', RUB: 'RUB — Rubl', GBP: 'GBP — Funt', CNY: 'CNY — Yuan', JPY: 'JPY — Iyena', KZT: 'KZT — Tenge', BYN: 'BYN — Bel. rubl', UAH: 'UAH — Grivna', UZS: 'UZS — Soʻm' }
        }
    }
};

// SVG-иконки копирования
const COPY_SVG = `
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
`;
const CHECK_SVG = `<polyline points="20 6 9 17 4 12"></polyline>`;

// Состояние приложения
let currentLang = 'ru';
let currentCategory = 'data';
let isLightTheme = false;
let ratesMode = 'offline'; // 'online' | 'cached' | 'offline'
let ratesUpdatedAt = null;
let conversionHistory = [];
let swapAngle = 0;

// Ссылки на DOM
const metaThemeColor = document.getElementById('metaThemeColor');
const langSwitcher = document.getElementById('langSwitcher');
const langToggleBtn = document.getElementById('langToggleBtn');
const activeLangFlag = document.getElementById('activeLangFlag');
const activeLangCode = document.getElementById('activeLangCode');
const langDropdown = document.getElementById('langDropdown');

const themeToggleBtn = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const dateDisplay = document.getElementById('currentDate');
const timeDisplay = document.getElementById('currentTime');

const categoryTabs = document.getElementById('categoryTabs');
const currencyMeta = document.getElementById('currencyMeta');
const currencyStatus = document.getElementById('currencyStatus');
const currencyStatusText = document.getElementById('currencyStatusText');
const ratesUpdatedTime = document.getElementById('ratesUpdatedTime');
const refreshRatesBtn = document.getElementById('refreshRatesBtn');

const inputCard = document.querySelector('.input-card');
const inputValueInput = document.getElementById('inputValue');
const outputValueInput = document.getElementById('outputValue');
const inputUnitSelect = document.getElementById('inputUnit');
const outputUnitSelect = document.getElementById('outputUnit');

const negateBtn = document.getElementById('negateBtn');
const clearBtn = document.getElementById('clearBtn');
const swapBtn = document.getElementById('swapBtn');
const copyBtn = document.getElementById('copyBtn');
const copyIcon = document.getElementById('copyIcon');
const copyBtnText = document.getElementById('copyBtnText');
const saveHistoryBtn = document.getElementById('saveHistoryBtn');
const formulaText = document.getElementById('formulaText');
const errorMessage = document.getElementById('errorMessage');
const toastMessage = document.getElementById('toastMessage');

const historySection = document.getElementById('historySection');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

// Инициализация
function init() {
    loadSavedPreferences();
    loadCachedRates();
    applyTheme(isLightTheme);
    renderLanguageMenu();

    setActiveCategoryTab(currentCategory);
    updateUIStrings();
    restoreUnitsOrDefaults();

    startClock();
    calculateConversion();
    renderHistory();
    fetchCurrencies(false);
    setupEventListeners();
}

// Загрузка настроек из localStorage
function loadSavedPreferences() {
    try {
        const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
        if (savedTheme === 'light') isLightTheme = true;

        const savedLang = localStorage.getItem(STORAGE_KEYS.lang);
        if (savedLang) {
            // Совместимость со старыми ключами
            const migrated = savedLang === 'zh' ? 'zh-CN' : savedLang === 'be' ? 'by' : savedLang;
            if (i18n[migrated]) currentLang = migrated;
        }

        const savedStateRaw = localStorage.getItem(STORAGE_KEYS.state);
        if (savedStateRaw) {
            const parsed = JSON.parse(savedStateRaw);
            if (parsed.category && conversionData[parsed.category]) {
                currentCategory = parsed.category;
            }
            if (typeof parsed.inputValue === 'string') {
                inputValueInput.value = parsed.inputValue;
            }
        }

        const savedHistoryRaw = localStorage.getItem(STORAGE_KEYS.history);
        if (savedHistoryRaw) {
            const parsedHistory = JSON.parse(savedHistoryRaw);
            if (Array.isArray(parsedHistory)) {
                conversionHistory = parsedHistory.slice(0, 6);
            }
        }
    } catch (err) {
        console.warn('Не удалось прочитать localStorage:', err);
    }
}

function loadCachedRates() {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.ratesCache);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.units) return;

        Object.keys(conversionData.currency.units).forEach((code) => {
            if (typeof parsed.units[code] === 'number' && parsed.units[code] > 0) {
                conversionData.currency.units[code] = parsed.units[code];
            }
        });
        if (parsed.updatedAt) {
            ratesUpdatedAt = new Date(parsed.updatedAt);
            ratesMode = 'cached';
        }
    } catch (err) {
        console.warn('Ошибка чтения кэша курсов:', err);
    }
}

function saveState() {
    try {
        localStorage.setItem(STORAGE_KEYS.state, JSON.stringify({
            category: currentCategory,
            inputUnit: inputUnitSelect.value,
            outputUnit: outputUnitSelect.value,
            inputValue: inputValueInput.value
        }));
    } catch (err) {
        console.warn('Ошибка сохранения состояния:', err);
    }
}

function restoreUnitsOrDefaults() {
    populateUnitSelects(currentCategory);
    const catConfig = conversionData[currentCategory];

    try {
        const savedStateRaw = localStorage.getItem(STORAGE_KEYS.state);
        if (savedStateRaw) {
            const parsed = JSON.parse(savedStateRaw);
            if (
                parsed.category === currentCategory &&
                catConfig.units[parsed.inputUnit] !== undefined &&
                catConfig.units[parsed.outputUnit] !== undefined
            ) {
                inputUnitSelect.value = parsed.inputUnit;
                outputUnitSelect.value = parsed.outputUnit;
                return;
            }
        }
    } catch (err) {
        // Игнорируем поврежденные данные
    }

    inputUnitSelect.value = catConfig.defaultFrom;
    outputUnitSelect.value = catConfig.defaultTo;
}

// =========================================================
// macOS 27 Liquid Glass меню выбора языка
// =========================================================
function renderLanguageMenu() {
    langDropdown.innerHTML = '';

    LANGUAGE_LIST.forEach((lang) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lang-option' + (lang.id === currentLang ? ' active' : '');
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', String(lang.id === currentLang));
        btn.dataset.lang = lang.id;

        btn.innerHTML = `
            <span class="lang-option-flag" aria-hidden="true">${lang.flag}</span>
            <span class="lang-option-name">${lang.name}</span>
            <span class="lang-option-code">${lang.code}</span>
            <svg class="lang-option-check" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
        `;

        btn.addEventListener('click', () => {
            selectLanguage(lang.id);
            closeLangMenu();
        });

        langDropdown.appendChild(btn);
    });

    const active = LANGUAGE_LIST.find((l) => l.id === currentLang) || LANGUAGE_LIST[0];
    activeLangFlag.textContent = active.flag;
    activeLangCode.textContent = active.code;
}

function toggleLangMenu() {
    const isOpen = !langDropdown.hidden;
    if (isOpen) {
        closeLangMenu();
    } else {
        langDropdown.hidden = false;
        langToggleBtn.setAttribute('aria-expanded', 'true');
    }
}

function closeLangMenu() {
    langDropdown.hidden = true;
    langToggleBtn.setAttribute('aria-expanded', 'false');
}

function selectLanguage(langId) {
    if (!i18n[langId] || langId === currentLang) return;
    currentLang = langId;
    try {
        localStorage.setItem(STORAGE_KEYS.lang, currentLang);
    } catch (err) {
        console.warn('Ошибка сохранения языка:', err);
    }
    renderLanguageMenu();
    updateUIStrings();
}

// Тема оформления
function applyTheme(light) {
    isLightTheme = light;
    document.documentElement.classList.toggle('light-theme', light);
    metaThemeColor.setAttribute('content', light ? '#e8f0fe' : '#070b16');

    if (light) {
        themeIcon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>`;
    } else {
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

    try {
        localStorage.setItem(STORAGE_KEYS.theme, light ? 'light' : 'dark');
    } catch (err) {
        console.warn('Не удалось сохранить тему:', err);
    }
}

// Обновление статуса курсов валют
function updateCurrencyStatusUI() {
    const t = i18n[currentLang];
    currencyStatus.classList.toggle('online', ratesMode === 'online');

    if (ratesMode === 'online') {
        currencyStatusText.textContent = t.statusOnline;
    } else if (ratesMode === 'cached') {
        currencyStatusText.textContent = t.statusCached;
    } else {
        currencyStatusText.textContent = t.statusOffline;
    }

    if (ratesUpdatedAt) {
        const locale = t.locale || 'ru-RU';
        ratesUpdatedTime.textContent = ratesUpdatedAt.toLocaleTimeString(locale, {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
        ratesUpdatedTime.hidden = false;
    } else {
        ratesUpdatedTime.hidden = true;
    }
}

// Мультиязычность
function updateUIStrings() {
    const t = i18n[currentLang];
    const langMeta = LANGUAGE_LIST.find((l) => l.id === currentLang);
    document.documentElement.lang = langMeta ? langMeta.htmlLang : 'ru';

    document.getElementById('appTitle').textContent = t.appTitle;
    document.getElementById('appDesc').textContent = t.appDesc;
    document.getElementById('labelCategory').textContent = t.labelCategory;
    document.getElementById('labelFrom').textContent = t.labelFrom;
    document.getElementById('labelTo').textContent = t.labelTo;
    document.getElementById('clearBtnText').textContent = t.clear;
    copyBtnText.textContent = t.copy;
    outputValueInput.placeholder = t.placeholderResult;
    errorMessage.textContent = t.errorNum;

    swapBtn.title = t.swapTitle;
    swapBtn.setAttribute('aria-label', t.swapTitle);
    copyBtn.title = t.copyTitle;
    saveHistoryBtn.title = t.saveTitle;
    saveHistoryBtn.setAttribute('aria-label', t.saveTitle);
    themeToggleBtn.title = t.themeTitle;
    themeToggleBtn.setAttribute('aria-label', t.themeTitle);
    langToggleBtn.title = t.langTitle;
    refreshRatesBtn.title = t.refreshTitle;
    refreshRatesBtn.setAttribute('aria-label', t.refreshTitle);
    negateBtn.title = t.negateTitle;
    negateBtn.setAttribute('aria-label', t.negateTitle);

    document.getElementById('historyTitle').textContent = t.historyTitle;
    clearHistoryBtn.textContent = t.clear;

    updateCurrencyStatusUI();

    Object.keys(t.cats).forEach((catKey) => {
        const btn = document.getElementById(`cat_${catKey}`);
        if (btn) btn.textContent = t.cats[catKey];
    });

    const prevIn = inputUnitSelect.value;
    const prevOut = outputUnitSelect.value;
    populateUnitSelects(currentCategory);

    if (prevIn && conversionData[currentCategory].units[prevIn] !== undefined) {
        inputUnitSelect.value = prevIn;
    }
    if (prevOut && conversionData[currentCategory].units[prevOut] !== undefined) {
        outputUnitSelect.value = prevOut;
    }

    updateClockDisplay();
    updateFormulaBar();
    renderHistory();
}

function populateUnitSelects(category) {
    const unitKeys = Object.keys(conversionData[category].units);
    const unitLabels = i18n[currentLang].units[category];

    inputUnitSelect.innerHTML = '';
    outputUnitSelect.innerHTML = '';

    unitKeys.forEach((key) => {
        const label = unitLabels[key] || key;

        const opt1 = document.createElement('option');
        opt1.value = key;
        opt1.textContent = label;

        const opt2 = document.createElement('option');
        opt2.value = key;
        opt2.textContent = label;

        inputUnitSelect.appendChild(opt1);
        outputUnitSelect.appendChild(opt2);
    });
}

function setActiveCategoryTab(category) {
    currentCategory = category;
    const tabs = categoryTabs.querySelectorAll('.cat-tab');
    tabs.forEach((tab) => {
        const isActive = tab.dataset.category === category;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
        if (isActive) {
            tab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    });

    currencyMeta.hidden = category !== 'currency';
    // Показываем кнопку ± только для категорий с отрицательными числами (температура)
    negateBtn.hidden = !conversionData[category].allowNegative;
}

// Живые дата и время с учетом выбранной локали
function updateClockDisplay() {
    const now = new Date();
    const locale = i18n[currentLang].locale || 'ru-RU';

    dateDisplay.textContent = now.toLocaleDateString(locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
    timeDisplay.textContent = now.toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
}

function startClock() {
    updateClockDisplay();
    setInterval(updateClockDisplay, 1000);
}

// Онлайн-курсы валют с кэшированием и защитой от сбоев
async function fetchCurrencies(showFeedback = false) {
    refreshRatesBtn.classList.add('spinning');
    try {
        const response = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' });
        if (!response.ok) throw new Error('HTTP ' + response.status);

        const data = await response.json();
        const rates = data.rates || {};
        const trackedCodes = Object.keys(conversionData.currency.units);

        trackedCodes.forEach((code) => {
            if (rates[code] && rates[code] > 0) {
                conversionData.currency.units[code] = 1 / rates[code];
            }
        });

        ratesMode = 'online';
        ratesUpdatedAt = new Date();
        try {
            localStorage.setItem(STORAGE_KEYS.ratesCache, JSON.stringify({
                units: conversionData.currency.units,
                updatedAt: ratesUpdatedAt.toISOString()
            }));
        } catch (err) {
            console.warn('Не удалось закэшировать курсы:', err);
        }

        updateCurrencyStatusUI();

        if (currentCategory === 'currency') {
            calculateConversion();
        }
        if (showFeedback) {
            showToast(i18n[currentLang].toastRatesOk);
        }
    } catch (error) {
        console.warn('API курсов недоступно:', error);
        ratesMode = ratesUpdatedAt ? 'cached' : 'offline';
        updateCurrencyStatusUI();
        if (showFeedback) {
            showToast(i18n[currentLang].toastRatesErr);
        }
    } finally {
        setTimeout(() => refreshRatesBtn.classList.remove('spinning'), 400);
    }
}

// Строгая валидация пользовательского ввода
function validateInput(value) {
    const allowNegative = conversionData[currentCategory].allowNegative;
    let normalized = value.replace(/,/g, '.').replace(/\s+/g, '');

    if (allowNegative) {
        normalized = normalized.replace(/[^\d.-]/g, '');
        const isNeg = normalized.startsWith('-');
        normalized = normalized.replace(/-/g, '');
        if (isNeg) normalized = '-' + normalized;
    } else {
        normalized = normalized.replace(/[^\d.]/g, '');
    }

    const parts = normalized.split('.');
    if (parts.length > 2) {
        normalized = parts[0] + '.' + parts.slice(1).join('');
    }

    return normalized;
}

// Переключение знака (±) — удобно для ввода минусовых температур на телефоне
function toggleSign() {
    if (!conversionData[currentCategory].allowNegative) return;
    const val = inputValueInput.value.trim();

    if (val === '' || val === '0') {
        inputValueInput.value = '-';
    } else if (val.startsWith('-')) {
        inputValueInput.value = val.slice(1);
    } else {
        inputValueInput.value = '-' + val;
    }

    calculateConversion();
    inputValueInput.focus();
}

// Точный математический расчет
function convertValue(value, category, fromUnit, toUnit) {
    if (category === 'temperature') {
        let celsius = value;
        if (fromUnit === 'F') celsius = (value - 32) * (5 / 9);
        else if (fromUnit === 'K') celsius = value - 273.15;

        if (toUnit === 'F') return celsius * (9 / 5) + 32;
        if (toUnit === 'K') return celsius + 273.15;
        return celsius;
    }

    const units = conversionData[category].units;
    const valueInBase = value * units[fromUnit];
    return valueInBase / units[toUnit];
}

// Аккуратное форматирование числа
function formatResult(num) {
    if (!Number.isFinite(num)) return '';
    if (Object.is(num, -0) || Math.abs(num) === 0) return '0';

    const abs = Math.abs(num);
    if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) {
        return num.toPrecision(7).replace(/\.?0+e/, 'e');
    }

    const precision = currentCategory === 'currency' ? 4 : 8;
    const rounded = Number(num.toFixed(precision));
    return String(rounded);
}

function calculateConversion() {
    const rawValue = inputValueInput.value;

    if (rawValue.trim() === '' || rawValue === '-' || rawValue === '.' || rawValue === '-.') {
        outputValueInput.value = '';
        hideError();
        updateFormulaBar();
        saveState();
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

    const fromUnit = inputUnitSelect.value;
    const toUnit = outputUnitSelect.value;
    const result = convertValue(parsedValue, currentCategory, fromUnit, toUnit);

    outputValueInput.value = formatResult(result);
    updateFormulaBar();
    saveState();
}

function updateFormulaBar() {
    const fromUnit = inputUnitSelect.value;
    const toUnit = outputUnitSelect.value;
    if (!fromUnit || !toUnit) return;

    const unitSample = convertValue(1, currentCategory, fromUnit, toUnit);
    formulaText.textContent = `1 ${fromUnit} = ${formatResult(unitSample)} ${toUnit}`;
}

function showError() {
    errorMessage.classList.add('visible');
    inputCard.classList.add('has-error');
}

function hideError() {
    errorMessage.classList.remove('visible');
    inputCard.classList.remove('has-error');
}

// Реверс (Swap) с плавным накоплением угла поворота
function handleSwap() {
    const temp = inputUnitSelect.value;
    inputUnitSelect.value = outputUnitSelect.value;
    outputUnitSelect.value = temp;

    swapAngle += 180;
    swapBtn.style.setProperty('--swap-rot', `${swapAngle}deg`);
    calculateConversion();
}

// Копирование в буфер обмена
let copyResetTimeout;
function copyToClipboard() {
    const val = outputValueInput.value;
    if (!val) return;

    const onSuccess = () => {
        copyBtn.classList.add('copied');
        copyIcon.innerHTML = CHECK_SVG;
        copyBtnText.textContent = i18n[currentLang].copied;
        showToast(i18n[currentLang].toastCopy);
        addToHistory();

        clearTimeout(copyResetTimeout);
        copyResetTimeout = setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyIcon.innerHTML = COPY_SVG;
            copyBtnText.textContent = i18n[currentLang].copy;
        }, 1400);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(onSuccess).catch(() => fallbackCopy(val, onSuccess));
    } else {
        fallbackCopy(val, onSuccess);
    }
}

function fallbackCopy(text, callback) {
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.style.position = 'fixed';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
        document.execCommand('copy');
        callback();
    } catch (err) {
        console.error('Ошибка копирования:', err);
    }
    document.body.removeChild(tempInput);
}

// История конвертаций
function addToHistory(showNotice = false) {
    const inputVal = inputValueInput.value.trim();
    const outputVal = outputValueInput.value.trim();
    if (!inputVal || !outputVal) return;

    const entry = {
        category: currentCategory,
        fromUnit: inputUnitSelect.value,
        toUnit: outputUnitSelect.value,
        inputVal,
        outputVal
    };

    const duplicateIndex = conversionHistory.findIndex(
        (item) =>
            item.category === entry.category &&
            item.fromUnit === entry.fromUnit &&
            item.toUnit === entry.toUnit &&
            item.inputVal === entry.inputVal
    );
    if (duplicateIndex !== -1) {
        conversionHistory.splice(duplicateIndex, 1);
    }

    conversionHistory.unshift(entry);
    conversionHistory = conversionHistory.slice(0, 6);

    persistHistory();
    renderHistory();
    if (showNotice) {
        showToast(i18n[currentLang].toastSaved);
    }
}

function persistHistory() {
    try {
        localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(conversionHistory));
    } catch (err) {
        console.warn('Не удалось сохранить историю:', err);
    }
}

function removeHistoryItem(index) {
    conversionHistory.splice(index, 1);
    persistHistory();
    renderHistory();
}

function renderHistory() {
    if (!conversionHistory.length) {
        historySection.hidden = true;
        historyList.innerHTML = '';
        return;
    }

    const t = i18n[currentLang];
    historySection.hidden = false;
    historyList.innerHTML = '';

    conversionHistory.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'history-item';

        const expr = document.createElement('span');
        expr.className = 'history-expr';
        expr.textContent = `${item.inputVal} ${item.fromUnit} → ${item.outputVal} ${item.toUnit}`;

        const meta = document.createElement('div');
        meta.className = 'history-meta';

        const badge = document.createElement('span');
        badge.className = 'history-cat';
        badge.textContent = t.cats[item.category] || item.category;

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'history-delete';
        delBtn.title = t.deleteItemTitle;
        delBtn.setAttribute('aria-label', t.deleteItemTitle);
        delBtn.textContent = '×';
        delBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeHistoryItem(index);
        });

        meta.appendChild(badge);
        meta.appendChild(delBtn);

        li.appendChild(expr);
        li.appendChild(meta);

        li.addEventListener('click', () => {
            setActiveCategoryTab(item.category);
            populateUnitSelects(item.category);
            inputUnitSelect.value = item.fromUnit;
            outputUnitSelect.value = item.toUnit;
            inputValueInput.value = item.inputVal;
            calculateConversion();
        });

        historyList.appendChild(li);
    });
}

function clearHistory() {
    conversionHistory = [];
    try {
        localStorage.removeItem(STORAGE_KEYS.history);
    } catch (err) {
        console.warn('Не удалось очистить историю:', err);
    }
    renderHistory();
}

// Toast-уведомление
let toastTimeout;
function showToast(message) {
    toastMessage.textContent = message;
    toastMessage.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toastMessage.classList.remove('show');
    }, 2200);
}

// Слушатели событий
function setupEventListeners() {
    langToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleLangMenu();
    });

    document.addEventListener('click', (e) => {
        if (!langSwitcher.contains(e.target)) {
            closeLangMenu();
        }
    });

    themeToggleBtn.addEventListener('click', () => {
        applyTheme(!isLightTheme);
    });

    categoryTabs.addEventListener('click', (e) => {
        const tab = e.target.closest('.cat-tab');
        if (!tab) return;

        const nextCategory = tab.dataset.category;
        if (nextCategory === currentCategory) return;

        setActiveCategoryTab(nextCategory);
        populateUnitSelects(nextCategory);

        const cfg = conversionData[nextCategory];
        inputUnitSelect.value = cfg.defaultFrom;
        outputUnitSelect.value = cfg.defaultTo;

        // Очищаем минус, если новая категория его не допускает
        const validated = validateInput(inputValueInput.value);
        if (validated !== inputValueInput.value) {
            inputValueInput.value = validated;
        }

        calculateConversion();
    });

    inputUnitSelect.addEventListener('change', calculateConversion);
    outputUnitSelect.addEventListener('change', calculateConversion);

    inputValueInput.addEventListener('input', function () {
        const cursorPos = this.selectionStart;
        const oldVal = this.value;
        const newVal = validateInput(oldVal);

        if (oldVal !== newVal) {
            this.value = newVal;
            const delta = oldVal.length - newVal.length;
            const nextPos = Math.max(0, (cursorPos || 0) - delta);
            this.setSelectionRange(nextPos, nextPos);
        }

        calculateConversion();
    });

    inputValueInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            addToHistory(true);
        } else if (e.key === 'Escape') {
            inputValueInput.value = '';
            calculateConversion();
        }
    });

    negateBtn.addEventListener('click', toggleSign);

    clearBtn.addEventListener('click', () => {
        inputValueInput.value = '';
        calculateConversion();
        inputValueInput.focus();
    });

    swapBtn.addEventListener('click', handleSwap);
    copyBtn.addEventListener('click', copyToClipboard);
    saveHistoryBtn.addEventListener('click', () => addToHistory(true));
    clearHistoryBtn.addEventListener('click', clearHistory);
    refreshRatesBtn.addEventListener('click', () => fetchCurrencies(true));

    // Глобальные горячие клавиши
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !langDropdown.hidden) {
            closeLangMenu();
            langToggleBtn.focus();
        } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 's') {
            e.preventDefault();
            handleSwap();
        }
    });
}

document.addEventListener('DOMContentLoaded', init);
