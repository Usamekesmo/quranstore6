// ==================================================================
// =================== ملف script.js (النسخة النهائية) ===================
// ==================================================================

// ==================================================================
// الجزء 1/6: التهيئة، المتغيرات العامة، والدوال المساعدة
// ==================================================================

// --- 1. تهيئة Supabase ---
const SUPABASE_URL = 'https://vbmcyxemoykdeswxqaoi.supabase.co'; 
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZibWN5eGVtb3lrZGVzd3hxYW9pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYwMjY0NzksImV4cCI6MjA3MTYwMjQ3OX0.vl39FLZdzIsCbv1a9L36V5YkrAWUL0kyaAYD0KCf9VY';

if (!window.supabase) {
    console.error("Supabase client is not loaded.");
    alert("خطأ في تهيئة التطبيق. الرجاء المحاولة مرة أخرى.");
}
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);


// --- 2. تعريف عناصر الواجهة (DOM Elements) ---
// الشاشات الرئيسية
const splashScreen = document.getElementById('splash-screen');
const loginScreen = document.getElementById('login-screen');
const mainScreen = document.getElementById('main-screen');
const customTestSetupScreen = document.getElementById('custom-test-setup-screen');
const testScreen = document.getElementById('test-screen');
const resultsScreen = document.getElementById('results-screen');
const storeScreen = document.getElementById('store-screen');
const profileScreen = document.getElementById('profile-screen');
const hifzTreeScreen = document.getElementById('hifz-tree-screen');
const leaderboardScreen = document.getElementById('leaderboard-screen');
const planScreen = document.getElementById('plan-screen');
const ringsScreen = document.getElementById('rings-screen');
const ringDetailsScreen = document.getElementById('ring-details-screen');
const adminPanelScreen = document.getElementById('admin-panel-screen');

// عناصر المصادقة
const usernameInput = document.getElementById('username-input');
const emailInput = document.getElementById('email-input');
const passwordInput = document.getElementById('password-input');
const authFormTitle = document.getElementById('auth-form-title');
const authActionButton = document.getElementById('auth-action-button');
const authToggleMessage = document.getElementById('auth-toggle-message');
const authError = document.getElementById('auth-error');

// عناصر الشاشة الرئيسية
const welcomeMessage = document.getElementById('welcome-message');
const userStats = document.getElementById('user-stats');
const startTestButton = document.getElementById('start-test-button');
const startReviewButton = document.getElementById('start-review-button');
const profileButton = document.getElementById('profile-button');
const storeButton = document.getElementById('store-button');
const hifzTreeButton = document.getElementById('hifz-tree-button');
const leaderboardButton = document.getElementById('leaderboard-button');
const planButton = document.getElementById('plan-button');
const ringsButton = document.getElementById('rings-button');
const logoutButton = document.getElementById('logout-button');

// عناصر شاشة الاختبار والنتائج
const progressBar = document.getElementById('progress-bar');
const questionTitle = document.getElementById('question-title');
const questionContainer = document.getElementById('question-container');
const optionsContainer = document.getElementById('options-container');
const submitAnswerButton = document.getElementById('submit-answer-button');
const nextQuestionButton = document.getElementById('next-question-button');
const resultsSummary = document.getElementById('results-summary');
const resultsXp = document.getElementById('results-xp');
const resultsDiamonds = document.getElementById('results-diamonds');
const backToMainButton = document.getElementById('back-to-main-button');

// عناصر لوحة التحكم
const dbTableSelect = document.getElementById('db-table-select');
let dbTableContainer = document.getElementById('db-table-container'); // let because we re-assign it
const addNewRowBtn = document.getElementById('add-new-row-btn');
const dbSearchInput = document.getElementById('db-search-input');

// عناصر النوافذ المنبثقة (Modals)
const customModal = document.getElementById('custom-modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalCloseButton = document.getElementById('modal-close-button');


// --- 3. متغيرات حالة التطبيق ---
let currentUser = null;
let allStoreItems = [];
let availableAyahs = [];
let testQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let isSignupMode = false;
let userOrderSelection = [];
let selectedButtons = [];
let answersPieChart = null;
let currentRingListener = null; 
let currentChatListener = null;
let GAME_CONFIG = null; // سيحمل كل قواعد اللعبة
let currentPage = 0;
const ROWS_PER_PAGE = 25;
let currentSearchTerm = '';


// --- 4. ثوابت وإعدادات التطبيق ---
const questionTypeNames = {
    'complete_ayah': 'إكمال آية',
    'order_words': 'ترتيب كلمات',
    'order_ayahs': 'ترتيب آيات',
    'audio_next_ayah': 'تحديد الآية التالية (صوتي)',
    'multiple_choice': 'اختيار من متعدد (مخصص)'
};


// --- 5. دوال مساعدة عامة ---
/**
 * يعرض شاشة محددة ويخفي الأخرى.
 * @param {HTMLElement} screenToShow - العنصر الخاص بالشاشة المراد عرضها.
 */
function showScreen(screenToShow) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screenToShow.classList.add('active');
    const backButton = screenToShow.querySelector('.back-button');
    if (backButton && !backButton.id.includes('admin')) {
        backButton.onclick = () => {
            updateMainScreen();
            showScreen(mainScreen);
        };
    }
}

/**
 * يعرض نافذة منبثقة (modal) بعنوان ورسالة محددة.
 * @param {string} title - عنوان النافذة.
 * @param {string} message - محتوى الرسالة (يمكن أن يحتوي على HTML).
 */
function showModal(title, message) {
    modalTitle.innerHTML = title;
    modalMessage.innerHTML = message;
    customModal.style.display = 'flex';
}

/**
 * يسجل إجراءً مهماً في سجل نشاط المستخدم.
 * @param {string} userId - معرف المستخدم.
 * @param {string} action - وصف الإجراء.
 */
async function logUserActivity(userId, action) {
    if (!userId) return;
    try {
        await supabase.from('activity_log').insert([{ user_id: userId, action: action }]);
    } catch (error) {
        console.error("فشل تسجيل النشاط:", error);
    }
}
// ==================================================================
// الجزء 2/6: تهيئة التطبيق والمصادقة
// ==================================================================

/**
 * الدالة الرئيسية التي تبدأ التطبيق وتراقب حالة المصادقة.
 */
async function initializeApp() {
    showScreen(splashScreen);

    // جلب إعدادات اللعبة وتخزينها كخطوة أولى
    await fetchGameConfig();
    if (!GAME_CONFIG) return; // إيقاف التطبيق إذا فشل تحميل الإعدادات

    // الاستماع لتغيرات حالة المصادقة في Supabase
    supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
            await fetchStoreItems();
            await loadUserData(session.user.id);
        } else if (event === 'SIGNED_OUT') {
            currentUser = null;
            if (currentRingListener) supabase.removeChannel(currentRingListener);
            if (currentChatListener) supabase.removeChannel(currentChatListener);
            setupAuthScreen();
            showScreen(loginScreen);
        }
    });

    // التحقق من الجلسة الحالية عند تحميل الصفحة لأول مرة
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
        await fetchStoreItems();
        await loadUserData(session.user.id);
    } else {
        setupAuthScreen();
        showScreen(loginScreen);
    }
}

/**
 * جلب وتخزين إعدادات اللعبة الأساسية من قاعدة البيانات.
 */
async function fetchGameConfig() {
    try {
        const { data: rulesData, error: rulesError } = await supabase.from('game_rules').select('*').single();
        const { data: levelsData, error: levelsError } = await supabase.from('levels').select('*').order('level');
        const { data: stagesData, error: stagesError } = await supabase.from('stages').select('*').order('id');

        if (rulesError || levelsError || stagesError) {
            throw new Error(rulesError?.message || levelsError?.message || stagesError?.message);
        }

        GAME_CONFIG = {
            rules: rulesData,
            levels: levelsData,
            stages: stagesData
        };
        console.log("Game configuration loaded successfully:", GAME_CONFIG);

    } catch (error) {
        console.error("FATAL: Could not load game configuration.", error);
        document.body.innerHTML = `<div style="padding: 20px; text-align: center;"><h1>خطأ فادح</h1><p>لا يمكن تحميل إعدادات التطبيق الأساسية. الرجاء المحاولة مرة أخرى لاحقاً.</p></div>`;
    }
}

/**
 * إعداد واجهة تسجيل الدخول/الإنشاء لأول مرة.
 */
function setupAuthScreen() {
    if (!authActionButton.dataset.listener) {
        authActionButton.addEventListener('click', handleAuthAction);
        document.getElementById('toggle-to-signup').addEventListener('click', toggleAuthMode);
        authActionButton.dataset.listener = 'true';
    }
    isSignupMode = false;
    updateAuthFormUI();
}

/**
 * التبديل بين وضع تسجيل الدخول ووضع إنشاء حساب جديد.
 * @param {Event} e - كائن الحدث.
 */
function toggleAuthMode(e) {
    if (e) e.preventDefault();
    isSignupMode = !isSignupMode;
    updateAuthFormUI();
}

/**
 * تحديث واجهة نموذج المصادقة بناءً على الوضع الحالي (دخول/إنشاء).
 */
function updateAuthFormUI() {
    authError.style.display = 'none';
    emailInput.value = '';
    passwordInput.value = '';
    usernameInput.value = '';

    if (isSignupMode) {
        authFormTitle.textContent = 'أنشئ حساباً جديداً للبدء';
        usernameInput.style.display = 'block';
        authActionButton.textContent = 'إنشاء حساب';
        authToggleMessage.innerHTML = 'لديك حساب بالفعل؟ <a href="#" id="toggle-to-login">سجل الدخول</a>';
        const toggleLink = document.getElementById('toggle-to-login');
        if (toggleLink) toggleLink.onclick = toggleAuthMode; 
    } else {
        authFormTitle.textContent = 'الرجاء تسجيل الدخول للمتابعة';
        usernameInput.style.display = 'none';
        authActionButton.textContent = 'تسجيل الدخول';
        authToggleMessage.innerHTML = 'ليس لديك حساب؟ <a href="#" id="toggle-to-signup">أنشئ حساباً جديداً</a>';
        const toggleLink = document.getElementById('toggle-to-signup');
        if (toggleLink) toggleLink.onclick = toggleAuthMode;
    }
}

/**
 * التعامل مع إجراء المصادقة (تسجيل الدخول أو إنشاء حساب).
 */
async function handleAuthAction() {
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const username = usernameInput.value.trim();
    authActionButton.disabled = true;
    authActionButton.textContent = 'جارٍ التنفيذ...';
    authError.style.display = 'none';

    try {
        if (isSignupMode) {
            if (username === "" || email === "" || password === "") throw new Error("الرجاء ملء جميع الحقول.");
            
            const { data, error: signUpError } = await supabase.auth.signUp({
                email: email,
                password: password,
                options: { data: { username: username } }
            });

            if (signUpError) throw signUpError;
            if (data.user) {
                if (data.user.identities && data.user.identities.length === 0) {
                     showModal("تحقق من بريدك الإلكتروني", "تم إرسال رابط تفعيل إلى بريدك الإلكتروني. الرجاء الضغط عليه لتفعيل حسابك قبل تسجيل الدخول.");
                } else {
                    await logUserActivity(data.user.id, "أنشأ حسابًا جديدًا.");
                }
            }
        } else {
            if (email === "" || password === "") throw new Error("الرجاء إدخال البريد الإلكتروني وكلمة المرور.");
            const { error: signInError } = await supabase.auth.signInWithPassword({ email: email, password: password });
            if (signInError) throw signInError;
        }
    } catch (error) {
        authError.textContent = error.message;
        authError.style.display = 'block';
    } finally {
        authActionButton.disabled = false;
        updateAuthFormUI();
    }
}

/**
 * التعامل مع تسجيل الخروج.
 */
async function handleLogout() {
    if (currentUser) {
        await logUserActivity(currentUser.id, "سجل الخروج من التطبيق.");
    }
    const { error } = await supabase.auth.signOut();
    if (error) console.error('Error logging out:', error);
}
// ==================================================================
// الجزء 3/6: بيانات المستخدم، المكافآت، والمستويات
// ==================================================================

/**
 * تحميل بيانات المستخدم من Supabase وعرض الشاشة الرئيسية.
 */
async function loadUserData(uid) {
    try {
        const { data, error } = await supabase.from('profiles').select('*').eq('id', uid).single();

        if (error) {
            if (error.code === 'PGRST116') { 
                 console.error("Profile not found for user:", uid, "Logging out.");
                 handleLogout();
                 return;
            }
            throw error;
        }

        if (data) {
            if (data.is_blocked) {
                showModal("الحساب محظور", "تم حظر هذا الحساب من قبل الإدارة.");
                handleLogout();
                return;
            }
            currentUser = data; // استخدام البيانات كما هي من قاعدة البيانات
            await logUserActivity(uid, "سجل الدخول إلى التطبيق.");
            await processDailyLogin();
            updateMainScreen();
            showScreen(mainScreen);
        } else {
            handleLogout();
        }
    } catch (error) {
        console.error("خطأ في تحميل بيانات المستخدم:", error);
        showModal("خطأ فادح", "فشل الاتصال بقاعدة البيانات.");
    }
}

/**
 * حفظ بيانات المستخدم الحالية في Supabase.
 */
async function saveUserData() {
    if (!currentUser || !currentUser.id) return;
    // نقوم بإزالة أي مفاتيح إضافية قد تكون أضيفت محلياً قبل الإرسال
    const { id, ...dataToUpdate } = currentUser;
    const { error } = await supabase.from('profiles').update(dataToUpdate).eq('id', id);
    if (error) console.error('فشل تحديث بيانات المستخدم:', error);
}

/**
 * معالجة مكافأة الدخول اليومي بناءً على القواعد الديناميكية.
 */
async function processDailyLogin() {
    const today = new Date().toISOString().split('T')[0];
    if (currentUser.last_login_date !== today) {
        const dailyDiamondReward = GAME_CONFIG.rules.diamond_values.daily_login;
        currentUser.diamonds += dailyDiamondReward;
        currentUser.last_login_date = today;
        showModal("🎁 مكافأة الدخول اليومي", `لقد حصلت على ${dailyDiamondReward} ألماسة لتسجيل دخولك اليوم!`);
        await logUserActivity(currentUser.id, `حصل على مكافأة الدخول اليومي (+${dailyDiamondReward} ألماسة).`);
        await saveUserData();
    }
}

/**
 * يحدد مستوى ولقب المستخدم بناءً على نقاط خبرته، باستخدام جدول المستويات الديناميكي.
 * @param {number} xp - إجمالي نقاط خبرة المستخدم.
 * @returns {object} - كائن يحتوي على المستوى واللقب الحالي. { level: number, title: string }
 */
function calculateLevel(xp) {
    if (!GAME_CONFIG || !GAME_CONFIG.levels) {
        return { level: 1, title: "مبتدئ" };
    }
    let currentLevelInfo = { level: 1, title: "مبتدئ" };
    // نبحث من أعلى مستوى إلى أقل مستوى لضمان الحصول على المستوى الصحيح
    for (let i = GAME_CONFIG.levels.length - 1; i >= 0; i--) {
        const levelData = GAME_CONFIG.levels[i];
        if (xp >= levelData.xp_required) {
            currentLevelInfo = {
                level: levelData.level,
                title: levelData.title_ar
            };
            break;
        }
    }
    return currentLevelInfo;
}

/**
 * جلب بيانات المتجر.
 */
async function fetchStoreItems() {
    try {
        const { data, error } = await supabase.from('store_items').select('*');
        if (error) throw error;
        allStoreItems = data || [];
    } catch (error) {
        console.error("فشل في تحميل بضائع المتجر:", error);
    }
}

/**
 * عرض واجهة المتجر.
 */
function displayStore() {
    const storeDiamondsBalance = document.getElementById('store-diamonds-balance');
    const storeItemsContainer = document.getElementById('store-items-container');
    
    storeDiamondsBalance.textContent = currentUser.diamonds;
    storeItemsContainer.innerHTML = '';
    if (allStoreItems.length === 0) {
        storeItemsContainer.innerHTML = '<p>المتجر فارغ حالياً.</p>';
        return;
    }
    allStoreItems.forEach(item => {
        const isOwned = currentUser.owned_items.includes(item.id);
        const itemDiv = document.createElement('div');
        itemDiv.className = 'store-item';
        itemDiv.innerHTML = `
            <div><h4>${item.name}</h4><p>${item.description}</p></div>
            <button class="buy-button" onclick="buyItem('${item.id}')" ${isOwned ? 'disabled' : ''}>
                ${isOwned ? 'تم الشراء' : `${item.price} 💎`}
            </button>
        `;
        storeItemsContainer.appendChild(itemDiv);
    });
    showScreen(storeScreen);
}

/**
 * شراء عنصر من المتجر.
 */
async function buyItem(itemId) {
    const item = allStoreItems.find(i => i.id === itemId);
    if (!item || (currentUser.owned_items && currentUser.owned_items.includes(itemId))) return;

    if (currentUser.diamonds < item.price) {
        showModal("عفواً", "لا تملك رصيداً كافياً من الألماس.");
        return;
    }

    const buyButton = event.target;
    buyButton.disabled = true;
    buyButton.textContent = 'جارٍ الشراء...';

    try {
        currentUser.diamonds -= item.price;
        currentUser.owned_items.push(itemId);
        
        await saveUserData();
        
        showModal("✅ نجحت العملية", `تهانينا! لقد اشتريت "${item.name}" بنجاح.`);
        await logUserActivity(currentUser.id, `اشترى '${item.name}' من المتجر مقابل ${item.price} ألماسة.`);
        
        displayStore();
        updateMainScreen();

    } catch (error) {
        console.error('Error purchasing item:', error);
        showModal("خطأ فادح", "حدث خطأ في عملية الشراء.");
        // في حالة الفشل، يجب إعادة الرصيد للمستخدم إذا تم خصمه محلياً
        currentUser.diamonds += item.price;
        currentUser.owned_items.pop();
        buyButton.disabled = false;
        buyButton.textContent = `${item.price} 💎`;
    }
}
// ==================================================================
// الجزء 4/6: منطق الاختبارات والنتائج
// ==================================================================

/**
 * بدء اختبار جديد بإعدادات مخصصة.
 */
async function startNewTest(customSettings = {}) {
    showScreen(testScreen);
    questionContainer.innerHTML = "<div class='loading-spinner'></div><p>جارٍ تحضير الاختبار...</p>";
    
    const { startPage, endPage, questionTypes, questionCount = 5 } = customSettings;

    await generateAvailableAyahs(startPage, endPage);
    
    await generateTestQuestions(availableAyahs, questionTypes, questionCount);
    
    if (testQuestions.length < questionCount) {
        showModal("عفواً", `لم نتمكن من تحضير اختبار كامل بالخيارات المحددة. تم إنشاء ${testQuestions.length} سؤال فقط.`);
        if (testQuestions.length === 0) {
            showScreen(mainScreen);
            return;
        }
    }
    
    score = 0;
    currentQuestionIndex = 0;
    progressBar.style.width = '0%';
    
    displayQuestion();
}

async function generateAvailableAyahs(startPage = null, endPage = null) {
    // ... (هذا الجزء يبقى كما هو، يعتمد على جلب الآيات)
}

async function getAyahsByPage(pageNumber) {
    // ... (هذا الجزء يبقى كما هو، يعتمد على جلب الآيات)
}

async function generateTestQuestions(sourceAyahs, selectedTypes = null, questionCount = 5) {
    // ... (هذا الجزء يبقى كما هو، يعتمد على توليد الأسئلة)
}

function createCompleteAyahQuestion(sourceAyahs) {
    // ... (هذا الجزء يبقى كما هو)
}

function createOrderWordsQuestion(sourceAyahs) {
    // ... (هذا الجزء يبقى كما هو)
}

function createOrderAyahsQuestion(sourceAyahs) {
    // ... (هذا الجزء يبقى كما هو)
}

function createAudioNextAyahQuestion(sourceAyahs) {
    // ... (هذا الجزء يبقى كما هو)
}

/**
 * عرض السؤال الحالي على الشاشة.
 */
function displayQuestion() {
    if (currentQuestionIndex >= testQuestions.length) {
        showResults();
        return;
    }
    userOrderSelection = [];
    selectedButtons = [];
    const question = testQuestions[currentQuestionIndex];
    questionContainer.classList.remove('correct-answer-bg', 'wrong-answer-bg');
    questionTitle.textContent = `السؤال ${currentQuestionIndex + 1} من ${testQuestions.length}`;
    progressBar.style.width = `${(currentQuestionIndex / testQuestions.length) * 100}%`;
    optionsContainer.innerHTML = '';
    questionContainer.innerHTML = `<p>${question.questionText || question.text}</p>`;
    submitAnswerButton.style.display = 'none';

    const questionType = question.isCustom ? question.type : question.type;

    if (questionType === 'complete_ayah' || questionType === 'audio_next_ayah' || questionType === 'multiple_choice') {
        if (questionType === 'audio_next_ayah') {
            questionContainer.innerHTML += `<audio controls src="${question.audioURL}"></audio>`;
        }
        optionsContainer.style.display = 'grid';
        question.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.className = 'option-button';
            button.textContent = option;
            button.onclick = () => checkAnswer(question.isCustom ? index + 1 : option);
            optionsContainer.appendChild(button);
        });
    } else if (questionType === 'order_words' || questionType === 'order_ayahs') {
        optionsContainer.style.display = 'flex';
        optionsContainer.style.flexWrap = 'wrap';
        optionsContainer.style.justifyContent = 'center';
        const itemsToOrder = question.shuffledWords || question.shuffledAyahs;
        itemsToOrder.forEach(itemText => {
            const button = document.createElement('button');
            button.className = 'option-button';
            button.textContent = itemText;
            button.dataset.text = itemText;
            button.onclick = () => handleOrderSelection(button);
            optionsContainer.appendChild(button);
        });
        submitAnswerButton.style.display = 'block';
        submitAnswerButton.onclick = () => checkAnswer();
    }
    nextQuestionButton.style.display = 'none';
}

function handleOrderSelection(button) {
    // ... (هذا الجزء يبقى كما هو)
}

async function checkAnswer(selectedOption = null) {
    // ... (هذا الجزء يبقى كما هو)
}

/**
 * عرض شاشة النتائج وحساب المكافآت بناءً على القواعد الديناميكية.
 */
async function showResults() {
    const xpRules = GAME_CONFIG.rules.xp_values;
    const diamondRules = GAME_CONFIG.rules.diamond_values;

    let xpGained = (score * xpRules.correct_answer) + xpRules.test_completion;
    let diamondsGained = 0;
    let bonusMessages = [];
    const isPerfectTest = (score === testQuestions.length && testQuestions.length > 0);

    if (isPerfectTest) {
        xpGained += xpRules.perfect_test_bonus;
        bonusMessages.push(`✨ +${xpRules.perfect_test_bonus} نقطة إضافية لاختبار كامل!`);
        currentUser.consecutive_perfect_tests = (currentUser.consecutive_perfect_tests || 0) + 1;
        
        if (currentUser.consecutive_perfect_tests > 0 && currentUser.consecutive_perfect_tests % 5 === 0) {
            const streakBonus = diamondRules.perfect_streak_5 || 0;
            diamondsGained += streakBonus;
            bonusMessages.push(`🔥 +${streakBonus} ألماسة لإكمال 5 اختبارات متتالية بإتقان!`);
        }
    } else {
        currentUser.consecutive_perfect_tests = 0;
    }

    currentUser.total_xp += xpGained;
    currentUser.diamonds += diamondsGained;
    currentUser.tests_completed = (currentUser.tests_completed || 0) + 1;
    
    resultsSummary.textContent = `لقد أجبت بشكل صحيح على ${score} من ${testQuestions.length} أسئلة.`;
    resultsXp.textContent = `لقد حصلت على ${xpGained} نقطة خبرة (XP).`;
    resultsDiamonds.textContent = `لقد حصلت على ${diamondsGained} ألماسة 💎.`;
    document.getElementById('results-bonus-messages').innerHTML = bonusMessages.map(msg => `<p style="color: var(--correct-color); font-weight: bold;">${msg}</p>`).join('');
    
    const oldLevel = currentUser.level;
    const newLevelInfo = calculateLevel(currentUser.total_xp);

    if (newLevelInfo.level > oldLevel) {
        currentUser.level = newLevelInfo.level;
        currentUser.title = newLevelInfo.title;
        const levelUpBonus = diamondRules.level_up || 0;
        currentUser.diamonds += levelUpBonus;
        
        showModal(`🎉 ترقية!`, `تهانينا! لقد ترقيت إلى المستوى ${newLevelInfo.level}: ${newLevelInfo.title}.<br>لقد حصلت على ${levelUpBonus} ألماسة كمكافأة!`);
        await logUserActivity(currentUser.id, `ترقى إلى المستوى ${newLevelInfo.level}.`);

        // التحقق من الوصول لمرحلة جديدة
        const oldStage = GAME_CONFIG.stages.find(s => s.unlocks_at_level <= oldLevel);
        const newLevelData = GAME_CONFIG.levels.find(l => l.level === newLevelInfo.level);
        const newStage = GAME_CONFIG.stages.find(s => s.id === newLevelData.stage_id);
        
        if (newStage && (!oldStage || newStage.id > oldStage.id)) {
            currentUser.diamonds += newStage.diamond_reward;
            showModal(`🏆 مرحلة جديدة!`, `لقد وصلت إلى **${newStage.stage_name_ar}**!<br>مكافأة لك، لقد حصلت على ${newStage.diamond_reward} ألماسة إضافية!`);
        }
    }
    
    await logUserActivity(currentUser.id, `أكمل اختبارًا بنتيجة ${score}/${testQuestions.length} وحصل على ${xpGained} XP.`);
    await saveUserData();
    showScreen(resultsScreen);
}
// ==================================================================
// الجزء 5/6: الشاشات الثانوية والحلقات
// ==================================================================

/**
 * تحديث بيانات الشاشة الرئيسية.
 */
function updateMainScreen() {
    if (!currentUser) return;
    const currentLevelInfo = calculateLevel(currentUser.total_xp);
    currentUser.level = currentLevelInfo.level;
    currentUser.title = currentLevelInfo.title;

    welcomeMessage.textContent = `أهلاً بك، ${currentUser.username}!`;
    userStats.textContent = `${currentUser.title} (المستوى ${currentUser.level}) | ${currentUser.total_xp} XP | ${currentUser.diamonds} 💎`;

    const oldAdminBtn = document.getElementById('admin-panel-button');
    if (oldAdminBtn) oldAdminBtn.remove();
    if (currentUser.is_admin) {
        const adminButton = document.createElement('button');
        adminButton.id = 'admin-panel-button';
        adminButton.className = 'button-secondary';
        adminButton.innerHTML = '<i class="fas fa-user-shield"></i> لوحة التحكم';
        adminButton.onclick = displayAdminPanel;
        logoutButton.parentElement.insertBefore(adminButton, logoutButton);
    }
}

/**
 * عرض شاشة الملف الشخصي.
 */
async function displayProfile() {
    const profileUsername = document.getElementById('profile-username');
    const profileLevelTitle = document.getElementById('profile-level-title');
    const profileTotalXp = document.getElementById('profile-total-xp');
    const profileDiamonds = document.getElementById('profile-diamonds');
    
    const currentLevelInfo = calculateLevel(currentUser.total_xp);
    profileUsername.textContent = currentUser.username;
    profileLevelTitle.textContent = `${currentLevelInfo.title} (المستوى ${currentLevelInfo.level})`;
    profileTotalXp.textContent = currentUser.total_xp;
    profileDiamonds.textContent = currentUser.diamonds;
    
    // ... بقية منطق عرض الإحصائيات والممتلكات يبقى كما هو
    
    showScreen(profileScreen);
}

/**
 * عرض شاشة شجرة الحفظ.
 */
async function displayHifzTree() {
    // ... (هذه الدالة تبقى كما هي)
}

/**
 * عرض لوحة الصدارة.
 */
async function displayLeaderboard(filter = 'total_xp') {
    // ... (هذه الدالة تبقى كما هي)
}

/**
 * عرض شاشة الحلقات.
 */
function showRingsScreen() {
    // ... (هذه الدالة تبقى كما هي)
}

async function loadMyRings() {
    // ... (هذه الدالة تبقى كما هي)
}

async function loadPublicRings() {
    // ... (هذه الدالة تبقى كما هي)
}

async function createNewRing() {
    // ... (هذه الدالة تبقى كما هي)
}

async function joinRing(ringId) {
    // ... (هذه الدالة تبقى كما هي)
}

async function showRingDetails(ringId) {
    // ... (هذه الدالة تبقى كما هي)
}

async function displayRingLeaderboard(ringId) {
    // ... (هذه الدالة تبقى كما هي)
}

async function displayRingChallenges(ringId) {
    // ... (هذه الدالة تبقى كما هي)
}

function setupRingChat(ringId) {
    // ... (هذه الدالة تبقى كما هي)
}
// ==================================================================
// الجزء 6/6: لوحة تحكم المدير وربط الأحداث
// ==================================================================

/**
 * عرض لوحة تحكم المدير.
 */
function displayAdminPanel() {
    showScreen(adminPanelScreen);
    // تفعيل أول تبويب عند الفتح
    document.querySelector('.admin-tabs > .admin-tab-button').click();
}

/**
 * دالة مساعدة للتحكم في التبويبات الداخلية.
 */
function setupInnerTabs(parentTabId) {
    const parentContainer = document.getElementById(parentTabId);
    parentContainer.querySelectorAll('.inner-tabs .admin-tab-button').forEach(button => {
        button.addEventListener('click', () => {
            parentContainer.querySelectorAll('.inner-tabs .admin-tab-button, .inner-tab-content').forEach(el => el.classList.remove('active'));
            button.classList.add('active');
            const tabId = button.dataset.tab;
            parentContainer.querySelector(`#${tabId}`).classList.add('active');

            if (tabId === 'config-rules') loadGameRulesForm();
            if (tabId === 'config-levels') displayTableData( 'levels', 0, '', document.getElementById('config-levels'));
            if (tabId === 'config-stages') displayTableData( 'stages', 0, '', document.getElementById('config-stages'));
        });
    });
}

/**
 * عرض وتحميل نموذج تعديل قواعد اللعبة.
 */
async function loadGameRulesForm() {
    const form = document.getElementById('game-rules-form');
    form.innerHTML = '<div class="loading-spinner"></div>';

    const rules = GAME_CONFIG.rules;
    if (!rules) {
        form.innerHTML = '<p style="color:red;">فشل تحميل قواعد اللعبة.</p>';
        return;
    }

    let formHTML = '<h4><i class="fas fa-star"></i> قيم نقاط الخبرة (XP)</h4>';
    for (const key in rules.xp_values) {
        formHTML += `
            <div class="form-group">
                <label for="xp_${key}">${key}</label>
                <input type="number" id="xp_${key}" name="xp_${key}" value="${rules.xp_values[key]}">
            </div>`;
    }

    formHTML += '<hr><h4><i class="fas fa-gem"></i> قيم الألماس</h4>';
    for (const key in rules.diamond_values) {
        formHTML += `
            <div class="form-group">
                <label for="dm_${key}">${key}</label>
                <input type="number" id="dm_${key}" name="dm_${key}" value="${rules.diamond_values[key]}">
            </div>`;
    }
    formHTML += '<button type="submit" class="button-primary">حفظ كل الإعدادات</button>';
    form.innerHTML = formHTML;

    form.onsubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const newXpValues = {};
        const newDiamondValues = {};

        for (const [key, value] of formData.entries()) {
            if (key.startsWith('xp_')) {
                newXpValues[key.replace('xp_', '')] = parseInt(value);
            } else if (key.startsWith('dm_')) {
                newDiamondValues[key.replace('dm_', '')] = parseInt(value);
            }
        }

        try {
            const { error } = await supabase.from('game_rules').update({
                xp_values: newXpValues,
                diamond_values: newDiamondValues
            }).eq('id', 1);

            if (error) throw error;
            showModal('✅ نجاح', 'تم حفظ إعدادات النقاط بنجاح. سيتم تطبيقها بعد إعادة تحميل التطبيق.');
            await fetchGameConfig();

        } catch (err) {
            showModal('❌ فشل', `حدث خطأ: ${err.message}`);
        }
    };
}

/**
 * عرض بيانات جدول ديناميكي مع بحث وترقيم صفحات.
 */
async function displayTableData(tableName, page = 0, searchTerm = '', container) {
    if (!container) return;
    container.innerHTML = '<div class="loading-spinner"></div><p>جارٍ تحميل البيانات...</p>';
    
    try {
        const startIndex = page * ROWS_PER_PAGE;
        const endIndex = startIndex + ROWS_PER_PAGE - 1;

        let query = supabase.from(tableName).select('*', { count: 'exact' });

        if (searchTerm) {
            if (tableName === 'profiles') query = query.or(`username.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%`);
            else if (tableName === 'store_items') query = query.or(`name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`);
            else if (tableName === 'levels') query = query.or(`title_ar.ilike.%${searchTerm}%`);
            else if (tableName === 'stages') query = query.or(`stage_name_ar.ilike.%${searchTerm}%`);
        }
        
        const idColumn = (tableName === 'levels') ? 'level' : 'id';
        const { data, error, count } = await query.order(idColumn, { ascending: true }).range(startIndex, endIndex);
        if (error) throw error;

        if (!data || data.length === 0) {
            container.innerHTML = '<p class="placeholder-text">لا توجد بيانات تطابق البحث أو أن الجدول فارغ.</p>';
            return;
        }

        const columns = Object.keys(data[0]);
        let tableHTML = '<div class="table-responsive"><table class="dynamic-table"><thead><tr>';
        columns.forEach(col => { tableHTML += `<th>${col}</th>`; });
        tableHTML += '<th>إجراءات</th></tr></thead><tbody>';

        data.forEach(row => {
            tableHTML += `<tr>`;
            columns.forEach(col => {
                let cellData = row[col];
                if (typeof cellData === 'object' && cellData !== null) {
                    cellData = `<pre>${JSON.stringify(cellData, null, 2)}</pre>`;
                } else if (String(cellData).length > 50) {
                    cellData = String(cellData).substring(0, 50) + '...';
                }
                tableHTML += `<td>${cellData === null ? 'N/A' : cellData}</td>`;
            });
            const rowId = row.id || row.level;
            tableHTML += `<td class="actions-cell">
                            <button class="button-secondary" onclick="editRow('${tableName}', ${rowId})">تعديل</button>
                            <button class="logout-btn" onclick="deleteRow('${tableName}', ${rowId})">حذف</button>
                          </td></tr>`;
        });
        tableHTML += '</tbody></table></div>';

        const totalPages = Math.ceil(count / ROWS_PER_PAGE);
        let paginationHTML = `<div class="pagination-controls">
                                <button class="prev-page-btn button-secondary" ${page === 0 ? 'disabled' : ''}><i class="fas fa-arrow-right"></i> السابق</button>
                                <span>صفحة ${page + 1} من ${totalPages}</span>
                                <button class="next-page-btn button-secondary" ${page + 1 >= totalPages ? 'disabled' : ''}>التالي <i class="fas fa-arrow-left"></i></button>
                              </div>`;
        
        container.innerHTML = tableHTML + paginationHTML;

        container.querySelector('.prev-page-btn')?.addEventListener('click', () => displayTableData(tableName, page - 1, searchTerm, container));
        container.querySelector('.next-page-btn')?.addEventListener('click', () => displayTableData(tableName, page + 1, searchTerm, container));

    } catch (err) {
        container.innerHTML = `<p class="placeholder-text" style="color:red;">فشل تحميل البيانات: ${err.message}</p>`;
    }
}

/**
 * فتح نافذة تعديل صف.
 */
async function editRow(tableName, rowId) {
    const idColumn = (tableName === 'levels') ? 'level' : 'id';
    try {
        const { data: rowData, error } = await supabase.from(tableName).select('*').eq(idColumn, rowId).single();
        if (error) throw error;

        let formHTML = `<form id="edit-row-form" class="dynamic-form">`;
        for (const key in rowData) {
            if (key === idColumn) {
                formHTML += `<div class="form-group"><label>${key}</label><input type="text" value="${rowData[key]}" readonly disabled></div>`;
            } else {
                const value = rowData[key];
                let inputElement = '';
                if (typeof value === 'boolean') inputElement = `<input type="checkbox" name="${key}" ${value ? 'checked' : ''}>`;
                else if (typeof value === 'number') inputElement = `<input type="number" name="${key}" value="${value}">`;
                else if (typeof value === 'object' && value !== null) inputElement = `<textarea name="${key}" rows="5">${JSON.stringify(value, null, 2)}</textarea>`;
                else inputElement = `<input type="text" name="${key}" value="${value || ''}">`;
                formHTML += `<div class="form-group"><label for="${key}">${key}</label>${inputElement}</div>`;
            }
        }
        formHTML += `<button type="submit" class="button-primary">حفظ التغييرات</button></form>`;
        showModal(`تعديل الصف في: ${tableName}`, formHTML);

        document.getElementById('edit-row-form').onsubmit = async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const updates = {};
            for (const [key, value] of formData.entries()) {
                if (typeof rowData[key] === 'number') updates[key] = parseFloat(value);
                else if (typeof rowData[key] === 'object' && rowData[key] !== null) updates[key] = JSON.parse(value);
                else updates[key] = value;
            }
            e.target.querySelectorAll('input[type="checkbox"]').forEach(cb => { updates[cb.name] = cb.checked; });

            const { error: updateError } = await supabase.from(tableName).update(updates).eq(idColumn, rowId);
            if (updateError) throw updateError;

            customModal.style.display = 'none';
            showModal('✅ نجاح', 'تم تحديث الصف بنجاح.');
            displayTableData(tableName, currentPage, currentSearchTerm, document.getElementById('db-table-container'));
            await fetchGameConfig();
        };
    } catch (err) {
        showModal('خطأ فادح', `فشل تحميل بيانات الصف: ${err.message}`);
    }
}

/**
 * حذف صف من جدول.
 */
async function deleteRow(tableName, rowId) {
    const idColumn = (tableName === 'levels') ? 'level' : 'id';
    if (confirm(`هل أنت متأكد من أنك تريد حذف الصف رقم ${rowId} من جدول ${tableName}؟`)) {
        try {
            const { error } = await supabase.from(tableName).delete().eq(idColumn, rowId);
            if (error) throw error;
            showModal('✅ نجاح', `تم حذف الصف بنجاح.`);
            displayTableData(tableName, currentPage, currentSearchTerm, document.getElementById('db-table-container'));
            await fetchGameConfig();
        } catch (err) {
            showModal('❌ فشل', `حدث خطأ أثناء الحذف: ${err.message}`);
        }
    }
}

/**
 * عرض نموذج إضافة صف جديد.
 */
async function showAddRowForm(tableName) {
    try {
        const { data: sampleRow, error } = await supabase.from(tableName).select('*').limit(1).single();
        if (error && error.code !== 'PGRST116') throw error;

        const columns = sampleRow ? Object.keys(sampleRow) : [];
        if (columns.length === 0) {
            showModal('لا يمكن الإضافة', 'لا يمكن استنتاج هيكل الجدول. الرجاء إضافة صف واحد يدوياً من Supabase أولاً.');
            return;
        }

        let formHTML = `<form id="add-row-form" class="dynamic-form">`;
        for (const key of columns) {
            if (key === 'id' || key === 'created_at') continue;
            const valueType = sampleRow ? typeof sampleRow[key] : 'text';
            let inputElement = '';
            if (valueType === 'boolean') inputElement = `<input type="checkbox" name="${key}">`;
            else if (valueType === 'number') inputElement = `<input type="number" name="${key}" placeholder="أدخل قيمة رقمية...">`;
            else if (valueType === 'object' && sampleRow[key] !== null) inputElement = `<textarea name="${key}" rows="5" placeholder='أدخل بيانات بصيغة JSON...'></textarea>`;
            else inputElement = `<input type="text" name="${key}" placeholder="أدخل قيمة نصية...">`;
            formHTML += `<div class="form-group"><label for="${key}">${key}</label>${inputElement}</div>`;
        }
        formHTML += `<button type="submit" class="button-primary">إضافة الصف</button></form>`;
        showModal(`إضافة صف جديد إلى: ${tableName}`, formHTML);

        document.getElementById('add-row-form').onsubmit = async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const newRowData = {};
            for (const [key, value] of formData.entries()) {
                const originalValueType = sampleRow ? typeof sampleRow[key] : 'string';
                if (originalValueType === 'number') newRowData[key] = parseFloat(value) || null;
                else if (originalValueType === 'object' && value) newRowData[key] = JSON.parse(value);
                else newRowData[key] = value;
            }
            e.target.querySelectorAll('input[type="checkbox"]').forEach(cb => { newRowData[cb.name] = cb.checked; });

            const { error: insertError } = await supabase.from(tableName).insert([newRowData]);
            if (insertError) throw insertError;

            customModal.style.display = 'none';
            showModal('✅ نجاح', 'تمت إضافة الصف بنجاح.');
            displayTableData(tableName, currentPage, currentSearchTerm, document.getElementById('db-table-container'));
            await fetchGameConfig();
        };
    } catch (err) {
        showModal('خطأ فادح', `فشل تحضير النموذج: ${err.message}`);
    }
}

// --- ربط الأحداث (Event Listeners) ---
document.addEventListener('DOMContentLoaded', initializeApp);

// أزرار الشاشة الرئيسية
startTestButton.addEventListener('click', () => showScreen(customTestSetupScreen));
storeButton.addEventListener('click', displayStore);
profileButton.addEventListener('click', displayProfile);
leaderboardButton.addEventListener('click', () => displayLeaderboard('total_xp'));
hifzTreeButton.addEventListener('click', displayHifzTree);
ringsButton.addEventListener('click', showRingsScreen);
logoutButton.addEventListener('click', handleLogout);

// أزرار الاختبار والنتائج
nextQuestionButton.addEventListener('click', () => { currentQuestionIndex++; displayQuestion(); });
backToMainButton.addEventListener('click', () => { updateMainScreen(); showScreen(mainScreen); });

// لوحة التحكم
document.querySelectorAll('.admin-tabs > .admin-tab-button').forEach(button => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.admin-tabs > .admin-tab-button, #admin-panel-screen > .container > .admin-tab-content').forEach(el => el.classList.remove('active'));
        button.classList.add('active');
        const tabId = button.dataset.tab;
        document.getElementById(tabId).classList.add('active');

        if (tabId === 'admin-game-config') {
            setupInnerTabs(tabId);
            document.querySelector(`#${tabId} .inner-tabs .admin-tab-button`).click();
        }
    });
});

// إدارة قواعد البيانات
dbTableSelect.addEventListener('change', () => {
    const selectedTable = dbTableSelect.value;
    const paginationContainer = document.getElementById('db-pagination-controls');
    if (selectedTable) {
        currentPage = 0;
        currentSearchTerm = '';
        dbSearchInput.value = '';
        dbSearchInput.style.display = 'inline-block';
        addNewRowBtn.style.display = 'inline-flex';
        displayTableData(selectedTable, currentPage, currentSearchTerm, document.getElementById('db-table-container'));
    } else {
        dbTableContainer.innerHTML = '<p class="placeholder-text">الرجاء اختيار جدول لعرضه.</p>';
        dbSearchInput.style.display = 'none';
        addNewRowBtn.style.display = 'none';
        if(paginationContainer) paginationContainer.innerHTML = '';
    }
});

dbSearchInput.addEventListener('input', () => {
    currentSearchTerm = dbSearchInput.value;
    currentPage = 0;
    const selectedTable = dbTableSelect.value;
    if (selectedTable) {
        clearTimeout(window.searchTimeout);
        window.searchTimeout = setTimeout(() => {
            displayTableData(selectedTable, currentPage, currentSearchTerm, document.getElementById('db-table-container'));
        }, 500);
    }
});

addNewRowBtn.addEventListener('click', () => {
    const selectedTable = dbTableSelect.value;
    if (selectedTable) {
        showAddRowForm(selectedTable);
    }
});

// النوافذ المنبثقة
modalCloseButton.addEventListener('click', () => { customModal.style.display = 'none'; });

// نموذج إعداد الاختبار المخصص
document.getElementById('custom-test-setup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const settings = {
        startPage: e.target.elements['test-start-page'].value || null,
        endPage: e.target.elements['test-end-page'].value || null,
        questionCount: parseInt(e.target.elements['test-question-count'].value) || 5,
        questionTypes: Array.from(e.target.elements['question_type']).filter(cb => cb.checked).map(cb => cb.value)
    };
    startNewTest(settings);
});
