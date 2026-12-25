const $ = (s) => document.querySelector(s),
  modal = $("dialog"),
  live = !!(backend.url && backend.key),
  db =
    live &&
    supabase.createClient(backend.url, backend.key, {
      auth: { persistSession: false, detectSessionInUrl: false },
    }),
  icons = () => lucide.createIcons(),
  icon = (x) => '<i data-lucide="' + x + '"></i>';
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;")
    .replaceAll(">", "&gt;");
const policies = {
  Privacy:
    "We collect Social Security numbers for identity verification and authorized screening. We use contact details, housing history, income evidence and identification to evaluate an application, verify information, administer tenancy and communicate decisions. Authorized staff and necessary service providers may process these records. Only the preferred property address is used for address suggestions. Do not email documents. Mask unrelated transactions and full account numbers. Ask the leasing team about access, corrections, retention, deletion or applicable state privacy rights. Some records must be kept for legal obligations or disputes.",
  Refund:
    "Review the written fee disclosure before paying. An application fee covers screening and may be nonrefundable where lawful. A fee does not reserve a home. Holding deposits and security deposits have separate written terms. Refund deadlines, allowable deductions, receipts and itemized statements follow state and local law. Report duplicate or disputed charges to the leasing team with the transaction reference. Never send banking passwords.",
  Agent:
    "Verify the agent’s identity, license where required, and authority to represent a property before signing or paying. Request agency, compensation and conflict disclosures in writing. Agents must follow fair housing laws and protect applicant information. Report suspected impersonation, discrimination or requests for off-platform payments to management.",
  Tenancy:
    "Housing is offered without discrimination based on race, color, national origin, religion, sex, disability, familial status or other protected characteristics. Reasonable accommodations may be requested. Each adult applies separately. Written lease terms govern rent, deposits, utilities, maintenance, entry, notice and renewal subject to applicable law. Report repairs promptly. If a consumer report contributes to adverse action, you are entitled to the required notice, the reporting agency’s contact details, a free report on request within 60 days and the right to dispute inaccuracies.",
  "Pet & Parking":
    "Confirm pet limits, fees and approval in the written animal addendum before move-in. Assistance animals are handled through the accommodation process and are exempt from pet fees and pet restrictions where required. Request accessible parking as needed. Parking preferences do not reserve a space. Check the lease for permits, assigned spaces, guest rules, charges and lawful towing procedures.",
};
const faq = [
  [
    "Can I apply for a specific address?",
    "Yes. Type the street address, choose a suggestion or enter it in full, including city, state and ZIP code. Availability is confirmed separately.",
  ],
  [
    "Who needs to apply?",
    "Each adult planning to live in the home submits a separate application. List the other occupants in your household section.",
  ],
  [
    "What should I have ready?",
    "Gather your current and prior addresses, landlord contact, income details, recent account statement and valid government-issued photo ID.",
  ],
  [
    "How much income do I need?",
    "Some properties require combined verifiable income of three times the monthly rent. Ask about the criteria and lawful income sources for your specific property.",
  ],
  [
    "Can I use a guarantor?",
    "Ask the leasing team first. Guarantor requirements vary by property.",
  ],
  [
    "What if I’m self-employed?",
    "Enter your business or income source and monthly gross income. Management may request additional evidence to verify variable income.",
  ],
  [
    "Can I redact my statement?",
    "Keep your name, statement period and relevant deposits visible. Mask account numbers and unrelated spending. Never provide a bank login.",
  ],
  [
    "Which file formats can I upload?",
    "Use PDF, JPEG, PNG, HEIC, HEIF, WebP, GIF, TIFF, BMP, AVIF, JPEG XL or JPEG 2000. Maximum 20 MB per file. Make sure names, dates and other required details are legible.",
  ],
  [
    "What happens after I apply?",
    "The leasing team reviews your documents and rental history. Sign in for updates and check your inbox for changes to your background review.",
  ],
  [
    "What does “Cleared” mean?",
    "Your background review is complete. Final lease approval, property availability and payment requirements are separate.",
  ],
  [
    "Can I correct my information?",
    "Use Back to edit before submitting. After submission, contact the leasing team and reference the property. Do not email identification or statements.",
  ],
  [
    "When do I pay the application fee?",
    "Review the fee and refund terms first. Any requested charge appears in your dashboard. A payment does not guarantee approval.",
  ],
  [
    "How do I pay my deposit or rent?",
    "Sign in to view charges and the payment methods enabled for your account. Verify the written lease and recipient before sending funds.",
  ],
  [
    "Are pets allowed?",
    "Rules vary by home. Include your pets in the application. Assistance animals are handled separately from pets.",
  ],
  [
    "Can I request more than one parking space?",
    "Select the spaces you need and include vehicle details. The leasing team will confirm availability and costs.",
  ],
  [
    "Will I need renters insurance?",
    "Some leases require liability coverage of at least $100,000. Confirm the required amount and proof deadline with management.",
  ],
  [
    "How can I request an accommodation?",
    "Contact the leasing team for an accessible application, assistance animal request or other reasonable accommodation.",
  ],
];
const cards = [
  [
    "house",
    "Describe your home",
    "Enter the property address, move-in date and the features you need.",
  ],
  [
    "files",
    "Complete your application",
    "Share your rental history and income, then attach your ID and account statement.",
  ],
  [
    "list-checks",
    "Follow your progress",
    "Sign in for background check updates, charges and payment details.",
  ],
];
const benefits = [
  [
    "settings-2",
    "Room for your preferences",
    "Tell us about pets, parking, furnishings and lease length before you apply.",
  ],
  [
    "users",
    "A personal review",
    "Our leasing team reviews your documents and can discuss your circumstances.",
  ],
  [
    "bell",
    "Updates in one place",
    "Check your dashboard or get an email when your background check status changes.",
  ],
];
let settings = {
  addresses: "",
  fields: [],
  organization: "Property Spot",
  logo: "",
  contact: "",
  open: false,
  content: {
    "Home link": "Home",
    "Process link": "How it works",
    "Benefits link": "Why rent with us",
    "FAQ link": "FAQs",
    "Hero label": "Rental application",
    "Process label": "The process",
    "FAQ label": "FAQs",
    "Property types":
      "Apartment, House, Condo, Townhouse, Duplex, Student housing",
    "Bedroom options": "Any, Studio, 1, 2, 3, 4, 5+",
    "Bathroom options": "Any, 1, 1.5, 2, 2.5, 3, 4+",
    "Pet options": "No pets, Cat, Dog, Multiple, Other",
    "Parking options": "None, 1 space, 2 spaces, 3+ spaces, Garage",
    "Main headline": "A place to begin.",
    "Second line": "A place to belong.",
    Introduction:
      "Enter the property address and your preferences to start your rental application.",
    "Application button": "Begin Application",
    "Process title": "How it works",
    "Benefits title": "Why rent with us?",
    "FAQ title": "Frequently asked questions",
    "Hero photo 1": "",
    "Hero photo 2": "",
    "Hero photo 3": "",
    "Benefits photo": "",
    "Qualification notice":
      "Each adult must apply separately. We verify identity, income and rental history. Screening requirements vary by property and local law. Submitting an application does not reserve a home or create a lease.",
    Consent:
      "I have read the qualification criteria. I certify that my answers are accurate and authorize verification of my identity, income and rental references. Separate screening disclosures and authorizations may be required.",
    ...Object.fromEntries(
      [...cards, ...benefits].flatMap((c, i) => [
        ["Card " + (i + 1) + " heading", c[1]],
        ["Card " + (i + 1) + " text", c[2]],
      ]),
    ),
  },

  season: "Default",
  snow: false,
  policies,
  faq,
  welcome:
    "Welcome to {organization}. Your account is ready. Sign in at {url}.",
  update:
    "Your background check is now {status}. Sign in at {url} for details.",
  methods: {},
};
const adminRoute = /^\/admin\/?$/.test(location.pathname);
if (adminRoute) {
  const launch = document.createElement("section");
  launch.id = "staff-entry";
  launch.innerHTML =
    '<img width="54" src="/spot.svg" alt=""><h1>Staff portal</h1><p>Sign in with your work email and authenticator.</p><button id="staff-start" class="primary" disabled>Connecting…</button><a href="/">Return to Property Spot</a>';
  document.body.insertBefore(launch, modal);
}
function launchStaff() {
  if (!adminRoute) return;
  document.title = "Property Spot · Staff portal";
  const button = $("#staff-start");
  button.disabled = false;
  button.textContent = ready ? "Staff sign in" : "Retry connection";
  button.onclick = () => (ready ? account(true) : location.reload());
}
const originalLogo = $(".logo").innerHTML;
const imageUrl = (u) => (/^https:\/\/[^"<>\s()]+$/.test(u) ? u : "");
const photo = (i) =>
  imageUrl(settings.content["Hero photo " + (i + 1)]) ||
  ["hero.webp", "interior.jpg", "living.jpg"][i];
function brand() {
  const { organization, logo, contact, content: c } = settings;
  ["Home link", "Process link", "Benefits link", "FAQ link"].forEach(
    (k, i) => (document.querySelectorAll("nav a")[i].textContent = c[k]),
  );
  $(".lead .over").textContent = c["Hero label"];
  $("#how .over").textContent = c["Process label"];
  $("#faq .over").textContent = c["FAQ label"];
  [
    "Property types",
    "Bedroom options",
    "Bathroom options",
    "Pet options",
    "Parking options",
  ].forEach((k, i) => {
    const select = pref.querySelectorAll("select")[i],
      old = select.value,
      options = c[k]
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
    select.replaceChildren(
      ...options.map((x) => new Option(x, x, false, x === old)),
    );
  });
  document.title = organization + " — Rental application";
  $(".logo").innerHTML =
    organization === "Property Spot" && !logo
      ? originalLogo
      : (imageUrl(logo) ? '<img alt="" src="' + esc(logo) + '">' : "") +
        esc(organization);
  $("footer b").textContent = $("#why .over").textContent = organization;
  $("footer a").textContent = contact;
  $("footer a").href = "mailto:" + contact;
  $(".lead h1").innerHTML =
    esc(c["Main headline"]) + "<br><em>" + esc(c["Second line"]) + "</em>";
  $(".lead p").textContent = c.Introduction;
  $("#how h2").textContent = c["Process title"];
  $("#why h2").textContent = c["Benefits title"];
  $("#faq h2").textContent = c["FAQ title"];
  $("#preferences .primary").textContent = c["Application button"];
  $("#why img").src = imageUrl(c["Benefits photo"]) || "interior.jpg";
  $("#scene").style.backgroundImage =
    'url("' +
    photo(
      [...document.querySelectorAll("#slides button")].findIndex((b) =>
        b.classList.contains("on"),
      ),
    ) +
    '")';
  [...cards, ...benefits].forEach((row, i) => {
    row[1] = esc(c["Card " + (i + 1) + " heading"]);
    row[2] = esc(c["Card " + (i + 1) + " text"]);
  });
  $("#process").innerHTML = cards
    .map(
      ([i, t, p]) =>
        "<article>" + icon(i) + "<h3>" + t + "</h3><p>" + p + "</p></article>",
    )
    .join("");
  $("#benefits").innerHTML = benefits
    .map(
      ([i, t, p]) =>
        '<div class="benefit">' +
        icon(i) +
        "<div><b>" +
        t +
        "</b><p>" +
        p +
        "</p></div></div>",
    )
    .join("");
  icons();
}
function render() {
  brand();
  $("#intake").hidden = !!settings.open;
  document.body.className = settings.season.toLowerCase();
  $("#snow").innerHTML = settings.snow
    ? Array.from(
        { length: 70 },
        () =>
          '<i style="left:' +
          Math.random() * 100 +
          "%;animation-delay:-" +
          Math.random() * 10 +
          's"></i>',
      ).join("")
    : "";
  $("#questions").innerHTML = settings.faq
    .map(
      ([q, a]) =>
        "<details><summary>" +
        esc(q) +
        "</summary><p>" +
        esc(
          a.replace(
            "Use PDF, JPEG or PNG files up to 8 MB each.",
            "Use PDF, JPEG, PNG, HEIC, HEIF, WebP, GIF, TIFF, BMP, AVIF, JPEG XL or JPEG 2000. Maximum 20 MB per file.",
          ),
        ) +
        "</p></details>",
    )
    .join("");
  $("#policies").innerHTML = Object.keys(policies)
    .map(
      (p, i) => '<button onclick="policy(' + i + ')">' + p + " Policy</button>",
    )
    .join("");
}
function policy(i) {
  let p = Object.keys(policies)[i];
  show(
    p + " Policy",
    "<p>" +
      esc(settings.policies[p]) +
      (p === "Privacy"
        ? "</p><p><strong>Camera check</strong></p><p>With your permission, your device analyzes facial movement during the final step. We do not receive or keep camera images, recordings or facial measurements. We record only whether your device reported completion or you requested a staff check. You can choose staff review without using your camera."
        : "") +
      "</p><p>Property terms and applicable state and local law govern. " +
      (settings.contact
        ? "Contact " + esc(settings.contact) + " for help."
        : "") +
      "</p>",
  );
}
document.querySelectorAll("#slides button").forEach(
  (b, i) =>
    (b.onclick = () => {
      $("#slides .on").className = "";
      b.className = "on";
      $("#scene").style.backgroundImage = "url(" + photo(i) + ")";
      if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
        $("#scene").animate([{ opacity: 0.55 }, { opacity: 1 }], 500);
    }),
);
$("nav").onclick = () => $("nav").classList.remove("open");
const observer = new IntersectionObserver((entries) =>
  entries.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add("seen");
  }),
);
document.querySelectorAll(".block").forEach((e) => {
  e.classList.add("reveal");
  observer.observe(e);
});
addEventListener(
  "scroll",
  () => {
    let active = "#home";
    document.querySelectorAll(".block").forEach((el) => {
      if (el.getBoundingClientRect().top < 225) active = "#" + el.id;
    });
    document
      .querySelectorAll("nav a")
      .forEach((a) => a.classList.toggle("active", a.hash === active));
  },
  { passive: true },
);
function field(n, t = "text", v = "", ic = "", extra = "") {
  let name = n.replace(/\?$/, ""),
    attr =
      ' name="' +
      esc(name) +
      '" ' +
      (n.endsWith("?") ? "" : "required") +
      " " +
      extra;
  let control = Array.isArray(t)
    ? "<select" +
      attr +
      ">" +
      t
        .map(
          (o) =>
            "<option " +
            (v === o ? "selected" : "") +
            ">" +
            esc(o) +
            "</option>",
        )
        .join("") +
      "</select>"
    : '<input type="' + t + '" value="' + esc(v) + '"' + attr + ">";
  return (
    "<label>" +
    esc(name) +
    (n.endsWith("?") ? " (optional)" : "") +
    '<span class="field">' +
    (ic ? icon(ic) : "") +
    control +
    "</span>" +
    (n === "Property address" ? '<div id="suggest"></div>' : "") +
    "</label>"
  );
}
const pref = $("#prefs");
$("#preferences").innerHTML =
  field(
    "Property address",
    "text",
    "",
    "map-pin",
    'placeholder="Enter street address, city or ZIP code" autocomplete="off" minlength="5"',
  ) +
  field(
    "Property type",
    ["Apartment", "House", "Condo", "Townhouse", "Duplex", "Student housing"],
    "",
    "building-2",
  ) +
  field(
    "Move-in date",
    "date",
    "",
    "calendar-days",
    'min="' + new Date().toISOString().slice(0, 10) + '"',
  ) +
  field(
    "Bedrooms",
    ["Any", "Studio", "1", "2", "3", "4", "5+"],
    "",
    "bed-double",
  ) +
  field("Bathrooms", ["Any", "1", "1.5", "2", "2.5", "3", "4+"], "", "bath") +
  field(
    "Pets",
    ["No pets", "Cat", "Dog", "Multiple", "Other"],
    "",
    "paw-print",
  ) +
  field(
    "Parking",
    ["None", "1 space", "2 spaces", "3+ spaces", "Garage"],
    "",
    "car-front",
  ) +
  '<button class="primary">Begin Application</button>';
const addr = pref.elements[0];
addr.onfocus = addr.oninput = () => {
  let q = addr.value.toLowerCase().trim();
  $("#suggest").replaceChildren();
  settings.addresses
    .split("\n")
    .filter((a) => a && a.toLowerCase().includes(q))
    .slice(0, 5)
    .forEach((a) => {
      let b = document.createElement("button");
      b.type = "button";
      b.textContent = a;
      b.onclick = (e) => {
        e.preventDefault();
        addr.value = a;
        $("#suggest").replaceChildren();
      };
      $("#suggest").append(b);
    });
};
addr.onkeydown = (e) => {
  if (e.key === "Escape") $("#suggest").replaceChildren();
  if (e.key === "ArrowDown") {
    e.preventDefault();
    $("#suggest button")?.focus();
  }
};
document.addEventListener("focusin", (e) => {
  if (!addr.closest("label").contains(e.target))
    $("#suggest").replaceChildren();
});
document.addEventListener("click", (e) => {
  if (!addr.closest("label").contains(e.target))
    $("#suggest").replaceChildren();
});
function show(title, html, over = settings.organization) {
  spotCamera.stop();
  $("#error").textContent = "";
  $("#content").innerHTML =
    '<div class="over">' +
    esc(over) +
    "</div><h2>" +
    esc(title) +
    "</h2>" +
    html;
  modal.classList.toggle("applying", over.startsWith("Step "));
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  icons();
  $("#content")
    .getAnimations()
    .forEach((a) => {
      a.currentTime = 0;
    });
}
const values = (f) => Object.fromEntries(new FormData(f)),
  cta = (s) => '<button class="primary">' + s + "</button>",
  note = (s) => '<div class="notice">' + esc(s) + "</div>",
  form = (html, submit) =>
    '<form method="post" class="flow" autocomplete="off">' +
    html +
    '<div class="actions">' +
    submit +
    "</div></form>";
function bind(fn) {
  $(".flow").onsubmit = async (e) => {
    e.preventDefault();
    let f = e.target;
    $("#error").textContent = "";
    const submit = e.submitter || f.querySelector(".primary");
    if (submit.disabled) return;
    submit.disabled = true;
    try {
      await fn(values(f), f);
    } catch (err) {
      fail(err);
    } finally {
      submit.disabled = false;
    }
  };
}
function fail(e) {
  $("#error").textContent =
    e.message || "Could not complete this step. Please retry.";
  $("#error").scrollIntoView({ block: "nearest" });
}
const sections = [
  "Personal information",
  "Household & lease",
  "Rental history",
  "Income & employment",
  "Background",
  "Verification documents",
  "Review & sign",
];
let data = {},
  files = {},
  session,
  records = [],
  draftId;
const docNames = ["Government-issued photo ID", "Recent account statement"];
const summary = (d) =>
  Object.entries(d)
    .filter(([k, v]) => v)
    .map(([k, v]) => "<p><b>" + esc(k) + "</b> · " + esc(v) + "</p>")
    .join("");
let ready = false,
  uploading = 0;
function unavailable(admin = false) {
  show(
    admin ? "Staff sign-in" : "Rental applications",
    note(
      admin
        ? "Staff sign-in is temporarily unavailable."
        : "We’re not accepting applications right now. Please check back later.",
    ) +
      (settings.contact
        ? "<p>For help, contact " + esc(settings.contact) + ".</p>"
        : ""),
  );
}
pref.onsubmit = (e) => {
  e.preventDefault();
  $("#suggest").replaceChildren();
  if (!ready || !settings.open) {
    unavailable();
    modal.classList.add("applying");
    return;
  }
  Object.assign(data, values(pref));
  const start = () => {
    draftId ??= crypto.randomUUID();
    step(0);
  };
  if (!session) auth(start);
  else start();
};
function uploaded() {
  return (
    '<span class="Cleared uploaded">' +
    icon("circle-check") +
    " Uploaded</span>"
  );
}
const fieldLabel = (f) => f.label.replace(/\?$/, "") + (f.required ? "" : "?");
function question(f) {
  const type = f.type === "select" ? ["", ...f.options] : f.type;
  return field(
    fieldLabel(f),
    type,
    data[f.id],
    "",
    f.type === "number"
      ? 'min="0" step="0.01"'
      : f.type === "date"
        ? 'max="' + new Date().toISOString().slice(0, 10) + '"'
        : 'maxlength="300"',
  ).replace(
    'name="' + esc(f.label.replace(/\?$/, "")) + '"',
    'name="' + f.id + '"',
  );
}
function step(i) {
  const fields = settings.fields.filter((f) => f.section === i),
    ssn = settings.fields.find((f) => f.id === "ssn");
  let html =
    '<progress aria-label="Application progress" value="' +
    (i + 1) +
    '" max="7"></progress>';
  if (i === 0)
    html += note(
      "Signed in as " +
        session.user.email +
        ". Enter your name exactly as it appears on your photo ID.",
    );
  if (i === 1)
    html += note(
      "Each adult must apply separately. Include yourself when counting residents.",
    );
  if (i === 4)
    html += note(
      "Do not include sealed or expunged records. Contact us if a question does not apply where you live.",
    );
  if (i < 5)
    html += '<div class="fields">' + fields.map(question).join("") + "</div>";
  if (i === 5)
    html +=
      "<p>Upload your ID and a recent account statement for review. Hide full account numbers and unrelated transactions. Use PDF, JPEG, PNG, HEIC, HEIF, WebP, GIF, TIFF, BMP, AVIF, JPEG XL or JPEG 2000. Maximum 20 MB per file. You won’t be able to reopen the files here.</p>" +
      docNames
        .map(
          (n, j) =>
            '<div class="notice"><b>' +
            n +
            '</b><div id="doc' +
            j +
            '">' +
            (files[j]
              ? uploaded()
              : '<input type="file" required aria-label="' +
                n +
                '" accept="application/pdf,.pdf,image/*,.heic,.heif,.avif,.jxl,.jp2,.tif,.tiff" onchange="upload(this,' +
                j +
                ')">') +
            "</div></div>",
        )
        .join("");
  if (i === 6)
    html +=
      '<section id="face-check" class="notice"></section>' +
      "<details><summary>Check your answers</summary>" +
      summary(values(pref)) +
      summary(
        Object.fromEntries(
          settings.fields
            .filter((f) => f.id !== "ssn")
            .map((f) => [f.label, data[f.id]]),
        ),
      ) +
      "</details>" +
      note(settings.content["Qualification notice"]) +
      (ssn
        ? field(
            fieldLabel(ssn),
            "password",
            "",
            "lock-keyhole",
            'autocomplete="off" inputmode="numeric" maxlength="11" pattern="[0-9]{3}-?[0-9]{2}-?[0-9]{4}" aria-describedby="purpose"',
          ).replace(
            'name="' + esc(ssn.label.replace(/\?$/, "")) + '"',
            'name="ssn"',
          ) +
          '<p id="purpose">Enter nine digits for identity verification and authorized screening. Your SSN will be encrypted and hidden from your dashboard.</p>'
        : "") +
      '<label><input type="checkbox" name="ack" required> ' +
      esc(settings.content.Consent) +
      "</label><br>" +
      field(
        "Electronic signature",
        "text",
        "",
        "",
        'placeholder="Enter your full legal name"',
      );
  show(
    sections[i],
    form(
      html,
      '<button type="button" id="back">' +
        (i ? "Back" : "Edit preferences") +
        "</button>" +
        cta(i === 6 ? "Submit application" : "Continue"),
    ),
    "Step " + (i + 1) + " of 7",
  );
  if (i === 6) spotCamera.mount();
  const remember = (v) => {
    if (i < 5)
      for (const f of fields) data[f.id] = String(v[f.id] || "").trim();
  };
  $("#back").onclick = () => {
    if (uploading) return;
    remember(values($(".flow")));
    i ? step(i - 1) : modal.close();
  };
  bind(async (v) => {
    if (i === 5 && (!files[0] || !files[1] || uploading))
      throw Error("Please wait for both uploads to finish.");
    remember(v);
    if (i < 6) return step(i + 1);
    if (
      v["Electronic signature"].trim().toLowerCase() !==
      data.name.trim().toLowerCase()
    )
      throw Error("Your signature must match your full legal name.");
    if (!spotCamera.choice())
      throw Error("Complete the camera check or request staff assistance.");
    const receipt = await api("submit", {
      faceCheck: spotCamera.choice(),
      id: draftId,
      answers: Object.fromEntries(
        settings.fields
          .filter((f) => f.id !== "ssn")
          .map((f) => [f.id, data[f.id]]),
      ),
      prefs: values(pref),
      ssn: v.ssn || "",
      signature: v["Electronic signature"],
      ack: v.ack === "on",
      version: settings.version,
    });
    data = {};
    files = {};
    draftId = null;
    spotCamera.reset();
    pref.reset();
    show(
      "Application received",
      "<p>We received your application. If you pass both the background check and the financial check, an agent will contact you about the next steps.</p>" +
        (receipt.emailQueued
          ? note(
              "Your confirmation email is pending. You do not need to apply again.",
            )
          : "") +
        "<button onclick='account()'>View my applications</button>",
    );
  });
}
async function upload(input, j) {
  const file = input.files[0];
  if (!file) return;
  const target = input.parentNode;
  uploading++;
  input.disabled = true;
  $("#error").textContent = "";
  let busy = document.createElement("p");
  busy.textContent = "Uploading…";
  target.append(busy);
  try {
    if (!file.size)
      throw Error(
        "The selected file is empty. Save it to your device and select it again.",
      );
    if (file.size > maxDocumentSize)
      throw Error("This file exceeds 20 MB. Choose a smaller file.");
    const head = file.slice(0, 1024);
    const buffer = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reader.onabort = () =>
        reject(
          Error(
            "Unable to read this file. Download it to your device and try again.",
          ),
        );
      reader.readAsArrayBuffer(head);
    });
    const type = documentType(new Uint8Array(buffer));
    if (!type)
      throw Error(
        "Unsupported file. Save the document as PDF, JPEG or PNG and try again.",
      );
    const normalized = file.slice(0, file.size, type);
    const { token, path } = await api("upload", {
      id: draftId,
      index: j,
      version: settings.version,
    });
    const { error } = await db.storage
      .from("evidence")
      .uploadToSignedUrl(path, token, normalized, {
        upsert: false,
        cacheControl: "0",
      });
    if (error) {
      const status = Number(error.statusCode || error.status);
      if (
        status === 413 ||
        status === 415 ||
        /mime|maximum allowed size/i.test(error.message)
      )
        throw Error(
          "Storage rejected the size or format. Ask the leasing team to check the evidence bucket limits.",
        );
      if (status === 401 || status === 403)
        throw Error(
          "Storage permission expired. Select the file again for a new upload link.",
        );
      throw Error("Upload failed. Check your connection and try again.");
    }
    files[j] = true;
    target.innerHTML = uploaded();
    icons();
  } catch (e) {
    input.disabled = false;
    input.value = "";
    fail(e);
  } finally {
    busy.remove();
    uploading--;
  }
}
modal.addEventListener("close", () => {
  spotCamera.stop();
  $("#content").replaceChildren();
  $("#error").textContent = "";
});
const methods = ["Stripe", "Cash App", "Bank transfer", "Crypto"],
  statuses = ["In review", "Processing", "Cleared", "Declined"],
  kinds = ["Application fee", "Rent", "Deposit"];
async function api(action, payload = {}, retry = true) {
  let { data: r, error } = await db.functions.invoke("rentals", {
    body: { action, ...payload },
  });
  if (error || !r)
    throw Error(
      "Request failed. Check your connection, session and account permissions.",
    );
  if (r.error && retry && ["upload", "submit"].includes(action)) {
    if (r.code === "session") {
      const refreshed = await db.auth.refreshSession();
      if (
        !refreshed.error &&
        refreshed.data.session?.user.id === session?.user.id
      ) {
        session = refreshed.data.session;
        return api(action, payload, false);
      }
    }
    if (r.code === "changed") {
      const { settings: latest } = await api("public");
      if (!latest.open)
        throw Error(
          "Applications have closed. Please contact the leasing team.",
        );
      const requirements = (s) =>
        JSON.stringify([
          s.fields,
          s.content?.Consent,
          s.content?.["Qualification notice"],
        ]);
      const same =
        requirements(settings) === requirements({ ...settings, ...latest });
      settings = { ...settings, ...latest };
      if (same)
        return api(action, { ...payload, version: latest.version }, false);
      step(0);
      throw Error(
        "The application requirements changed. Review your saved answers and confirm the updated terms.",
      );
    }
  }
  if (r.error) throw Error(r.error);
  return r;
}
render();
icons();
if (live)
  api("public")
    .then((r) => {
      settings = { ...settings, ...r.settings };
      ready = true;
      render();
      if (!adminRoute && new URLSearchParams(location.search).has("payment"))
        account();
    })
    .catch(() => {
      ready = false;
    })
    .finally(launchStaff);
else launchStaff();
async function staff() {
  const r = await api("staff");
  if (!r.authorized) throw Error("This account does not have staff access.");
  const { data: levels, error } =
    await db.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) throw Error("Please sign in again.");
  if (levels.currentLevel === "aal2") return manage();
  let factor = session.user.factors?.find(
      (x) => x.status === "verified" && x.factor_type === "totp",
    ),
    help = "";
  if (!factor) {
    const result = await db.auth.mfa.enroll({
      factorType: "totp",
      issuer: settings.organization,
    });
    if (result.error)
      throw Error(
        "Unable to set up your authenticator. Please contact the account administrator.",
      );
    factor = result.data;
    help =
      "<p>Enter this setup key in your authenticator app. Keep it private.</p>" +
      note(factor.totp.secret);
  }
  show(
    "Staff verification",
    form(
      help +
        field(
          "Authenticator code",
          "text",
          "",
          "",
          'autocomplete="one-time-code" inputmode="numeric"',
        ),
      cta("Verify and sign in"),
    ),
  );
  bind(async (v) => {
    const { error } = await db.auth.mfa.challengeAndVerify({
      factorId: factor.id,
      code: v["Authenticator code"].trim(),
    });
    if (error) throw Error("Check your authenticator code and try again.");
    await manage();
  });
}
function auth(next, admin = false) {
  show(
    admin ? "Staff sign in" : "Applicant sign in",
    form(
      field("Email", "email") +
        note("We’ll email you a one-time sign-in code."),
      cta("Send code"),
    ),
  );
  if (!admin) modal.classList.add("applying");
  bind(async (v) => {
    let email = v.Email;
    let { error } = await db.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: !admin },
    });
    if (error)
      throw Error(
        "Unable to send a code. Check the address and try again later.",
      );
    show(
      "Check your email",
      form(
        field(
          "Email code",
          "text",
          "",
          "",
          'autocomplete="one-time-code" inputmode="numeric"',
        ),
        cta("Verify"),
      ),
    );
    if (!admin) modal.classList.add("applying");
    bind(async (w) => {
      let { data: r, error } = await db.auth.verifyOtp({
        email,
        token: w["Email code"].trim(),
        type: "email",
      });
      if (error) throw Error("Invalid or expired code.");
      session = r.session;
      if (!admin) api("notifications").catch(() => {});
      resetIdle();
      $("#login").innerHTML = icon("user-round") + "Account";
      await next();
    });
  });
}
function account(admin = false) {
  if (admin && !adminRoute) return;
  if (!ready) return unavailable(admin);
  let next = () => (admin ? staff() : dashboard());
  if (live && !session) return auth(next, admin);
  if (live) show("Loading account", "Please wait…");
  next().catch(fail);
}
async function logout() {
  if (live)
    try {
      await db.auth.signOut({ scope: "local" });
    } catch {}
  location.reload();
}
const badge = (r) =>
  '<p>Background check · <b class="' +
  esc(r.status) +
  '">● ' +
  esc(r.status) +
  "</b></p>";
async function dashboard() {
  if (live) {
    let r = await api("mine");
    records = r.records;
    settings.methods = r.methods || {};
  }
  show(
    "My applications",

    (records.length
      ? records
          .map(
            (r, i) =>
              '<div class="notice"><h3>' +
              esc(r.data["Property address"]) +
              "</h3>" +
              badge(r) +
              docNames
                .map((n) => '<div class="row">' + n + uploaded() + "</div>")
                .join("") +
              kinds
                .map((k, j) => {
                  let c = r.charges.find((x) => x.kind === k);
                  return (
                    '<div class="row"><p>' +
                    k +
                    " · " +
                    (c
                      ? "$" + Number(c.amount).toFixed(2)
                      : "No charge requested") +
                    "</p>" +
                    (c
                      ? c.paid
                        ? '<b class="Cleared">Paid</b>'
                        : '<button onclick="pay(' +
                          i +
                          "," +
                          j +
                          ')">View payment</button>'
                      : "") +
                    "</div>"
                  );
                })
                .join("") +
              "</div>",
          )
          .join("")
      : "<p>No applications yet.</p>") +
      '<div class="actions"><button onclick="modal.close();pref.scrollIntoView()">New application</button><button onclick="account()">Refresh</button>' +
      (live ? '<button onclick="logout()">Sign out</button>' : "") +
      "</div>",
  );
}
function pay(i, j) {
  let c = records[i].charges.find((x) => x.kind === kinds[j]);
  show(
    kinds[j],

    "<h3>$" +
      Number(c.amount).toFixed(2) +
      "</h3><p>Confirm your written terms and payment recipient before paying. External transfers may be irreversible. Manual payments show as paid after management verifies receipt.</p>" +
      (methods
        .map((m) =>
          settings.methods[m]
            ? "<details><summary>" +
              m +
              "</summary>" +
              (m === "Stripe"
                ? '<button class="primary" onclick="checkout(' +
                  i +
                  "," +
                  j +
                  ')">Stripe Checkout</button>'
                : "<p>" + esc(settings.methods[m]) + "</p>") +
              "</details>"
            : "",
        )
        .join("") ||
        note(
          "No payment methods are enabled. Contact management before paying.",
        )) +
      '<button onclick="account()">Back to dashboard</button>',
  );
}
async function checkout(i, j) {
  try {
    let r = await api("checkout", { id: records[i].id, kind: kinds[j] });
    if (!r.url.startsWith("https://checkout.stripe.com/"))
      throw Error("Invalid checkout");
    location.assign(r.url);
  } catch (e) {
    fail(e);
  }
}
function area(n, v, required = true) {
  return (
    "<label>" +
    esc(n) +
    '<textarea name="' +
    esc(n) +
    '" ' +
    (required ? "required" : "") +
    ">" +
    esc(v) +
    "</textarea></label>"
  );
}
const check = (n, c) =>
  '<p><label><input type="checkbox" name="' +
  esc(n) +
  '" ' +
  (c ? "checked" : "") +
  "> " +
  esc(n) +
  "</label></p>";
async function manage(msg = "") {
  if (live) {
    let r = await api("admin", { page: adminPage });
    total = r.total;
    records = r.records;
    settings = { ...settings, ...r.settings };
  }
  show(
    "Staff dashboard",

    (msg ? note(msg) : "") +
      '<div class="actions"><button onclick="invite()">Create account</button><button onclick="invite(true)">Resend welcome email</button><button onclick="configure()">Site settings</button><button onclick="editFields()">Application fields</button><button onclick="editContent()">Brand & content</button>' +
      (live ? '<button onclick="logout()">Sign out</button>' : "") +
      "</div><h3>Application pipeline</h3>" +
      field("Filter", ["All", ...statuses]) +
      '<div id="pipeline"></div><div class="actions">' +
      (adminPage
        ? '<button onclick="changePage(-1)">Previous page</button>'
        : "") +
      ((adminPage + 1) * 50 < total
        ? '<button onclick="changePage(1)">Next page</button>'
        : "") +
      "</div>",
    settings.organization + " staff",
  );
  let list = () => {
    $("#pipeline").innerHTML =
      records
        .map((r, i) =>
          $("[name=Filter]").value === "All" ||
          r.status === $("[name=Filter]").value
            ? '<div class="notice"><b>' +
              esc(r.data["Full legal name"]) +
              "</b><p>" +
              esc(r.data["Property address"]) +
              "</p>" +
              badge(r) +
              '<button onclick="review(' +
              i +
              ')">Review application</button></div>'
            : "",
        )
        .join("") || "<p>No matching applications.</p>";
  };
  $("[name=Filter]").onchange = list;
  list();
}
const cancel =
  '<button type="button" onclick="account(true)">Back to admin</button>';
function invite(retry = false) {
  show(
    retry ? "Resend welcome email" : "Create tenant account",
    form(
      (retry
        ? note(
            "Copy the user ID from Supabase Authentication → Users. The message will go to that account’s email address.",
          ) + field("User UUID")
        : field("Email", "email")) + area("Welcome email", settings.welcome),
      cancel + cta(retry ? "Send welcome email" : "Create account and email"),
    ),
  );
  bind(async (v) => {
    await api(retry ? "resendWelcome" : "invite", {
      email: v.Email,
      userId: v["User UUID"]?.trim(),
      template: v["Welcome email"],
    });
    await manage(
      retry
        ? "The mail server accepted the welcome email."
        : "Account created. The mail server accepted the welcome email.",
    );
  });
}
function configure() {
  show(
    "Site settings",

    form(
      field(
        "Season",
        ["Default", "Winter", "Autumn", "Spring"],
        settings.season,
      ) +
        check("Snow", settings.snow) +
        check("Accept applications", settings.open) +
        "<details><summary>Property addresses</summary>" +
        area("One address per line", settings.addresses, false) +
        "</details><details><summary>Payment methods</summary>" +
        methods
          .map(
            (m) =>
              check(m, settings.methods[m]) +
              (m === "Stripe"
                ? "<p>Requires a Stripe secret in Supabase.</p>"
                : area(m + " instructions", settings.methods[m] || "", false)),
          )
          .join("") +
        "</details><details><summary>Notification templates</summary>" +
        area("Account creation", settings.welcome) +
        area("Background update", settings.update) +
        "<p>Use plain text or HTML. Supported tags include {{ .Email }}, {{ .SiteURL }}, {organization}, {url} and {status} for review updates.</p></details><details><summary>Policies</summary>" +
        Object.keys(policies)
          .map((k) => area(k, settings.policies[k]))
          .join("") +
        "</details><details><summary>Frequently asked questions</summary>" +
        area(
          "One question | answer per line",
          settings.faq.map((x) => x.join(" | ")).join("\n"),
        ) +
        "</details>",
      cancel + cta("Save settings"),
    ),
  );
  bind(async (v) => {
    let next = {
      ...settings,
      open: !!v["Accept applications"],
      addresses: v["One address per line"],
      season: v.Season,
      snow: !!v.Snow,
      welcome: v["Account creation"],
      update: v["Background update"],
      policies: {},
      methods: {},
      faq: v["One question | answer per line"]
        .trim()
        .split("\n")
        .map((x) => x.split("|").map((y) => y.trim())),
    };
    if (next.faq.some((x) => x.length !== 2 || !x[0] || !x[1]))
      throw Error("Use one question | answer per line.");
    for (let k in policies) next.policies[k] = v[k];
    for (let m of methods)
      if (v[m]) {
        next.methods[m] = m === "Stripe" ? true : v[m + " instructions"].trim();
        if (!next.methods[m]) throw Error("Provide instructions for " + m);
      }
    return saveSettings(next);
  });
}
async function review(i) {
  try {
    records[i] = (await api("detail", { id: records[i].id })).record;
  } catch (e) {
    return fail(e);
  }
  let r = records[i];
  show(
    r.data["Full legal name"],

    note(
      r.data["Camera check"] ||
        "Submitted before camera checks were introduced.",
    ) +
      "<details><summary>Application details</summary>" +
      summary(r.data) +
      (r.hasSsn
        ? '<button onclick="revealSSN(' +
          i +
          ',this)">Show SSN for 15 seconds</button>'
        : "") +
      '</details><div class="actions">' +
      docNames
        .map(
          (n, j) =>
            '<button onclick="downloadDoc(' +
            i +
            "," +
            j +
            ')">' +
            n +
            "</button>",
        )
        .join("") +
      "</div><br>" +
      form(
        field("Background check", statuses, r.status) +
          note(
            "Status changes send a notification. Handle legally required adverse action notices separately.",
          ) +
          "<h3>Charges in USD</h3><p>Leave blank for no charge. Mark paid only after verifying receipt.</p>" +
          kinds
            .map((k) => {
              let c = r.charges.find((x) => x.kind === k);
              return (
                field(
                  k + "?",
                  "number",
                  c?.amount,
                  "",
                  'min="0.01" step="0.01" max="100000" ' +
                    (c?.paid ? "readonly" : ""),
                ) + check(k + " paid", c?.paid)
              );
            })
            .join(""),
        cancel + cta("Save review"),
      ),
  );
  bind(async (v) => {
    let status = v["Background check"],
      charges = kinds
        .filter((k) => v[k])
        .map((k) => ({ kind: k, amount: +v[k], paid: !!v[k + " paid"] }));
    if (live)
      await api("review", { id: r.id, status, charges, revision: r.revision });

    await manage("Review updated.");
  });
}
async function downloadDoc(i, j) {
  try {
    let { url } = await api("download", { id: records[i].id, index: j });
    location.assign(url);
  } catch (e) {
    fail(e);
  }
}
let adminPage = 0,
  total = 0;
function changePage(n) {
  adminPage += n;
  manage().catch(fail);
}
async function revealSSN(i, btn) {
  try {
    const { ssn } = await api("ssn", { id: records[i].id });
    btn.textContent = ssn;
    btn.disabled = true;
    const hide = () => {
      btn.textContent = "Show SSN for 15 seconds";
      btn.disabled = false;
      document.removeEventListener("visibilitychange", hide);
    };
    setTimeout(hide, 15000);
    document.addEventListener("visibilitychange", hide);
  } catch (e) {
    fail(e);
  }
}
async function saveSettings(next) {
  const r = await api("settings", { settings: next });
  settings = { ...next, version: r.version };
  render();
  await manage("Changes saved.");
}
function editContent() {
  show(
    "Brand & content",
    form(
      field("Organization", "text", settings.organization) +
        field("Contact email", "email", settings.contact) +
        field("Logo URL?", "url", settings.logo) +
        note(
          "Use public HTTPS links for the logo and photos. Leave blank to use the original images.",
        ) +
        Object.entries(settings.content)
          .map(([k, v]) =>
            k.includes("photo") ? field(k + "?", "url", v) : area(k, v),
          )
          .join(""),
      cancel + cta("Save content"),
    ),
  );
  bind(async (v) => {
    const next = {
      ...settings,
      organization: v.Organization.trim(),
      contact: v["Contact email"],
      logo: v["Logo URL"],
      content: { ...settings.content },
    };
    for (const k in next.content) next.content[k] = v[k].trim();
    if (
      [
        next.logo,
        ...Object.keys(next.content)
          .filter((k) => k.includes("photo"))
          .map((k) => next.content[k]),
      ].some((u) => u && !imageUrl(u))
    )
      throw Error("Use HTTPS links for images.");
    await saveSettings(next);
  });
}
function editFields() {
  show(
    "Application fields",
    note(
      "Changes apply to new submissions. Verified email, legal name, identity and income documents, consent and signature are required for verification.",
    ) +
      sections
        .map((section, i) =>
          i === 5
            ? ""
            : "<details><summary>" +
              esc(section) +
              "</summary>" +
              settings.fields
                .map((f, j) =>
                  f.section === i
                    ? '<div class="row"><p>' +
                      esc(f.label) +
                      (f.required ? " · Required" : " · Optional") +
                      '</p><button onclick="changeField(' +
                      j +
                      ')">Edit</button></div>'
                    : "",
                )
                .join("") +
              "</details>",
        )
        .join("") +
      '<div class="actions">' +
      cancel +
      '<button class="primary" onclick="changeField(-1)">Add field</button>' +
      (!settings.fields.some((f) => f.id === "ssn")
        ? '<button onclick="changeField(-2)">Restore SSN</button>'
        : "") +
      "</div>",
  );
}
function changeField(j) {
  let f =
    settings.fields[j] ||
    (j === -2
      ? {
          id: "ssn",
          label: "Social Security number (SSN)",
          type: "password",
          options: [],
          section: 6,
          required: true,
        }
      : {
          id: "f" + crypto.randomUUID(),
          label: "",
          section: 0,
          type: "text",
          options: [],
          required: false,
        });
  const fixed = ["ssn", "name"].includes(f.id);
  show(
    j < 0 ? "Add field" : "Edit field",
    form(
      field("Field label", "text", f.label, "", 'maxlength="100"') +
        (fixed
          ? ""
          : field("Section", sections.slice(0, 5), sections[f.section]) +
            field(
              "Answer type",
              ["text", "number", "tel", "date", "email", "select"],
              f.type,
            ) +
            area(
              "Dropdown options, one per line",
              f.options.join("\n"),
              false,
            )) +
        (f.id === "name" ? "" : check("Required", f.required)),
      '<button type="button" onclick="editFields()">Cancel</button>' +
        (j >= 0 && f.id !== "name"
          ? '<button type="button" onclick="removeField(' +
            j +
            ')">Delete</button>'
          : "") +
        cta("Save field"),
    ),
  );
  bind(async (v) => {
    const fields = settings.fields.slice(),
      type = v["Answer type"] || f.type,
      label = v["Field label"].trim();
    if (
      !label ||
      fields.some(
        (x, i) => i !== j && x.label.toLowerCase() === label.toLowerCase(),
      )
    )
      throw Error("Enter a unique label.");
    const options =
      type === "select"
        ? v["Dropdown options, one per line"]
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
    if (type === "select" && options.length < 2)
      throw Error("Add at least two dropdown options.");
    fields[j < 0 ? fields.length : j] = {
      ...f,
      label,
      type,
      options,
      section: fixed ? f.section : sections.indexOf(v.Section),
      required: f.id === "name" || !!v.Required,
    };
    await saveSettings({ ...settings, fields });
  });
}
function removeField(j) {
  show(
    "Delete this field?",
    form(
      note(
        settings.fields[j].label +
          " will no longer appear on new applications. Existing records will stay intact.",
      ),
      '<button type="button" onclick="editFields()">Cancel</button>' +
        cta("Delete field"),
    ),
  );
  bind(() =>
    saveSettings({
      ...settings,
      fields: settings.fields.filter((_, i) => i !== j),
    }),
  );
}
let idle;
function resetIdle() {
  clearTimeout(idle);
  if (session) idle = setTimeout(() => logout(), 15 * 60 * 1000);
}
for (const event of ["pointerdown", "keydown", "input"])
  document.addEventListener(event, resetIdle);
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  setInterval(() => {
    if (
      !document.hidden &&
      !modal.open &&
      scrollY < 350 &&
      !$("#slides").matches(":focus-within")
    )
      ($("#slides .on").nextElementSibling || $("#slides button")).click();
  }, 8500);
}
