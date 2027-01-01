const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");
const origin = "https://homebuchaphuket.shop";

function write(rel, contents) {
  const file = path.join(dist, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function pagePath(lang, page) {
  const prefix = lang === "th" ? "/th" : "";
  if (page === "home") return prefix ? `${prefix}/` : "/";
  return `${prefix}/${page}/`;
}

function mdPath(lang, page) {
  const prefix = lang === "th" ? "/th" : "";
  if (page === "home") return `${prefix}/index.md`;
  return `${prefix}/${page}.md`;
}

const infoPages = {
  about: {
    en: {
      title: "About Home Bucha | Craft Kombucha in Phuket",
      description:
        "Adam brews Home Bucha sparkling kombucha in Wichit, Phuket, and sells bottles at Sunday Market in Phuket Old Town.",
      h1: "About Home Bucha",
      sections: [
        {
          h: "Who brews it",
          p: "I am Adam, and Home Bucha is my craft kombucha brand from Wichit, Phuket, Thailand. I create the recipes and brew every bottle myself. The site speaks in the first person because this is a one-person home-style brew, not a factory label. I started with water, tea, sugar and a kombucha culture, then kept tools clean and bottles sterilised so each batch could ferment into a tangy, lively drink.",
        },
        {
          h: "What Home Bucha is",
          p: "Home Bucha is naturally fermented sparkling tea. The gentle fizz comes from fermentation, and I keep the bottles chilled so the sparkle stays lively when you open them. Bottles are 190 ml and should stay refrigerated. A little sediment can form naturally. I do not make medical or health claims. The drink is sold for flavour, fermentation character and Phuket provenance.",
        },
        {
          h: "How a batch is made",
          p: "Tea is brewed and sweetened, then a kombucha culture and starter liquid go into the sweet tea. Over days the culture turns the tea tangy and aromatic. Fruit, herbs or botanicals can be added, then the tea goes into sterilised bottles and is kept cold. I do that bottling step carefully every time. Home Bucha is crafted as sparkling kombucha, not flat fermented tea.",
        },
        {
          h: "Where to find it",
          p: "Come find me at Phuket Old Town Sunday Night Market Walking Street, typically Sunday evening. Hours can change, so confirm on the day. Flavours include Original, Hibiscus, Passion Fruit, Lemon Mint, Black Goji Berry, Ginger, Lemongrass, White Turmeric, Pandan, Butterfly Pea, Chamomile, Rose and Beetroot, Lavender, Chrysanthemum, and Tom Yum Inspired. Stock changes by batch.",
        },
        {
          h: "How to reach me",
          p: "Call 088-392-2276, email homebucha.phuket@gmail.com, message LINE at https://lin.ee/Ny1SDnQ, or Instagram @homebucha.phuket. Cafes and restaurants can ask about wholesale. More contact details are on the contact page, and bottle pricing is explained on the pricing page.",
        },
      ],
    },
    th: {
      title: "เรื่องของ Home Bucha | คอมบูชาหมักเองที่ภูเก็ต",
      description:
        "ผมชื่ออดัม หมักคอมบูชา Home Bucha ที่วิชิต ภูเก็ต และขายที่ตลาดวันอาทิตย์เมืองเก่าภูเก็ต",
      h1: "เรื่องของ Home Bucha",
      sections: [
        {
          h: "ใครเป็นคนหมัก",
          p: "ผมหมัก Home Bucha เองที่วิชิต ภูเก็ต คิดสูตรเอง และดูแลทุกขวดด้วยตัวเอง เว็บนี้ใช้สรรพนามแทนตัวเพราะเป็นงานหมักคนเดียว ไม่ใช่โรงงาน เริ่มจากน้ำ ชา น้ำตาล และหัวเชื้อคอมบูชา แล้วดูแลอุปกรณ์ให้สะอาด ฆ่าเชื้อขวดก่อนบรรจุ เพื่อให้ได้ชาหมักรสเปรี้ยวซ่า",
        },
        {
          h: "Home Bucha คืออะไร",
          p: "Home Bucha คือชาหมักที่ตั้งใจให้ซ่าเบา ๆ จากการหมัก ผมเก็บขวดแช่เย็นไว้ พอเปิดแล้วยังซ่าอยู่ ขวดละ 190 มล. ควรเก็บในตู้เย็น อาจมีตะกอนเล็กน้อยจากการหมัก ผมไม่ได้อ้างสรรพคุณทางการแพทย์หรือสุขภาพ ขายเพราะรสชาติ กลิ่นจากการหมัก และหมักที่ภูเก็ต",
        },
        {
          h: "หมักยังไง",
          p: "ชงชาใส่น้ำตาล เติมหัวเชื้อ แล้วปล่อยให้หมักหลายวัน จากนั้นเติมผลไม้ สมุนไพร หรือดอกไม้ได้ตามรส แล้วใส่ขวดที่ฆ่าเชื้อ เก็บเย็นพร้อมดื่ม ผมทำขั้นนี้พิถีพิถันทุกครั้ง Home Bucha เป็นคอมบูชาซ่า ไม่ใช่ชาหมักนิ่ง ๆ",
        },
        {
          h: "หาซื้อได้ที่ไหน",
          p: "แวะมาได้ที่ถนนคนเดินตลาดนัดวันอาทิตย์ เมืองเก่าภูเก็ต โดยทั่วไปช่วงเย็นวันอาทิตย์ เวลาอาจเปลี่ยน ควรถามอีกครั้งในวันนั้น รสที่มี เช่น ดั้งเดิม กระเจี๊ยบ เสาวรส เลมอนมินต์ เก๋ากี้ดำ ขิง ตะไคร้ ขมิ้นขาว ใบเตย อัญชัน คาโมมายล์ กุหลาบบีทรูท ลาเวนเดอร์ เก๊กฮวย และต้มยำ ของเปลี่ยนตามรอบหมัก",
        },
        {
          h: "ติดต่อผม",
          p: "โทร 088-392-2276 อีเมล homebucha.phuket@gmail.com ทัก LINE ที่ https://lin.ee/Ny1SDnQ หรือ Instagram @homebucha.phuket คาเฟ่และร้านอาหารสอบถามขายส่งได้ รายละเอียดเพิ่มอยู่ที่หน้าติดต่อ และเรื่องราคาอยู่ที่หน้าราคา",
        },
      ],
    },
  },
  contact: {
    en: {
      title: "Contact Home Bucha | Phuket Kombucha",
      description:
        "Contact Adam at Home Bucha in Phuket by phone, email, LINE or Instagram for bottles, Sunday Market pickup and wholesale.",
      h1: "Contact Home Bucha",
      sections: [
        {
          h: "Message me directly",
          p: "I created Home Bucha and I answer orders myself. Tell me which flavours you want and how many 190 ml bottles you would like, or ask about selling Home Bucha in a cafe or restaurant. I confirm availability, price, pickup and delivery when I reply. There is no online checkout and no account login on this website.",
        },
        {
          h: "Phone, email, LINE and Instagram",
          p: "Phone: 088-392-2276 (+66883922276). Email: homebucha.phuket@gmail.com. LINE: https://lin.ee/Ny1SDnQ. Instagram: @homebucha.phuket, https://www.instagram.com/homebucha.phuket/. English and Thai are both fine. Please include the pickup day or delivery area if you already know it.",
        },
        {
          h: "Sunday Market",
          p: "Find Home Bucha at Phuket Old Town Sunday Night Market Walking Street. Typical hours are Sunday 16:00 to 22:00, but market timing can change, so confirm on the day. The stall is in Phuket Old Town; the brewery work is in Wichit, Phuket, Thailand. Map search: Phuket Old Town Sunday Night Market Walking Street.",
        },
        {
          h: "Orders and wholesale",
          p: "Bottle orders and cafe or restaurant wholesale are arranged through those contact channels. Market pours and bottle sales follow what is available that day. Keep bottles refrigerated, open them slowly, and check the best-before date. For prices, read the pricing page. For how I brew, read the about page.",
        },
      ],
    },
    th: {
      title: "ติดต่อ Home Bucha | คอมบูชาภูเก็ต",
      description:
        "ติดต่อ Home Bucha ที่ภูเก็ต ทางโทร อีเมล LINE หรือ Instagram สำหรับสั่งขวด รับที่ตลาดวันอาทิตย์ และขายส่ง",
      h1: "ติดต่อ Home Bucha",
      sections: [
        {
          h: "ทักมาได้เลย",
          p: "ผมหมัก Home Bucha เอง และตอบเรื่องสั่งเอง บอกรสที่อยากได้กับจำนวนขวด 190 มล. หรือถามเรื่องนำไปวางที่คาเฟ่หรือร้านอาหาร ของที่มี ราคา การมารับ หรือจัดส่ง จะยืนยันเมื่อผมตอบกลับ เว็บนี้ไม่มีระบบชำระเงินออนไลน์ และไม่ต้องล็อกอิน",
        },
        {
          h: "โทร อีเมล LINE และ Instagram",
          p: "โทร 088-392-2276 (+66883922276) อีเมล homebucha.phuket@gmail.com LINE https://lin.ee/Ny1SDnQ Instagram @homebucha.phuket ที่ https://www.instagram.com/homebucha.phuket/ ทักภาษาไทยหรืออังกฤษได้ ถ้าทราบวันรับหรือย่านจัดส่ง ใส่มาด้วยได้เลย",
        },
        {
          h: "ตลาดวันอาทิตย์",
          p: "พบ Home Bucha ได้ที่ถนนคนเดินตลาดนัดวันอาทิตย์ เมืองเก่าภูเก็ต เวลาโดยประมาณคือวันอาทิตย์ 16:00 ถึง 22:00 แต่อาจเปลี่ยน ควรถามอีกครั้งในวันนั้น แผงอยู่เมืองเก่าภูเก็ต ส่วนงานหมักอยู่ที่วิชิต ภูเก็ต ค้นแผนที่ได้ด้วยคำว่า Phuket Old Town Sunday Night Market Walking Street",
        },
        {
          h: "สั่งซื้อและขายส่ง",
          p: "สั่งขวดหรือสอบถามขายส่งผ่านช่องทางด้านบน การขายที่ตลาดขึ้นกับของที่มีในวันนั้น เก็บขวดในตู้เย็น เปิดฝาช้า ๆ และดูวันหมดอายุ เรื่องราคาดูที่หน้าราคา เรื่องการหมักดูที่หน้าเรื่องของ Home Bucha",
        },
      ],
    },
  },
  pricing: {
    en: {
      title: "Home Bucha Pricing | Phuket Kombucha Bottles",
      description:
        "Home Bucha pricing in Phuket: 190 ml bottles, Thai baht, and prices confirmed when Adam replies. No login required.",
      h1: "Home Bucha pricing",
      sections: [
        {
          h: "What you can buy",
          p: "Home Bucha is sold as 190 ml bottles of naturally sparkling kombucha, and sometimes as a pour at Sunday Market in Phuket Old Town. Flavours change by batch. Every bottle should be kept refrigerated. This pricing page is public: you do not need JavaScript, an account, or a login to read it.",
        },
        {
          h: "How prices work",
          p: "This website does not publish a fixed bottle price. Availability, price, pickup and delivery are confirmed when I reply on LINE, Instagram, phone or email. Sales in Phuket are in Thai baht (THB). I confirm the current price for the bottles you ask about, including any market pour, before you pay. If a flavour is sold out, I will say so in that reply.",
        },
        {
          h: "Wholesale",
          p: "Cafes and restaurants can ask about wholesale. Wholesale price, minimum quantity, pickup and delivery are quoted for that request. There is no public wholesale rate card on this site, because stock and delivery depend on the week and the venue.",
        },
        {
          h: "How to get a current price",
          p: "Message me with the flavours and quantity. Phone 088-392-2276, email homebucha.phuket@gmail.com, LINE https://lin.ee/Ny1SDnQ, or Instagram @homebucha.phuket. Sunday Market sales follow what is available that day. Read the contact page for hours and the about page for how the kombucha is made.",
        },
      ],
    },
    th: {
      title: "ราคา Home Bucha | คอมบูชาภูเก็ต",
      description:
        "ราคาคอมบูชา Home Bucha ที่ภูเก็ต ขวดละ 190 มล. คิดเป็นเงินบาท และยืนยันราคาเมื่อผมตอบกลับ ไม่ต้องล็อกอิน",
      h1: "ราคา Home Bucha",
      sections: [
        {
          h: "ซื้ออะไรได้บ้าง",
          p: "Home Bucha ขายเป็นขวดคอมบูชาซ่า ขนาด 190 มล. และบางวันมีรินชิมที่ตลาดวันอาทิตย์เมืองเก่าภูเก็ต รสเปลี่ยนตามรอบหมัก ทุกขวดควรเก็บในตู้เย็น หน้าราคานี้อ่านได้โดยไม่ต้องใช้จาวาสคริปต์ ไม่ต้องมีบัญชี และไม่ต้องล็อกอิน",
        },
        {
          h: "ราคาคิดยังไง",
          p: "เว็บนี้ไม่ได้ลงราคากลางต่อขวด ของที่มี ราคา การมารับ หรือจัดส่ง จะยืนยันเมื่อผมตอบทาง LINE Instagram โทร หรืออีเมล การขายที่ภูเก็ตคิดเป็นเงินบาท (THB) ผมยืนยันราคาปัจจุบันของขวดที่คุณถาม รวมถึงราคารินที่ตลาด ก่อนชำระ ถ้ารสไหนหมด จะบอกในข้อความตอบกลับ",
        },
        {
          h: "ขายส่ง",
          p: "คาเฟ่และร้านอาหารสอบถามขายส่งได้ ราคาขายส่ง จำนวนขั้นต่ำ การมารับ และจัดส่ง จะเสนอเป็นรายคำขอ เว็บนี้ไม่มีตารางราคาขายส่ง เพราะของและการส่งขึ้นกับสัปดาห์และร้าน",
        },
        {
          h: "ถามราคาปัจจุบัน",
          p: "ทักมาพร้อมรสและจำนวน โทร 088-392-2276 อีเมล homebucha.phuket@gmail.com LINE https://lin.ee/Ny1SDnQ หรือ Instagram @homebucha.phuket การขายที่ตลาดวันอาทิตย์ขึ้นกับของที่มีในวันนั้น เวลาและช่องทางติดต่อดูที่หน้าติดต่อ วิธีหมักดูที่หน้าเรื่องของ Home Bucha",
        },
      ],
    },
  },
};

function linkify(text, lang) {
  const aboutHref = pagePath(lang, "about");
  const contactHref = pagePath(lang, "contact");
  const pricingHref = pagePath(lang, "pricing");
  return escapeHtml(text)
    .replace(
      /homebucha\.phuket@gmail\.com/g,
      '<a href="mailto:homebucha.phuket@gmail.com">homebucha.phuket@gmail.com</a>'
    )
    .replace(/\+66883922276/g, '<a href="tel:+66883922276">+66883922276</a>')
    .replace(/088-392-2276/g, '<a href="tel:+66883922276">088-392-2276</a>')
    .replace(
      /https:\/\/lin\.ee\/Ny1SDnQ/g,
      '<a href="https://lin.ee/Ny1SDnQ" target="_blank" rel="noopener noreferrer">https://lin.ee/Ny1SDnQ</a>'
    )
    .replace(
      /https:\/\/www\.instagram\.com\/homebucha\.phuket\//g,
      '<a href="https://www.instagram.com/homebucha.phuket/" target="_blank" rel="noopener noreferrer">https://www.instagram.com/homebucha.phuket/</a>'
    )
    .replace(
      /@homebucha\.phuket/g,
      '<a href="https://www.instagram.com/homebucha.phuket/" target="_blank" rel="noopener noreferrer">@homebucha.phuket</a>'
    )
    .replace(/the pricing page/g, `<a href="${pricingHref}">the pricing page</a>`)
    .replace(/the contact page/g, `<a href="${contactHref}">the contact page</a>`)
    .replace(/the about page/g, `<a href="${aboutHref}">the about page</a>`)
    .replace(/หน้าราคา(?!นี้)/g, `<a href="${pricingHref}">หน้าราคา</a>`)
    .replace(/หน้าติดต่อ/g, `<a href="${contactHref}">หน้าติดต่อ</a>`)
    .replace(
      /หน้าเรื่องของ Home Bucha/g,
      `<a href="${aboutHref}">หน้าเรื่องของ Home Bucha</a>`
    );
}

function infoHtml(lang, page) {
  const copy = infoPages[page][lang];
  const url = `${origin}${pagePath(lang, page)}`;
  const md = mdPath(lang, page);
  const nav = {
    home: lang === "th" ? "หน้าแรก" : "Home",
    about: lang === "th" ? "เรื่องราว" : "About",
    pricing: lang === "th" ? "ราคา" : "Pricing",
    contact: lang === "th" ? "ติดต่อ" : "Contact",
    terms: lang === "th" ? "เงื่อนไข" : "Terms",
    privacy: lang === "th" ? "ความเป็นส่วนตัว" : "Privacy",
    back: lang === "th" ? "กลับไป Home Bucha" : "Back to Home Bucha",
  };
  const sections = copy.sections
    .map(
      (section) => `
      <section class="legal-block">
        <h2>${escapeHtml(section.h)}</h2>
        <p>${linkify(section.p, lang)}</p>
      </section>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(copy.title)}</title>
  <meta name="description" content="${escapeHtml(copy.description)}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <meta name="theme-color" content="#f7e2c8" />
  <link rel="canonical" href="${url}" />
  <link rel="alternate" hreflang="en" href="${origin}${pagePath("en", page)}" />
  <link rel="alternate" hreflang="th" href="${origin}${pagePath("th", page)}" />
  <link rel="alternate" hreflang="x-default" href="${origin}${pagePath("en", page)}" />
  <link rel="describedby" href="/llms.txt" />
  <link rel="alternate" type="text/markdown" href="${md}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Home Bucha" />
  <meta property="og:title" content="${escapeHtml(copy.title)}" />
  <meta property="og:description" content="${escapeHtml(copy.description)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:locale" content="${lang === "th" ? "th_TH" : "en_TH"}" />
  <meta property="og:image" content="${origin}/images/stall-front.webp" />
  <link rel="icon" href="/favicon.ico" sizes="32x32" />
  <link rel="icon" href="/images/favicon-32.webp" type="image/webp" sizes="32x32" />
  <link rel="apple-touch-icon" href="/images/apple-touch-icon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Bai+Jamjuree:wght@400;500;600;700&family=Baloo+2:wght@600;700;800&family=Figtree:wght@400;500;600;700&family=Pattaya&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css" />
  <script type="application/ld+json">
  ${JSON.stringify(
    page === "pricing"
      ? {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${url}#webpage`,
              url,
              name: copy.title,
              description: copy.description,
              inLanguage: lang,
              isPartOf: { "@id": `${origin}/#website` },
              about: { "@id": `${origin}/#business` },
            },
            {
              "@type": "Product",
              "@id": `${url}#bottle`,
              name: lang === "th" ? "คอมบูชา Home Bucha 190 มล." : "Home Bucha kombucha, 190 ml",
              description:
                lang === "th"
                  ? "ขวดคอมบูชาซ่า 190 มล. ราคาเป็นเงินบาท และยืนยันเมื่อผมตอบกลับ"
                  : "190 ml sparkling kombucha bottle. Price is in Thai baht and confirmed when I reply.",
              brand: { "@type": "Brand", name: "Home Bucha" },
              offers: {
                "@type": "Offer",
                url,
                priceCurrency: "THB",
                availability: "https://schema.org/LimitedAvailability",
                seller: { "@id": `${origin}/#business` },
              },
            },
          ],
        }
      : {
          "@context": "https://schema.org",
          "@type": page === "contact" ? "ContactPage" : page === "about" ? "AboutPage" : "WebPage",
          "@id": `${url}#webpage`,
          url,
          name: copy.title,
          description: copy.description,
          inLanguage: lang,
          isPartOf: { "@id": `${origin}/#website` },
          about: { "@id": `${origin}/#business` },
        },
    null,
    2
  )}
  </script>
</head>
<body class="legal-page">
  <a class="skip-link" href="#main">${lang === "th" ? "ข้ามไปยังเนื้อหา" : "Skip to content"}</a>
  <header class="legal-header">
    <div class="legal-header-inner">
      <a class="brand" href="${pagePath(lang, "home")}" aria-label="Home Bucha">
        <span class="brand-mark">
          <img src="/images/logo.webp" alt="${lang === "th" ? "โลโก้ Home Bucha" : "Home Bucha logo"}" width="120" height="135" />
        </span>
      </a>
      <nav class="legal-nav" aria-label="${lang === "th" ? "หน้าเว็บ" : "Site"}">
        <a href="${pagePath(lang, "home")}">${nav.home}</a>
        <a href="${pagePath(lang, "about")}"${page === "about" ? ' aria-current="page"' : ""}>${nav.about}</a>
        <a href="${pagePath(lang, "pricing")}"${page === "pricing" ? ' aria-current="page"' : ""}>${nav.pricing}</a>
        <a href="${pagePath(lang, "contact")}"${page === "contact" ? ' aria-current="page"' : ""}>${nav.contact}</a>
        <a href="${pagePath(lang, "terms")}">${nav.terms}</a>
        <a href="${pagePath(lang, "privacy")}">${nav.privacy}</a>
      </nav>
      <div class="lang-switch" role="group" aria-label="${lang === "th" ? "ภาษา" : "Language"}">
        <a class="lang-btn${lang === "en" ? " is-active" : ""}" data-lang="en" href="${pagePath("en", page)}" hreflang="en"${lang === "en" ? ' aria-current="true"' : ""}>EN</a>
        <a class="lang-btn${lang === "th" ? " is-active" : ""}" data-lang="th" href="${pagePath("th", page)}" hreflang="th"${lang === "th" ? ' aria-current="true"' : ""}>TH</a>
      </div>
    </div>
  </header>
  <main id="main" class="legal-main">
    <p class="section-kicker">${lang === "th" ? "อัปเดตล่าสุด: 1 มกราคม 2027" : "Last updated: 1 January 2027"}</p>
    <h1>${escapeHtml(copy.h1)}</h1>
    <div class="legal-sections">${sections}
    </div>
    <p class="legal-back">
      <a href="${pagePath(lang, "home")}">${nav.back}</a>
    </p>
  </main>
  <footer class="legal-footer">
    <p>${lang === "th" ? "หมักที่วิชิต ภูเก็ต" : "Brewed in Wichit, Phuket, Thailand"}</p>
    <p>© 2027 Home Bucha</p>
  </footer>
  <script src="/webmcp.js"></script>
  <script src="/cookies.js"></script>
</body>
</html>
`;
}

function infoMarkdown(lang, page) {
  const copy = infoPages[page][lang];
  const lines = [`# ${copy.h1}`, "", copy.description, ""];
  for (const section of copy.sections) {
    lines.push(`## ${section.h}`, "", section.p, "");
  }
  lines.push(
    "## Links",
    "",
    `- [Home](${origin}${pagePath(lang, "home")})`,
    `- [About](${origin}${pagePath(lang, "about")})`,
    `- [Pricing](${origin}${pagePath(lang, "pricing")})`,
    `- [Contact](${origin}${pagePath(lang, "contact")})`,
    `- [llms.txt](${origin}/llms.txt)`,
    ""
  );
  return lines.join("\n");
}

function homeMarkdown(lang) {
  if (lang === "th") {
    return `# คอมบูชาหมักเองที่ภูเก็ต | Home Bucha

Home Bucha คอมบูชาหมักเองที่ภูเก็ต ชาหมักซ่าเบา ๆ รสดั้งเดิม เสาวรส ใบเตย ที่ตลาดวันอาทิตย์เมืองเก่า

## เรื่องของ Home Bucha

ผมคิดสูตรและหมัก Home Bucha เองที่วิชิต ภูเก็ต เริ่มจากชา น้ำตาล และหัวเชื้อคอมบูชา

## รสชาติ

ดั้งเดิม, กระเจี๊ยบแดง, เสาวรส, เลมอนมินต์, เก๋ากี้ดำ, ขิง, ตะไคร้, ขมิ้นขาว, ใบเตย, อัญชัน, คาโมมายล์, กุหลาบบีทรูท, ลาเวนเดอร์, เก๊กฮวย, ต้มยำ

ขวดละ 190 มล. เก็บในตู้เย็น ราคาไม่ได้ลงเป็นตัวเลขบนเว็บ จะยืนยันเมื่อผมตอบกลับ คิดเป็นเงินบาท (THB)

## ติดต่อ

- โทร: 088-392-2276
- อีเมล: homebucha.phuket@gmail.com
- LINE: https://lin.ee/Ny1SDnQ
- Instagram: https://www.instagram.com/homebucha.phuket/
- ตลาด: ถนนคนเดินตลาดนัดวันอาทิตย์ เมืองเก่าภูเก็ต

## หน้าอื่น

- [เรื่องราว](${origin}/th/about/)
- [ราคา](${origin}/th/pricing/)
- [ติดต่อ](${origin}/th/contact/)
- [เงื่อนไข](${origin}/th/terms/)
- [ความเป็นส่วนตัว](${origin}/th/privacy/)
- [llms.txt](${origin}/llms.txt)
`;
  }

  return `# Kombucha in Phuket | Home Bucha

I brew sparkling kombucha in Phuket, Thailand. Original, Passion Fruit, Pandan and more at Sunday Market Old Town. Call, LINE or email.

## About

Home Bucha is my Phuket kombucha brand. I create and brew every bottle in Wichit, Phuket, then bring it to Sunday Market in Phuket Old Town.

## Flavours

Original, Hibiscus, Passion Fruit, Lemon Mint, Black Goji Berry, Ginger, Lemongrass, White Turmeric, Pandan, Butterfly Pea, Chamomile, Rose and Beetroot, Lavender, Chrysanthemum, Tom Yum Inspired.

190 ml per bottle. Keep refrigerated. This website does not publish a fixed bottle price. Price is confirmed when I reply. Sales are in Thai baht (THB).

## Contact

- Phone: 088-392-2276
- Email: homebucha.phuket@gmail.com
- LINE: https://lin.ee/Ny1SDnQ
- Instagram: https://www.instagram.com/homebucha.phuket/
- Market: Phuket Old Town Sunday Night Market Walking Street

## More pages

- [About](${origin}/about/)
- [Pricing](${origin}/pricing/)
- [Contact](${origin}/contact/)
- [Terms](${origin}/terms/)
- [Privacy](${origin}/privacy/)
- [llms.txt](${origin}/llms.txt)
`;
}

function legalMarkdown(lang, page, legalData) {
  const content = (page === "privacy" ? legalData.privacyCopy : legalData.termsCopy)[lang];
  const lines = [`# ${content.h1}`, "", content.description, ""];
  for (const section of content.sections) {
    lines.push(`## ${section.h}`, "", section.p, "");
  }
  return lines.join("\n");
}

function loadLegalData() {
  const src = fs.readFileSync(path.join(root, "legal.js"), "utf8");
  const end = src.indexOf("function pagePath");
  if (end < 0) throw new Error("Could not read legal copy from legal.js");
  return new Function(`${src.slice(0, end)}; return { privacyCopy, termsCopy };`)();
}

function buildAgentPages() {
  const legalData = loadLegalData();
  for (const lang of ["en", "th"]) {
    const prefix = lang === "th" ? "th/" : "";
    write(`${prefix}index.md`, homeMarkdown(lang));
    for (const page of ["about", "contact", "pricing"]) {
      write(`${prefix}${page}/index.html`, infoHtml(lang, page));
      write(`${prefix}${page}.md`, infoMarkdown(lang, page));
    }
    write(`${prefix}terms.md`, legalMarkdown(lang, "terms", legalData));
    write(`${prefix}privacy.md`, legalMarkdown(lang, "privacy", legalData));
  }
  write("en/about/index.html", `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><link rel="canonical" href="${origin}/about/" /><meta http-equiv="refresh" content="0; url=/about/" /><title>Redirecting</title></head><body><p><a href="/about/">About Home Bucha</a></p></body></html>\n`);
  write("en/contact/index.html", `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><link rel="canonical" href="${origin}/contact/" /><meta http-equiv="refresh" content="0; url=/contact/" /><title>Redirecting</title></head><body><p><a href="/contact/">Contact Home Bucha</a></p></body></html>\n`);
  write("en/pricing/index.html", `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><link rel="canonical" href="${origin}/pricing/" /><meta http-equiv="refresh" content="0; url=/pricing/" /><title>Redirecting</title></head><body><p><a href="/pricing/">Home Bucha pricing</a></p></body></html>\n`);
}

if (require.main === module) buildAgentPages();

module.exports = { buildAgentPages };
