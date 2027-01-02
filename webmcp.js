(function () {
  const site = window.HB_SITE || {};
  const flavours = ((window.HB_CONTENT && window.HB_CONTENT.flavourGroups) || [])
    .flatMap((group) => group.items.map((item) => ({ en: item.en, th: item.th })));

  const contact = {
    phone: site.phoneDisplay || "088-392-2276",
    phoneE164: site.phone || "+66883922276",
    email: site.email || "homebucha.phuket@gmail.com",
    line: site.line || "https://lin.ee/Ny1SDnQ",
    instagram: site.instagram || "https://www.instagram.com/homebucha.phuket/",
    instagramHandle: site.instagramHandle || "@homebucha.phuket",
    market: site.market || "Phuket Old Town Sunday Night Market Walking Street",
    hours: site.hours || "Sunday, typically 16:00–22:00; confirm on the day",
    area: site.area || "Wichit, Phuket, Thailand",
    origin: (site.origin || "https://homebuchaphuket.shop").replace(/\/$/, ""),
    maker: site.maker || "Adam",
  };

  function pageLang() {
    return document.documentElement.lang === "th" ? "th" : "en";
  }

  function prefix() {
    return pageLang() === "th" ? "/th" : "";
  }

  function textResult(text) {
    return { content: [{ type: "text", text: text }] };
  }

  function listFlavours(input) {
    const query = String((input && input.query) || "")
      .trim()
      .toLowerCase();
    const matches = flavours.filter((item) => {
      if (!query) return true;
      return item.en.toLowerCase().includes(query) || item.th.includes(query);
    });
    if (!matches.length) {
      return textResult("No Home Bucha flavour matched that search. Ask me which bottles are available today.");
    }
    const lines = matches.map((item) => item.en + " · " + item.th);
    return textResult(
      "Home Bucha flavours (190 ml, keep refrigerated). Stock changes by batch:\n- " + lines.join("\n- ")
    );
  }

  function getContact() {
    return textResult(
      [
        "Home Bucha contact",
        "Maker: " + contact.maker,
        "Phone: " + contact.phone + " (" + contact.phoneE164 + ")",
        "Email: " + contact.email,
        "LINE: " + contact.line,
        "Instagram: " + contact.instagramHandle + " " + contact.instagram,
        "Brewed in: " + contact.area,
        "Market: " + contact.market,
        "Hours: " + contact.hours,
        "Contact page: " + contact.origin + prefix() + "/contact/",
      ].join("\n")
    );
  }

  function getPricing() {
    return textResult(
      [
        "Home Bucha pricing",
        "Bottles are 190 ml and should be kept refrigerated.",
        "This website does not publish a fixed bottle price.",
        "Price, availability, pickup and delivery are confirmed when " + contact.maker + " replies.",
        "Sales in Phuket are in Thai baht (THB).",
        "Wholesale for cafes and restaurants is quoted on request.",
        "Pricing page: " + contact.origin + prefix() + "/pricing/",
      ].join("\n")
    );
  }

  function openPage(input) {
    const pages = {
      home: prefix() + "/",
      about: prefix() + "/about/",
      contact: prefix() + "/contact/",
      pricing: prefix() + "/pricing/",
      terms: prefix() + "/terms/",
      privacy: prefix() + "/privacy/",
      flavours: prefix() + "/#flavours",
    };
    const page = String((input && input.page) || "").toLowerCase();
    const href = pages[page];
    if (!href) {
      return textResult("Unknown page. Use home, about, contact, pricing, terms, privacy, or flavours.");
    }
    window.location.href = href;
    return textResult("Opening " + href);
  }

  function prepareEnquiry(input) {
    const details = String((input && input.details) || "").trim();
    const type = (input && input.type) === "wholesale" ? "wholesale" : "order";
    if (!details) {
      return textResult("Add the flavours and quantity, or the wholesale request, before sending an enquiry.");
    }

    const form = document.getElementById("enquiry-form");
    if (form) {
      const typeInput = form.querySelector('input[name="enquiry-type"][value="' + type + '"]');
      const detailsField = form.querySelector("#enquiry-details");
      if (typeInput) typeInput.checked = true;
      if (detailsField) detailsField.value = details;
      form.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    const intro =
      type === "wholesale"
        ? "Hi " + contact.maker + " — I’d like Home Bucha for my cafe / restaurant."
        : "Hi " + contact.maker + " — I’d like to order Home Bucha.";
    const body = intro + "\n\nDetails:\n" + details;
    const mailto =
      "mailto:" +
      contact.email +
      "?subject=" +
      encodeURIComponent(type === "wholesale" ? "Home Bucha wholesale enquiry" : "Home Bucha order enquiry") +
      "&body=" +
      encodeURIComponent(body);

    return textResult(
      [
        "Enquiry prepared. A person still needs to send it.",
        "LINE: " + contact.line,
        "Email: " + mailto,
        "Phone: " + contact.phoneE164,
        "",
        body,
      ].join("\n")
    );
  }

  const tools = [
    {
      name: "list_flavours",
      description: "List Home Bucha kombucha flavours, optionally filtered by an English or Thai name.",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Optional flavour name or fragment, such as pandan or ใบเตย.",
          },
        },
      },
      annotations: { readOnlyHint: true },
      execute: listFlavours,
    },
    {
      name: "get_contact",
      description: "Return Home Bucha phone, email, LINE, Instagram, market location and typical hours.",
      inputSchema: { type: "object", properties: {} },
      annotations: { readOnlyHint: true },
      execute: getContact,
    },
    {
      name: "get_pricing",
      description: "Return how Home Bucha bottle pricing works, including currency and where to confirm a price.",
      inputSchema: { type: "object", properties: {} },
      annotations: { readOnlyHint: true },
      execute: getPricing,
    },
    {
      name: "open_page",
      description: "Open a Home Bucha page such as about, contact, pricing, terms or privacy.",
      inputSchema: {
        type: "object",
        properties: {
          page: {
            type: "string",
            enum: ["home", "about", "contact", "pricing", "terms", "privacy", "flavours"],
            description: "Which site page to open.",
          },
        },
        required: ["page"],
      },
      execute: openPage,
    },
    {
      name: "prepare_enquiry",
      description: "Fill the order form and return LINE and email links for a bottle order or wholesale request.",
      inputSchema: {
        type: "object",
        properties: {
          details: {
            type: "string",
            description: "Flavours and quantity, or the wholesale request.",
          },
          type: {
            type: "string",
            enum: ["order", "wholesale"],
            description: "Whether this is a bottle order or a cafe and restaurant enquiry.",
          },
        },
        required: ["details"],
      },
      annotations: { consequentialHint: true },
      execute: prepareEnquiry,
    },
  ];

  function registerAll() {
    const register =
      (window.toolManager && window.toolManager.registerTool && window.toolManager) ||
      (document.modelContext && document.modelContext.registerTool && document.modelContext) ||
      (navigator.modelContext && navigator.modelContext.registerTool && navigator.modelContext);

    if (!register) return;

    tools.forEach((tool) => {
      try {
        if (register === window.toolManager) {
          register.registerTool({
            name: tool.name,
            title: tool.name,
            description: tool.description,
            naturalLanguageProperties: {
              description: tool.description,
              inputSchema: tool.inputSchema,
              outputSchema: { type: "object" },
            },
            inputSchema: tool.inputSchema,
            annotations: tool.annotations,
            execute: tool.execute,
          });
        } else {
          register.registerTool({
            name: tool.name,
            description: tool.description,
            inputSchema: tool.inputSchema,
            annotations: tool.annotations,
            execute: tool.execute,
          });
        }
      } catch (_) {
        /* WebMCP is optional; the page still works without it. */
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", registerAll);
  } else {
    registerAll();
  }
})();
