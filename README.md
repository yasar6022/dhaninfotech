# Dhan Infotech Website

HTML, CSS, JavaScript மட்டும். Backend, framework, build step எதுவும் இல்லை.
`index.html`-ஐ double-click செய்தாலே site ஓடும் (Google Drive மட்டும் விதிவிலக்கு).

## Files
| File / Folder | என்ன |
|---|---|
| `index, about, services, service, industries, careers, contact, privacy, 404 .html` | Website pages |
| `admin.html` | Site Manager: content, theme, forms, import/export |
| `data/site-data.js` | **எல்லா content, contact, social links, branding, colors ஒரே இடத்தில்** |
| `assets/` | CSS, JS, logo, service படங்கள் |

## 1. Content மாற்றுவது
1. `admin.html` திறந்து மாற்றுங்கள். உடனே preview ஆகும் (உங்கள் browser-ல் மட்டும்).
2. **Data** tab → **Download site-data.js** (Forms இணைத்த பிறகும் இதைச் செய்ய வேண்டும்).
3. அந்த file-ஐ `data/` folder-ல் replace செய்து upload செய்யுங்கள்.

Text editor-ல் `data/site-data.js`-ஐ நேரடியாகவும் edit செய்யலாம்.
**Live செய்வதற்கு முன்:** phone, email, address, social links அனைத்தும் இப்போது placeholder. உங்களுடையதை கொடுங்கள்.

**Admin tabs:** **Menu** (header menu, button, logo), **Footer** (text, link columns, copyright), **Leadership** (photo, name, bio, LinkedIn, numbers).
Leadership-ல் இருக்கும் "Your Name", "00+", "20XX" placeholder-களை live செய்வதற்கு முன் மாற்றுங்கள், அல்லது "Show this section"-ஐ OFF செய்யுங்கள்.

## Home page video
`assets/video/` folder-ல் உங்கள் video-வை `hero.mp4` என்ற பெயரில் போடுங்கள். MP4 (H.264), 10–20 seconds, sound இல்லாமல், 5 MB-க்கு கீழ் நல்லது. File இல்லையென்றால் சாதாரண hero தெரியும்.

Online video பயன்படுத்த: `admin.html` → **Hero** tab → **Video URL**-ல் direct `.mp4` link paste செய்யுங்கள் (YouTube, Google Drive share link வேலை செய்யாது). பிறகு **Data** tab → Download `site-data.js` → `data/` folder-ல் replace.

## Microsoft partner badge
உங்கள் company-க்கு அந்த designation இருந்தால் மட்டும் ON செய்யுங்கள். Official badge-ஐ Partner Center → Logo Builder-ல் download செய்து `admin.html` → **Hero** tab-ல் upload செய்யுங்கள்.

## 2. Google Forms இணைப்பது
இரண்டு forms: **Contact** (contact.html), **Career** (careers.html).

### A. Google Form உருவாக்குதல்
[forms.google.com](https://forms.google.com) → Blank form → கீழே உள்ள questions சேர்க்கவும்:

| Form | Key | Question | Type |
|---|---|---|---|
| Contact | `name` | Full name | Short answer |
| | `email` | Email | Short answer |
| | `phone` | Phone | Short answer |
| | `company` | Company | Short answer |
| | `service` | Service | **Short answer** |
| | `message` | Message | Paragraph |
| Career | `name`, `email`, `phone` | மேலே உள்ளபடி | Short answer |
| | `position` | Position | **Short answer** |
| | `resume` | Resume link | Short answer |
| | `message` | About you | Paragraph |

**முக்கியம்:**
- Google Form-ல் எந்த question-க்கும் **Required வைக்க வேண்டாம்** (website-ஏ check செய்யும்).
- Response validation வைக்க வேண்டாம். Dropdown பயன்படுத்த வேண்டாம்.
- Settings → **Collect email addresses: Do not collect**; **Limit to 1 response: OFF**; sign-in தேவைப்படும் restriction OFF.
- File upload question வேண்டாம் (அதற்கு Google sign-in கட்டாயம்). அதனால் resume link கேட்கிறோம்.
- Form publish ஆகி, யார் வேண்டுமானாலும் respond செய்யும்படி இருக்க வேண்டும்.

### B. Website-உடன் இணைத்தல்
1. Form editor-ல் ⋮ menu → **Get pre-filled link** (அல்லது Pre-fill form).
2. ஒவ்வொரு பெட்டியிலும் அந்த **key-ஐயே** type செய்யுங்கள். உதா: Full name பெட்டியில் `name`, Email பெட்டியில் `email`.
3. **Get link** → **Copy link**.
4. `admin.html` → **Forms** tab → paste → **Connect**.
5. **Data** tab → **Download site-data.js** → `data/` folder-ல் replace.
6. Website-ல் test அனுப்பி, Google Form → **Responses**-ல் வந்ததா பாருங்கள்.

Responses → **Link to Sheets** செய்தால் எல்லாம் spreadsheet-ல் வரும். Responses tab ⋮ → email notification-ஐ ON செய்யலாம்.

> Google, browser-க்கு பதில் தராது. அதனால் website "sent" என்று காட்டினாலும், internet இருந்ததை மட்டுமே அது உறுதி செய்யும். Setup தவறாக இருந்தால் response வராது. **Step 6 test கட்டாயம்.** Form-ல் question மாற்றினால் மீண்டும் இணைக்கவும்.

## 3. Google Drive integration (விருப்பம்)
Site data-வை உங்கள் Drive-ல் backup / restore செய்ய.
1. [console.cloud.google.com](https://console.cloud.google.com) → புதிய project → **Google Drive API** enable.
2. **Google Auth Platform** (OAuth consent screen) setup → External → உங்கள் Gmail-ஐ test user-ஆக சேர்க்கவும்.
3. Clients / Credentials → **OAuth client ID** → **Web application**.
4. **Authorized JavaScript origins**: `http://localhost:8000` மற்றும் உங்கள் domain (`https://www.yourdomain.com`).
5. Client ID-ஐ `admin.html` → Data tab-ல் paste செய்யவும். Client secret தேவையில்லை; அதை எங்கும் போடாதீர்கள்.

Local test: folder-ல் `python -m http.server 8000` → `http://localhost:8000/admin.html`.
இந்த site உருவாக்கிய Drive file-ஐ மட்டுமே அது பார்க்கும் (`drive.file` permission).

## 4. Hosting
Folder முழுவதையும் Netlify, Cloudflare Pages, GitHub Pages அல்லது cPanel `public_html`-ல் upload செய்யுங்கள்.

`admin.html` மூலம் யாரும் உங்கள் live site-ஐ மாற்ற முடியாது (அவர்கள் browser-ல் மட்டும் draft). ஆனால் password பாதுகாப்பு இல்லை; விரும்பினால் upload செய்யாமல் உங்கள் computer-ல் மட்டும் வைத்துக் கொள்ளலாம்.
