// English | Kannada | Hindi. Add a line to translate more text.
const WORDS = `
Dashboard|ಡ್ಯಾಶ್‌ಬೋರ್ಡ್|डैशबोर्ड
My Medicines|ನನ್ನ ಔಷಧಿಗಳು|मेरी दवाइयाँ
Reminders|ಜ್ಞಾಪನೆಗಳು|रिमाइंडर
Caregiver|ಆರೈಕೆದಾರ|देखभालकर्ता
Caregiver Alerts|ಆರೈಕೆದಾರ ಎಚ್ಚರಿಕೆಗಳು|देखभालकर्ता अलर्ट
Logout|ಲಾಗ್ ಔಟ್|लॉग आउट
Login|ಲಾಗಿನ್|लॉगिन
Register here|ಇಲ್ಲಿ ನೋಂದಾಯಿಸಿ|यहाँ पंजीकरण करें
Login here|ಇಲ್ಲಿ ಲಾಗಿನ್ ಮಾಡಿ|यहाँ लॉगिन करें
Create Account|ಖಾತೆ ರಚಿಸಿ|खाता बनाएँ
Create your account|ನಿಮ್ಮ ಖಾತೆ ರಚಿಸಿ|अपना खाता बनाएँ
Don't have an account?|ಖಾತೆ ಇಲ್ಲವೇ?|खाता नहीं है?
Already have an account?|ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?|पहले से खाता है?
Your personal medicine companion|ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಔಷಧಿ ಸಂಗಾತಿ|आपका निजी दवा साथी
Full Name|ಪೂರ್ಣ ಹೆಸರು|पूरा नाम
Email Address|ಇಮೇಲ್ ವಿಳಾಸ|ईमेल पता
Password|ಪಾಸ್‌ವರ್ಡ್|पासवर्ड
Confirm Password|ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ|पासवर्ड की पुष्टि करें
Enter your email|ನಿಮ್ಮ ಇಮೇಲ್ ನಮೂದಿಸಿ|अपना ईमेल लिखें
Enter your password|ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ|अपना पासवर्ड लिखें
Enter your full name|ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು ನಮೂದಿಸಿ|अपना पूरा नाम लिखें
Create a password|ಪಾಸ್‌ವರ್ಡ್ ರಚಿಸಿ|पासवर्ड बनाएँ
Confirm your password|ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತೆ ನಮೂದಿಸಿ|पासवर्ड दोबारा लिखें
Please fill in all fields.|ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ತುಂಬಿ.|सभी जानकारी भरें।
Passwords do not match.|ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದುತ್ತಿಲ್ಲ.|पासवर्ड मेल नहीं खाते।
Email already registered.|ಇಮೇಲ್ ಈಗಾಗಲೇ ನೋಂದಣಿಯಾಗಿದೆ.|ईमेल पहले से पंजीकृत है।
Invalid email or password.|ತಪ್ಪಾದ ಇಮೇಲ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್.|गलत ईमेल या पासवर्ड।
Welcome!|ಸ್ವಾಗತ!|स्वागत है!
Stay Healthy!|ಆರೋಗ್ಯವಾಗಿರಿ!|स्वस्थ रहें!
Take control of your health.|ನಿಮ್ಮ ಆರೋಗ್ಯವನ್ನು ನೋಡಿಕೊಳ್ಳಿ.|अपनी सेहत का ध्यान रखें।
Manage Medicines|ಔಷಧಿಗಳನ್ನು ನಿರ್ವಹಿಸಿ|दवाइयाँ प्रबंधित करें
Today's Overview|ಇಂದಿನ ಸಾರಾಂಶ|आज का सारांश
Total Medicines|ಒಟ್ಟು ಔಷಧಿಗಳು|कुल दवाइयाँ
Medicines Taken|ತೆಗೆದುಕೊಂಡ ಔಷಧಿಗಳು|ली गई दवाइयाँ
Upcoming|ಮುಂಬರುವ|आने वाली
Missed Medicines|ತಪ್ಪಿದ ಔಷಧಿಗಳು|छूटी दवाइयाँ
Medicine Schedule|ಔಷಧಿ ವೇಳಾಪಟ್ಟಿ|दवा का समय-सारणी
View All|ಎಲ್ಲವನ್ನೂ ನೋಡಿ|सभी देखें
Next Reminder|ಮುಂದಿನ ಜ್ಞಾಪನೆ|अगला रिमाइंडर
View Reminders|ಜ್ಞಾಪನೆಗಳನ್ನು ನೋಡಿ|रिमाइंडर देखें
Add Medicine|ಔಷಧಿ ಸೇರಿಸಿ|दवा जोड़ें
AI-Powered Medicine Adherence|AI ಆಧಾರಿತ ಔಷಧಿ ಪಾಲನೆ|AI आधारित दवा पालन
Demonstration Only:|ಪ್ರದರ್ಶನಕ್ಕೆ ಮಾತ್ರ:|केवल प्रदर्शन के लिए:
These predictions are generated using artificial data for project demonstration purposes. They are not based on actual medicine-taking history and do not represent a person's real-world likelihood of missing a dose. The results are not medically validated and must not be used for healthcare decisions or as medical advice.|ಈ ಮುನ್ಸೂಚನೆಗಳು ಕೃತಕ ಡೇಟಾದಿಂದ ಮಾಡಿದ ಪ್ರದರ್ಶನ ಮಾತ್ರ. ವೈದ್ಯಕೀಯ ನಿರ್ಧಾರ ಅಥವಾ ಸಲಹೆಗೆ ಬಳಸಬೇಡಿ.|ये अनुमान कृत्रिम डेटा से बने केवल प्रदर्शन हैं। इन्हें चिकित्सा निर्णय या सलाह के लिए उपयोग न करें।
This demonstration prediction was generated using a Random Forest model trained on artificial data. It does not represent actual medicine-taking behaviour or provide medical advice.|ಇದು ಕೃತಕ ಡೇಟಾದ ಪ್ರದರ್ಶನ ಮುನ್ಸೂಚನೆ; ವೈದ್ಯಕೀಯ ಸಲಹೆಯಲ್ಲ.|यह कृत्रिम डेटा पर आधारित प्रदर्शन अनुमान है, चिकित्सा सलाह नहीं।
Synthetic demonstration probability:|ಪ್ರದರ್ಶನ ಸಂಭವನೀಯತೆ:|प्रदर्शन संभावना:
Low Risk|ಕಡಿಮೆ ಅಪಾಯ|कम जोखिम
Medium Risk|ಮಧ್ಯಮ ಅಪಾಯ|मध्यम जोखिम
High Risk|ಹೆಚ್ಚು ಅಪಾಯ|अधिक जोखिम
Your Medicines|ನಿಮ್ಮ ಔಷಧಿಗಳು|आपकी दवाइयाँ
Add New Medicine|ಹೊಸ ಔಷಧಿ ಸೇರಿಸಿ|नई दवा जोड़ें
Medicine Name|ಔಷಧಿಯ ಹೆಸರು|दवा का नाम
Dosage|ಡೋಸೇಜ್|खुराक
Reminder Time|ಜ್ಞಾಪನೆ ಸಮಯ|रिमाइंडर का समय
Saved Medicines|ಉಳಿಸಿದ ಔಷಧಿಗಳು|सहेजी गई दवाइयाँ
No medicines added yet.|ಇನ್ನೂ ಔಷಧಿ ಸೇರಿಸಿಲ್ಲ.|अभी कोई दवा नहीं जोड़ी गई।
Delete|ಅಳಿಸಿ|हटाएँ
Time:|ಸಮಯ:|समय:
Dosage:|ಡೋಸೇಜ್:|खुराक:
Status:|ಸ್ಥಿತಿ:|स्थिति:
Scheduled time:|ನಿಗದಿತ ಸಮಯ:|निर्धारित समय:
Taken|ತೆಗೆದುಕೊಂಡಿದೆ|ली गई
Missed|ತಪ್ಪಿದೆ|छूट गई
Snoozed|ಮುಂದೂಡಲಾಗಿದೆ|स्थगित
Medicine Reminders|ಔಷಧಿ ಜ್ಞಾಪನೆಗಳು|दवा रिमाइंडर
Your Reminders|ನಿಮ್ಮ ಜ್ಞಾಪನೆಗಳು|आपके रिमाइंडर
Reminder Sound|ಜ್ಞಾಪನೆ ಶಬ್ದ|रिमाइंडर ध्वनि
Reminder sound is disabled.|ಜ್ಞಾಪನೆ ಶಬ್ದ ಆಫ್ ಆಗಿದೆ.|रिमाइंडर ध्वनि बंद है।
Enable Reminder Sound|ಶಬ್ದ ಆನ್ ಮಾಡಿ|ध्वनि चालू करें
Sound Enabled|ಶಬ್ದ ಆನ್ ಆಗಿದೆ|ध्वनि चालू है
Reminder sound enabled successfully!|ಜ್ಞಾಪನೆ ಶಬ್ದ ಆನ್ ಆಗಿದೆ!|रिमाइंडर ध्वनि चालू हो गई!
Total Reminders|ಒಟ್ಟು ಜ್ಞಾಪನೆಗಳು|कुल रिमाइंडर
Scheduled Medicines|ನಿಗದಿತ ಔಷಧಿಗಳು|निर्धारित दवाइयाँ
Time to Take Your Medicine!|ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳುವ ಸಮಯ!|दवा लेने का समय!
Please respond to this reminder.|ಈ ಜ್ಞಾಪನೆಗೆ ಪ್ರತಿಕ್ರಿಯಿಸಿ.|कृपया इस रिमाइंडर का जवाब दें।
Snooze 10 min|10 ನಿಮಿಷ ಮುಂದೂಡಿ|10 मिनट बाद
Not Available|ಲಭ್ಯವಿಲ್ಲ|उपलब्ध नहीं
MedAssist Medicine Reminder|MedAssist ಔಷಧಿ ಜ್ಞಾಪನೆ|MedAssist दवा रिमाइंडर
Time to take your medicine:|ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳುವ ಸಮಯ:|दवा लेने का समय:
Medicine added successfully!|ಔಷಧಿ ಸೇರಿಸಲಾಗಿದೆ!|दवा जोड़ दी गई!
Medicine marked as Taken successfully!|ತೆಗೆದುಕೊಂಡಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ!|ली गई के रूप में दर्ज!
Reminder snoozed for 10 minutes.|ಜ್ಞಾಪನೆ 10 ನಿಮಿಷ ಮುಂದೂಡಲಾಗಿದೆ.|रिमाइंडर 10 मिनट के लिए टाला गया।
Are you sure you want to delete this medicine?|ಈ ಔಷಧಿಯನ್ನು ಅಳಿಸಬೇಕೆ?|क्या यह दवा हटानी है?
Please fill in all medicine details.|ಎಲ್ಲಾ ಔಷಧಿ ವಿವರಗಳನ್ನು ತುಂಬಿ.|दवा की सभी जानकारी भरें।
Caregiver email sent successfully!|ಆರೈಕೆದಾರರಿಗೆ ಇಮೇಲ್ ಕಳುಹಿಸಲಾಗಿದೆ!|देखभालकर्ता को ईमेल भेज दिया गया!
Email failed.|ಇಮೇಲ್ ವಿಫಲವಾಗಿದೆ.|ईमेल नहीं भेजा जा सका।
No caregiver details have been saved. Add a caregiver first.|ಆರೈಕೆದಾರರ ವಿವರಗಳಿಲ್ಲ. ಮೊದಲು ಸೇರಿಸಿ.|देखभालकर्ता की जानकारी नहीं है। पहले जोड़ें।
Caregiver alert recorded, but Gmail could not send the email. Check Gmail credentials and internet connection.|Gmail ಇಮೇಲ್ ಕಳುಹಿಸಲಿಲ್ಲ. ವಿವರ ಮತ್ತು ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ.|Gmail ईमेल नहीं भेज सका। विवरण और इंटरनेट जाँचें।
Caregiver follow-up alert: not confirmed|ಆರೈಕೆದಾರ ಎಚ್ಚರಿಕೆ: ದೃಢೀಕರಿಸಿಲ್ಲ|देखभालकर्ता अलर्ट: पुष्टि नहीं हुई
Caregiver Management|ಆರೈಕೆದಾರ ನಿರ್ವಹಣೆ|देखभालकर्ता प्रबंधन
Caregiver Dashboard|ಆರೈಕೆದಾರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್|देखभालकर्ता डैशबोर्ड
Caregiver Details|ಆರೈಕೆದಾರರ ವಿವರಗಳು|देखभालकर्ता विवरण
Caregiver name|ಆರೈಕೆದಾರರ ಹೆಸರು|देखभालकर्ता का नाम
Caregiver email|ಆರೈಕೆದಾರರ ಇಮೇಲ್|देखभालकर्ता का ईमेल
Phone number|ಫೋನ್ ಸಂಖ್ಯೆ|फ़ोन नंबर
Relationship|ಸಂಬಂಧ|रिश्ता
Save Caregiver Details|ವಿವರಗಳನ್ನು ಉಳಿಸಿ|विवरण सहेजें
Caregiver details saved successfully.|ವಿವರಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.|विवरण सहेज दिए गए।
How caregiver alerts work|ಆರೈಕೆದಾರ ಎಚ್ಚರಿಕೆಗಳು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತವೆ|देखभालकर्ता अलर्ट कैसे काम करते हैं
Caregiver Notifications|ಆರೈಕೆದಾರ ಸೂಚನೆಗಳು|देखभालकर्ता सूचनाएँ
No caregiver alerts|ಯಾವುದೇ ಎಚ್ಚರಿಕೆಗಳಿಲ್ಲ|कोई अलर्ट नहीं
Pending|ಬಾಕಿ ಇದೆ|लंबित
Resolved|ಪರಿಹರಿಸಲಾಗಿದೆ|हल हो गया
Mark as Resolved|ಪರಿಹರಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ|हल के रूप में चिह्नित करें
Alert Resolved|ಎಚ್ಚರಿಕೆ ಪರಿಹರಿಸಲಾಗಿದೆ|अलर्ट हल हुआ
Reminder attempts:|ಜ್ಞಾಪನೆ ಪ್ರಯತ್ನಗಳು:|रिमाइंडर प्रयास:
Follow-up time:|ಅನುಸರಣೆ ಸಮಯ:|फ़ॉलो-अप समय:
Medicine status:|ಔಷಧಿ ಸ್ಥಿತಿ:|दवा की स्थिति:
Email status:|ಇಮೇಲ್ ಸ್ಥಿತಿ:|ईमेल स्थिति:
Scan medicine strip or box|ಔಷಧಿ ಸ್ಟ್ರಿಪ್ ಅಥವಾ ಬಾಕ್ಸ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ|दवा की पट्टी या डिब्बा स्कैन करें
The photo is sent to Google Gemini. Check every detail against the pack before saving.|ಫೋಟೋವನ್ನು Google Gemini ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ. ಉಳಿಸುವ ಮೊದಲು ಪ್ಯಾಕ್ ಜೊತೆ ಪರಿಶೀಲಿಸಿ.|फ़ोटो Google Gemini को भेजी जाती है। सहेजने से पहले पैक से मिलाएँ।
Scan Label|ಲೇಬಲ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ|लेबल स्कैन करें
Scanning...|ಸ್ಕ್ಯಾನ್ ಆಗುತ್ತಿದೆ...|स्कैन हो रहा है...
Strength|ಸಾಮರ್ಥ್ಯ|स्ट्रेंथ
Manufacturer|ತಯಾರಕ|निर्माता
Expiry date|ಅವಧಿ ಮುಗಿಯುವ ದಿನಾಂಕ|समाप्ति तिथि
Strength:|ಸಾಮರ್ಥ್ಯ:|स्ट्रेंथ:
Manufacturer:|ತಯಾರಕ:|निर्माता:
Expiry date:|ಅವಧಿ ಮುಕ್ತಾಯ:|समाप्ति तिथि:
Choose a JPG, PNG or WEBP image.|JPG, PNG ಅಥವಾ WEBP ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ.|JPG, PNG या WEBP चित्र चुनें।
Verify and edit the details, enter dosage and time, then save. Blank fields were not readable.|ವಿವರ ಪರಿಶೀಲಿಸಿ, ಡೋಸೇಜ್ ಮತ್ತು ಸಮಯ ನಮೂದಿಸಿ ಉಳಿಸಿ. ಖಾಲಿ ಇರುವವು ಓದಲಾಗಲಿಲ್ಲ.|विवरण जाँचें, खुराक और समय भरकर सहेजें। खाली फ़ील्ड पढ़े नहीं जा सके।
Could not scan the label. Try a clearer photo or type the details.|ಸ್ಕ್ಯಾನ್ ಆಗಲಿಲ್ಲ. ಸ್ಪಷ್ಟ ಫೋಟೋ ಬಳಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.|स्कैन नहीं हुआ। साफ़ फ़ोटो लें या विवरण टाइप करें।
`;

const LANG = document.documentElement.lang || "en";
const COLUMN = { kn: 1, hi: 2 }[LANG];
const DICT = new Map(WORDS.trim().split("\n").map(line => line.split("|")).map(p => [p[0], p[COLUMN]]));

function t(text) {
    if (!COLUMN || !text) return text;
    const clean = text.replace(/\s+/g, " ").trim();
    if (DICT.has(clean)) return DICT.get(clean);
    // Keep leading icons and trailing arrows or asterisks.
    const [, before, core, after] = clean.match(/^([^A-Za-z]*)(.*?)([\s→*]*)$/);
    if (DICT.has(core)) return before + DICT.get(core) + after;
    // "Label: value" keeps the value; only known statuses are translated.
    const pair = clean.match(/^([^:]+:) (.*)$/);
    if (pair && DICT.has(pair[1])) {
        const value = pair[1] === "Status:" ? t(pair[2]) : pair[2];
        return `${DICT.get(pair[1])} ${value}`;
    }
    return text;
}

function translateTree(root) {
    if (!COLUMN) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = root.nodeType === 3 ? root : walker.nextNode();
    for (; node; node = walker.nextNode()) {
        if (node.parentElement?.closest("[translate=no], script, style")) continue;
        const next = t(node.nodeValue);
        if (next !== node.nodeValue) node.nodeValue = next;
    }
    root.querySelectorAll?.("[placeholder]").forEach(el => el.placeholder = t(el.placeholder));
}

const nativeAlert = window.alert.bind(window);
const nativeConfirm = window.confirm.bind(window);
window.alert = message => nativeAlert(t(String(message)));
window.confirm = message => nativeConfirm(t(String(message)));

document.addEventListener("DOMContentLoaded", () => {
    const select = document.createElement("select");
    select.setAttribute("translate", "no");
    select.setAttribute("aria-label", "Language");
    select.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:1000;width:auto;padding:8px;border-radius:8px";
    [["en", "English"], ["kn", "ಕನ್ನಡ"], ["hi", "हिन्दी"]].forEach(([v, l]) => select.add(new Option(l, v, false, v === LANG)));
    select.addEventListener("change", async () => {
        const response = await fetch("/set_language", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ language: select.value })
        });
        if (response.ok) location.reload();
    });
    document.body.appendChild(select);
    translateTree(document.body);
    new MutationObserver(changes => changes.forEach(change => {
        if (change.type === "characterData") translateTree(change.target);
        else change.addedNodes.forEach(translateTree);
    })).observe(document.body, { childList: true, subtree: true, characterData: true });
});
