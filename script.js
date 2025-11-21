let map;
let routingControl;
let donors = [];
let ngos = [];
let mealsSaved = 0;

let matchesMade = 0;
let totalFoodAvailable = 0;

let currentLanguage = 'en';
let socket;
let capturedImageBlob = null;
let stream = null;

// Function to update UI with current language
function updateUI() {
    // Update elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[currentLanguage][key]) {
            el.textContent = translations[currentLanguage][key];
        }
    });

    // Update placeholders with data-i18n-placeholder
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations[currentLanguage][key]) {
            el.placeholder = translations[currentLanguage][key];
        }
    });

    // Update select options
    document.querySelectorAll('option[data-i18n]').forEach(option => {
        const key = option.getAttribute('data-i18n');
        if (translations[currentLanguage][key]) {
            option.textContent = translations[currentLanguage][key];
        }
    });

    // Re-render dynamic content
    renderMembersList();
}

// Translations object
const translations = {
    en: {
        title: "🎯 Smart Food Redistribution Network (SFRN)",
        description: "Complete description of the Smart Food Redistribution Network<br>Advanced digital platform bridging food surplus and food insecurity<br>Real-time geo-tracking with intelligent matching algorithms",
        "register-stakeholder": "Register as a Stakeholder",
        "try-cards": "Try clicking on the different registration cards to see how the platform works!",
        "food-donor": "🍽 Food Donor",
        "donor-desc": "Restaurants, hotels, event organizers",
        "ngo-partner": "🏢 NGO Partner",
        "ngo-desc": "Non-profits with capacity management",
        "live-map": "Live Map Visualization",
        dashboard: "Multi-Stakeholder Dashboard",
        "meals-saved": "Meals Saved",
        "matches-made": "Matches Made",
        "total-food": "Total Food Available",
        "emergency-btn": "🚨 Emergency Response",
        "registered-members": "Registered Members",
        footer: "Supporting UN SDG 2: Zero Hunger",
        register: "Register",
        "name-placeholder": "Your Name/Organization",
        "phone-placeholder": "Phone Number (e.g., +91-XXXX)",
        "address-placeholder": "Address in Ballari (e.g., Gandhinagar)",
        "quantity-placeholder": "Number of Servings Available",
        "time-placeholder": "Preparation Time",
        "select-veg-nonveg": "Select Veg/Non-Veg",
        veg: "Veg",
        "non-veg": "Non-Veg",
        "camera-placeholder": "Capture Image for Item Count",
        "distance-placeholder": "Maximum Distance (km)",
        "register-submit": "Register & Add to Map",
        "matched-with": "Matched with nearest",
        "at-distance": "at",
        "emergency-dispatched": "Emergency response dispatched to the location!",
        "geocoding-failed": "Geocoding failed for the address. Please use a known area like \"Cowl Bazaar\" or \"Gandhinagar\".",
        "table-name": "Name",
        "table-phone": "Phone",
        "table-address": "Address",
        "table-type": "Type",
        "table-quantity": "Quantity",
        "table-prep-time": "Preparation Time",
        "table-veg-nonveg": "Veg/Non-Veg",
        "table-items": "Processed Items",
        "register-as-donor": "Register as Donor",
        "register-as-ngo": "Register as NGO"
    },
    hi: {
        title: "🎯 स्मार्ट फूड रीडिस्ट्रीब्यूशन नेटवर्क (SFRN)",
        description: "स्मार्ट फूड रीडिस्ट्रीब्यूशन नेटवर्क का पूरा विवरण<br>खाद्य अधिशेष और खाद्य असुरक्षा को जोड़ने वाला उन्नत डिजिटल प्लेटफॉर्म<br>रियल-टाइम जियो-ट्रैकिंग के साथ बुद्धिमान मिलान एल्गोरिदम",
        "register-stakeholder": "हितधारक के रूप में पंजीकरण करें",
        "try-cards": "विभिन्न पंजीकरण कार्ड पर क्लिक करके देखें कि प्लेटफॉर्म कैसे काम करता है!",
        "food-donor": "🍽 खाद्य दाता",
        "donor-desc": "रेस्तरां, होटल, आयोजन आयोजक",
        "ngo-partner": "🏢 एनजीओ पार्टनर",
        "ngo-desc": "गैर-लाभकारी संगठन क्षमता प्रबंधन के साथ",
        "live-map": "लाइव मैप विज़ुअलाइज़ेशन",
        dashboard: "मल्टी-स्टेकहोल्डर डैशबोर्ड",
        "meals-saved": "बचे हुए भोजन",
        "matches-made": "बने मिलान",
        "total-food": "कुल उपलब्ध खाद्य",
        "emergency-btn": "🚨 आपातकालीन प्रतिक्रिया",
        "registered-members": "पंजीकृत सदस्य",
        footer: "यूएन एसडीजी 2 का समर्थन: शून्य भूख",
        register: "पंजीकरण करें",
        "name-placeholder": "आपका नाम/संगठन",
        "phone-placeholder": "फोन नंबर (उदा., +91-XXXX)",
        "address-placeholder": "बल्लारी में पता (उदा., गांधीनगर)",
        "quantity-placeholder": "उपलब्ध सर्विंग्स की संख्या",
        "time-placeholder": "तैयारी समय",
        "select-veg-nonveg": "वेज/नॉन-वेज चुनें",
        veg: "वेज",
        "non-veg": "नॉन-वेज",
        "camera-placeholder": "आइटम काउंट के लिए इमेज कैप्चर करें",
        "register-submit": "पंजीकरण करें और मैप में जोड़ें",
        "matched-with": "निकटतम से मिलान हुआ",
        "at-distance": "पर",
        "emergency-dispatched": "स्थान पर आपातकालीन प्रतिक्रिया भेजी गई!",
        "geocoding-failed": "पते के लिए जियोकोडिंग विफल। कृपया \"काउल बाजार\" या \"गांधीनगर\" जैसे ज्ञात क्षेत्र का उपयोग करें।",
        "table-name": "नाम",
        "table-phone": "फोन",
        "table-address": "पता",
        "table-type": "प्रकार",
        "table-quantity": "मात्रा",
        "table-prep-time": "तैयारी समय",
        "table-veg-nonveg": "वेज/नॉन-वेज",
        "table-items": "प्रोसेस किए गए आइटम",
        "register-as-donor": "दाता के रूप में पंजीकरण करें",
        "register-as-ngo": "एनजीओ के रूप में पंजीकरण करें"
    },
    kn: {
        title: "🎯 ಸ್ಮಾರ್ಟ್ ಫುಡ್ ರಿಡಿಸ್ಟ್ರಿಬ್ಯೂಶನ್ ನೆಟ್‌ವರ್ಕ್ (SFRN)",
        description: "ಸ್ಮಾರ್ಟ್ ಫುಡ್ ರಿಡಿಸ್ಟ್ರಿಬ್ಯೂಶನ್ ನೆಟ್‌ವರ್ಕ್‌ನ ಸಂಪೂರ್ಣ ವಿವರಣೆ<br>ಆಹಾರ ಅಧಿಶೇಷ ಮತ್ತು ಆಹಾರ ಅಸುರಕ್ಷತೆಯನ್ನು ಸೇತುವೆ ಮಾಡುವ ಆಧುನಿಕ ಡಿಜಿಟಲ್ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್<br>ರಿಯಲ್-ಟೈಮ್ ಜಿಯೋ-ಟ್ರ್ಯಾಕಿಂಗ್‌ನೊಂದಿಗೆ ಬುದ್ಧಿವಂತ ಮ್ಯಾಚಿಂಗ್ ಅಲ್ಗೋರಿದಮ್‌ಗಳು",
        "register-stakeholder": "ಸ್ಟೇಕ್‌ಹೋಲ್ಡರ್ ಆಗಿ ನೋಂದಣಿ ಮಾಡಿ",
        "try-cards": "ವಿವಿಧ ನೋಂದಣಿ ಕಾರ್ಡ್‌ಗಳ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ ಎಂಬುದನ್ನು ನೋಡಿ!",
        "food-donor": "🍽 ಆಹಾರ ದಾತ",
        "donor-desc": "ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು, ಹೋಟೆಲ್‌ಗಳು, ಈವೆಂಟ್ ಆಯೋಜಕರು",
        "ngo-partner": "🏢 ಎನ್‌ಜಿಒ ಪಾಲುದಾರ",
        "ngo-desc": "ಸಾಮರ್ಥ್ಯ ನಿರ್ವಹಣೆಯೊಂದಿಗೆ ನಾನ್-ಪ್ರಾಫಿಟ್‌ಗಳು",
        "live-map": "ಲೈವ್ ಮ್ಯಾಪ್ ವಿಜುವಲೈಸೇಶನ್",
        dashboard: "ಮಲ್ಟಿ-ಸ್ಟೇಕ್‌ಹೋಲ್ಡರ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
        "meals-saved": "ಉಳಿಸಿದ ಆಹಾರ",
        "matches-made": "ಮಾಡಿದ ಮ್ಯಾಚ್‌ಗಳು",
        "total-food": "ಒಟ್ಟು ಲಭ್ಯವಿರುವ ಆಹಾರ",
        "emergency-btn": "🚨 ತುರ್ತು ಪ್ರತಿಕ್ರಿಯೆ",
        "registered-members": "ನೋಂದಾಯಿಸಿದ ಸದಸ್ಯರು",
        footer: "ಯೂಎನ್ ಎಸ್‌ಡಿ‌ಜಿ 2 ಬೆಂಬಲ: ಶೂನ್ಯ ಹಸಿವು",
        register: "ನೋಂದಣಿ ಮಾಡಿ",
        "name-placeholder": "ನಿಮ್ಮ ಹೆಸರು/ಸಂಸ್ಥೆ",
        "phone-placeholder": "ಫೋನ್ ನಂಬರ್ (ಉದಾ., +91-XXXX)",
        "address-placeholder": "ಬಳ್ಳಾರಿಯಲ್ಲಿ ವಿಳಾಸ (ಉದಾ., ಗಾಂಧೀನಗರ)",
        "quantity-placeholder": "ಲಭ್ಯವಿರುವ ಸರ್ವಿಂಗ್‌ಗಳ ಸಂಖ್ಯೆ",
        "time-placeholder": "ತಯಾರಿ ಸಮಯ",
        "select-veg-nonveg": "ವೆಜ್/ನಾನ್-ವೆಜ್ ಆಯ್ಕೆ ಮಾಡಿ",
        veg: "ವೆಜ್",
        "non-veg": "ನಾನ್-ವೆಜ್",
        "camera-placeholder": "ಐಟಂ ಕೌಂಟ್‌ಗಾಗಿ ಇಮೇಜ್ ಕ್ಯಾಪ್ಚರ್ ಮಾಡಿ",
        "register-submit": "ನೋಂದಣಿ ಮಾಡಿ ಮತ್ತು ಮ್ಯಾಪ್‌ಗೆ ಸೇರಿಸಿ",
        "matched-with": "ಹತ್ತಿರದೊಂದಿಗೆ ಮ್ಯಾಚ್ ಆಯಿತು",
        "at-distance": "ನಲ್ಲಿ",
        "emergency-dispatched": "ಸ್ಥಳಕ್ಕೆ ತುರ್ತು ಪ್ರತಿಕ್ರಿಯೆ ಕಳುಹಿಸಲಾಗಿದೆ!",
        "geocoding-failed": "ವಿಳಾಸಕ್ಕೆ ಜಿಯೋಕೋಡಿಂಗ್ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು \"ಕೌಲ್ ಬಜಾರ್\" ಅಥವಾ \"ಗಾಂಧೀನಗರ\" ನಂತಹ ಗೊತ್ತಿರುವ ಪ್ರದೇಶವನ್ನು ಬಳಸಿ.",
        "table-name": "ಹೆಸರು",
        "table-phone": "ಫೋನ್",
        "table-address": "ವಿಳಾಸ",
        "table-type": "ಪ್ರಕಾರ",
        "table-quantity": "ಪ್ರಮಾಣ",
        "table-prep-time": "ತಯಾರಿ ಸಮಯ",
        "table-veg-nonveg": "ವೆಜ್/ನಾನ್-ವೆಜ್",
        "table-items": "ಸಂಸ್ಕರಿಸಿದ ಐಟಂಗಳು",
        "register-as-donor": "ದಾತೃವಾಗಿ ನೋಂದಣಿ ಮಾಡಿ",
        "register-as-ngo": "ಎನ್‌ಜಿಒವಾಗಿ ನೋಂದಣಿ ಮಾಡಿ"
    },
    te: {
        title: "🎯 స్మార్ట్ ఫుడ్ రీడిస్ట్రిబ్యూషన్ నెట్‌వర్క్ (SFRN)",
        description: "స్మార్ట్ ఫుడ్ రీడిస్ట్రిబ్యూషన్ నెట్‌వర్క్ యొక్క పూర్తి వివరణ<br>ఆహార సరప్లస్ మరియు ఆహార అసురక్షితత్వాన్ని కలిపే అధునాతన డిజిటల్ ప్లాట్‌ఫారమ్<br>రియల్-టైమ్ జియో-ట్రాకింగ్‌తో ఇంటెలిజెంట్ మ్యాచింగ్ అల్గారిథమ్‌లు",
        "register-stakeholder": "స్టేక్‌హోల్డర్‌గా నమోదు చేయండి",
        "try-cards": "వివిధ నమోదు కార్డులపై క్లిక్ చేసి ప్లాట్‌ఫారమ్ ఎలా పనిచేస్తుందో చూడండి!",
        "food-donor": "🍽 ఆహార దాత",
        "donor-desc": "రెస్టారెంట్‌లు, హోటల్‌లు, ఈవెంట్ ఆర్గనైజర్‌లు",
        "ngo-partner": "🏢 ఎన్‌జిఓ పార్ట్‌నర్",
        "ngo-desc": "కెపాసిటీ మేనేజ్‌మెంట్‌తో నాన్-ప్రాఫిట్‌లు",
        "live-map": "లైవ్ మ్యాప్ విజువలైజేషన్",
        dashboard: "మల్టి-స్టేక్‌హోల్డర్ డ్యాశ్‌బోర్డ్",
        "meals-saved": "సేవ్ చేసిన ఆహారం",
        "matches-made": "చేసిన మ్యాచ్‌లు",
        "total-food": "మొత్తం అందుబాటులో ఉన్న ఆహారం",
        "emergency-btn": "🚨 అత్యవసర ప్రతిస్పందన",
        "registered-members": "నమోదైన సభ్యులు",
        footer: "యూఎన్ ఎస్‌డిజి 2 మద్దతు: సున్నా ఆకలి",
        register: "నమోదు చేయండి",
        "name-placeholder": "మీ పేరు/సంస్థ",
        "phone-placeholder": "ఫోన్ నంబర్ (ఉదా., +91-XXXX)",
        "address-placeholder": "బల్లారిలో చిరునామా (ఉదా., గాంధీనగర్)",
        "quantity-placeholder": "అందుబాటులో ఉన్న సర్వింగుల సంఖ్య",
        "time-placeholder": "తయారీ సమయం",
        "select-veg-nonveg": "వెజ్/నాన్-వెజ్ ఎంచుకోండి",
        veg: "వెజ్",
        "non-veg": "నాన్-వెజ్",
        "camera-placeholder": "ఐటమ్ కౌంట్ కోసం ఇమేజ్ క్యాప్చర్ చేయండి",
        "register-submit": "నమోదు చేసి మ్యాప్‌కు జోడించండి",
        "matched-with": "సమీపంలో ఉన్నతో మ్యాచ్ అయింది",
        "at-distance": "వద్ద",
        "emergency-dispatched": "స్థానానికి అత్యవసర ప్రతిస్పందన పంపబడింది!",
        "geocoding-failed": "చిరునామా కోసం జియోకోడింగ్ విఫలమైంది. దయచేసి \"కౌల్ బజార్\" లేదా \"గాంధీనగర్\" వంటి తెలిసిన ప్రాంతాన్ని ఉపయోగించండి.",
        "table-name": "పేరు",
        "table-phone": "ఫోన్",
        "table-address": "చిరునామా",
        "table-type": "రకం",
        "table-quantity": "పరిమాణం",
        "table-prep-time": "తయారీ సమయం",
        "table-veg-nonveg": "వెజ్/నాన్-వెజ్",
        "table-items": "ప్రాసెస్ చేసిన ఐటమ్‌లు",
        "register-as-donor": "దాతగా నమోదు చేయండి",
        "register-as-ngo": "ఎన్‌జిఓగా నమోదు చేయండి"
    }
};

// Predefined zones in Ballari
const zones = [
    { lat: 15.1466, lng: 76.9238, title: 'Gandhinagar' },
    { lat: 15.1547, lng: 76.9205, title: 'Cowl Bazaar' },
    { lat: 15.1500, lng: 76.9300, title: 'Royal Circle' },
    { lat: 15.1400, lng: 76.9100, title: 'Parvathi Nagar' }
];

function initMap() {
    // Initialize Socket.io connection
    socket = io();

    // Center on Ballari, Karnataka
    const ballari = [15.1394, 76.9214];
    map = L.map('map').setView(ballari, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Add predefined zone markers (gray)
    zones.forEach(zone => {
        L.marker([zone.lat, zone.lng], {
            icon: L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-grey.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            })
        }).addTo(map)
          .bindPopup(`Zone: ${zone.title}`);
    });

    // Add sample NGOs in Ballari
    addMarker(15.1500, 76.9300, 'Helping Hands NGO', '+91-9876543210', 'Royal Circle, Ballari', 'ngo');
    addMarker(15.1400, 76.9100, 'Food for All Foundation', '+91-9123456789', 'Parvathi Nagar, Ballari', 'ngo');
    addMarker(15.1550, 76.9250, 'Community Support Center', '+91-8765432109', 'Cowl Bazaar, Ballari', 'ngo');

    // Modal handling
    const modal = document.getElementById('registration-modal');
    const cards = document.querySelectorAll('.card');
    const closeBtn = document.querySelector('.close');
    const form = document.getElementById('registration-form');

    cards.forEach(card => {
        card.addEventListener('click', () => {
            const type = card.dataset.type;
            document.getElementById('type-input').value = type;
            document.getElementById('modal-title').textContent = `Register as ${type.charAt(0).toUpperCase() + type.slice(1)}`;
            const quantityInput = document.getElementById('quantity-input');
            const timeInput = document.getElementById('time-input');
            const vegNonvegSelect = document.getElementById('veg-nonveg-select');
            const captureImageBtn = document.getElementById('capture-image-btn');
            const distanceInput = document.getElementById('distance-input');
            if (type === 'donor') {
                quantityInput.style.display = 'block';
                quantityInput.required = true;
                timeInput.style.display = 'block';
                timeInput.required = true;
                vegNonvegSelect.style.display = 'block';
                vegNonvegSelect.required = true;
                captureImageBtn.style.display = 'block';
                distanceInput.style.display = 'block';
                distanceInput.required = true;
            } else {
                quantityInput.style.display = 'none';
                quantityInput.required = false;
                timeInput.style.display = 'none';
                timeInput.required = false;
                vegNonvegSelect.style.display = 'none';
                vegNonvegSelect.required = false;
                captureImageBtn.style.display = 'none';
                distanceInput.style.display = 'none';
                distanceInput.required = false;
            }
            modal.style.display = 'block';
        });
    });

    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        stopCamera();
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            stopCamera();
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('name-input').value;
        const phone = document.getElementById('phone-input').value;
        const address = document.getElementById('address-input').value;
        const type = document.getElementById('type-input').value;
        const quantity = type === 'donor' ? parseInt(document.getElementById('quantity-input').value) : 0;
        const preparationTime = type === 'donor' ? document.getElementById('time-input').value : '';
        const vegNonveg = type === 'donor' ? document.getElementById('veg-nonveg-select').value : '';
        const imageFile = type === 'donor' ? capturedImageBlob : null;
        const distance = type === 'donor' ? parseInt(document.getElementById('distance-input').value) : 0;

        console.log(`Submitting registration: ${name}, ${phone}, ${address}, ${type}, quantity: ${quantity}, time: ${preparationTime}, veg/non-veg: ${vegNonveg}, distance: ${distance}`);

        // Simulate image processing
        let processedItems = {};
        if (imageFile) {
            processedItems = await simulateImageProcessing(imageFile);
            console.log('Processed items:', processedItems);
        }

        const coords = await geocodeAddress(address);
        if (coords) {
            console.log(`Geocoded to: ${coords.lat}, ${coords.lng}`);
            addMarker(coords.lat, coords.lng, name, phone, address, type, quantity, preparationTime, vegNonveg, processedItems, distance);
            updateDashboard();
            simulateMatching(type, coords.lat, coords.lng, distance);
            renderMembersList();
            modal.style.display = 'none';
            form.reset();
        } else {
            alert('Geocoding failed for the address. Please use a known area like "Cowl Bazaar" or "Gandhinagar".');
        }
    });

    // Emergency button
    document.getElementById('emergency-btn').addEventListener('click', () => {
        const randomLat = 15.1394 + (Math.random() - 0.5) * 0.1;
        const randomLng = 76.9214 + (Math.random() - 0.5) * 0.1;
        const emergencyMarker = L.marker([randomLat, randomLng], {
            icon: L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            })
        }).addTo(map).bindPopup('Emergency Location');

        // Simple flash effect
        let opacity = 1;
        const flashInterval = setInterval(() => {
            opacity = opacity === 1 ? 0.3 : 1;
            emergencyMarker.setOpacity(opacity);
        }, 500);
        setTimeout(() => {
            clearInterval(flashInterval);
            emergencyMarker.setOpacity(1);
        }, 5000);

        alert('Emergency response dispatched to the location!');
    });

    renderMembersList();

    // Camera event listeners
    document.getElementById('capture-image-btn').addEventListener('click', startCamera);
    document.getElementById('capture-photo-btn').addEventListener('click', capturePhoto);

    // Language selector event listener
    document.getElementById('language-select').addEventListener('change', (e) => {
        currentLanguage = e.target.value;
        updateUI();
    });
}

async function geocodeAddress(address) {
    // Fallback for known addresses in Ballari
    const knownAddresses = {
        'gandhinagar': { lat: 15.1466, lng: 76.9238 },
        'cowl bazaar': { lat: 15.1547, lng: 76.9205 },
        'royal circle': { lat: 15.1500, lng: 76.9300 },
        'parvathi nagar': { lat: 15.1400, lng: 76.9100 }
    };

    const lowerAddress = address.toLowerCase().trim();
    for (let key in knownAddresses) {
        if (lowerAddress.includes(key)) {
            console.log(`Using fallback coordinates for ${address}`);
            return knownAddresses[key];
        }
    }

    const query = `${address}, Ballari, Karnataka, India`;
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1&addressdetails=1`;
    
    try {
        const response = await fetch(url, {
            headers: { 'User-Agent': 'SFRN-Demo/1.0' } // Nominatim requires User-Agent
        });
        const data = await response.json();
        
        if (data && data.length > 0) {
            return {
                lat: parseFloat(data[0].lat),
                lng: parseFloat(data[0].lon)
            };
        }
    } catch (error) {
        console.error('Geocoding API error:', error);
    }
    return null;
}

function addMarker(lat, lng, name, phone, address, type, quantity = 0, preparationTime = '', vegNonveg = '', processedItems = {}, distance = 0) {
    let iconUrl;
    let colorGroup;
    switch (type) {
        case 'donor':
            iconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png';
            colorGroup = donors;
            break;
        case 'ngo':
            iconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png';
            colorGroup = ngos;
            break;
    }

    const popupText = type === 'donor' ? `${name} (${type}) - ${quantity} items (${vegNonveg}), Ready at: ${preparationTime}${distance > 0 ? `, Max Distance: ${distance} km` : ''}, Items: ${Object.keys(processedItems).length > 0 ? JSON.stringify(processedItems) : 'None'}` : `${name} (${type})`;
    const marker = L.marker([lat, lng], {
        icon: L.icon({
            iconUrl: iconUrl,
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        })
    }).addTo(map).bindPopup(popupText);

    colorGroup.push({ lat, lng, name, phone, address, type, marker, quantity, preparationTime, vegNonveg, processedItems, distance });
    if (type === 'donor') {
        totalFoodAvailable += quantity;
    }
}

function simulateMatching(type, lat, lng, maxDistance = 0) {
    let opposites = [];
    let oppositeType = '';
    switch (type) {
        case 'donor':
            opposites = ngos;
            oppositeType = 'NGO';
            break;
        case 'ngo':
            opposites = donors;
            oppositeType = 'Donor';
            break;
    }

    if (opposites.length > 0) {
        let candidates = opposites;
        if (type === 'donor' && maxDistance > 0) {
            candidates = opposites.filter(opp => haversineDistance(lat, lng, opp.lat, opp.lng) <= maxDistance);
        }
        if (candidates.length > 0) {
            let nearest = candidates.reduce((prev, curr) => {
                const dist1 = haversineDistance(lat, lng, prev.lat, prev.lng);
                const dist2 = haversineDistance(lat, lng, curr.lat, curr.lng);
                return dist2 < dist1 ? curr : prev;
            });

            const distance = haversineDistance(lat, lng, nearest.lat, nearest.lng);
            alert(`Matched with nearest ${oppositeType}: ${nearest.name} at ${distance.toFixed(2)} km`);

            // Show route
            if (routingControl) {
                map.removeControl(routingControl);
            }
            routingControl = L.Routing.control({
                waypoints: [
                    L.latLng(lat, lng),
                    L.latLng(nearest.lat, nearest.lng)
                ],
                routeWhileDragging: true,
                show: false
            }).addTo(map);

            matchesMade++;
        } else {
            alert(`No ${oppositeType} found within the specified distance.`);
        }
    }
}

function updateDashboard() {
    mealsSaved += 10; // Simulate
    document.getElementById('meals-saved').textContent = mealsSaved;
    document.getElementById('matches-made').textContent = matchesMade;
    document.getElementById('total-food-available').textContent = totalFoodAvailable;
}

function haversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function renderMembersList() {
    const membersTable = document.getElementById('members-table');
    let html = `<table><thead><tr><th>${translations[currentLanguage]['table-name']}</th><th>${translations[currentLanguage]['table-phone']}</th><th>${translations[currentLanguage]['table-address']}</th><th>${translations[currentLanguage]['table-type']}</th><th>${translations[currentLanguage]['table-quantity']}</th><th>${translations[currentLanguage]['table-prep-time']}</th><th>${translations[currentLanguage]['table-veg-nonveg']}</th><th>${translations[currentLanguage]['table-items']}</th></tr></thead><tbody>`;
    const allMembers = [...donors, ...ngos];
    allMembers.forEach(member => {
        const quantityDisplay = member.type === 'donor' ? member.quantity : '-';
        const timeDisplay = member.type === 'donor' ? member.preparationTime : '-';
        const vegNonvegDisplay = member.type === 'donor' ? member.vegNonveg : '-';
        const itemsDisplay = member.type === 'donor' && member.processedItems ? JSON.stringify(member.processedItems) : '-';
        html += `<tr><td>${member.name}</td><td>${member.phone}</td><td>${member.address}</td><td>${member.type}</td><td>${quantityDisplay}</td><td>${timeDisplay}</td><td>${vegNonvegDisplay}</td><td>${itemsDisplay}</td></tr>`;
    });
    html += '</tbody></table>';
    membersTable.innerHTML = html;
}

async function simulateImageProcessing(imageFile) {
    // Simulate image processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Simulate random item detection
    const possibleItems = ['Rice', 'Dal', 'Vegetables', 'Bread', 'Fruits', 'Meat', 'Chicken', 'Fish', 'Eggs', 'Milk'];
    const detectedItems = {};
    const numItems = Math.floor(Math.random() * 5) + 1; // 1 to 5 items
    for (let i = 0; i < numItems; i++) {
        const item = possibleItems[Math.floor(Math.random() * possibleItems.length)];
        const count = Math.floor(Math.random() * 10) + 1; // 1 to 10
        detectedItems[item] = count;
    }

    return detectedItems;
}

function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    const video = document.getElementById('camera-video');
    const canvas = document.getElementById('camera-canvas');
    video.style.display = 'none';
    canvas.style.display = 'none';
    document.getElementById('capture-photo-btn').style.display = 'none';
}

async function startCamera() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        const video = document.getElementById('camera-video');
        video.srcObject = stream;
        video.style.display = 'block';
        document.getElementById('capture-photo-btn').style.display = 'block';
    } catch (error) {
        alert('Camera access denied or not available.');
        console.error('Error accessing camera:', error);
    }
}

function capturePhoto() {
    const video = document.getElementById('camera-video');
    const canvas = document.getElementById('camera-canvas');
    const context = canvas.getContext('2d');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(blob => {
        capturedImageBlob = blob;
        stopCamera();
        canvas.style.display = 'block';
    }, 'image/jpeg');
}

window.addEventListener('load', initMap);
