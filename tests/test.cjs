const { JSDOM } = require("jsdom"),
  fs = require("fs"),
  assert = require("assert");
const file = (x) => fs.readFileSync("../dist/" + x, "utf8");
const w = new JSDOM(file("index.html"), {
  runScripts: "dangerously",
  url: "https://example.org/admin",
}).window;
w.IntersectionObserver = class {
  observe() {}
};
w.Element.prototype.getAnimations = () => [];
w.Element.prototype.scrollIntoView = () => {};
w.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
w.HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
w.document.head.append(
  Object.assign(w.document.createElement("script"), {
    src: "https://example.org/supa.js",
  }),
);
w.fetch = fetch;
w.TextEncoder = TextEncoder;
w.TextDecoder = TextDecoder;
w.matchMedia = () => ({ matches: true });
w.Headers = Headers;
w.Response = Response;
w.Request = Request;
w.WebSocket = WebSocket;
for (const f of ["icons", "supa", "config"]) w.eval(file(f + ".js"));
const $ = (s) => w.document.querySelector(s),
  all = (s) => [...w.document.querySelectorAll(s)],
  tick = () => new Promise((r) => setTimeout(r, 25));
const settings = {
  open: true,
  version: "initial",
  addresses: "1240 Roswell Road, Marietta, GA",
  fields: JSON.parse(
    fs.readFileSync("../supabase/functions/rentals/fields.json"),
  ),
};
let submitted,
  uploaded = 0,
  tickets = 0,
  staff = false;
const db = {
  auth: {
    signInWithOtp: async () => ({}),
    verifyOtp: async () => ({
      data: {
        session: { user: { email: "tenant@example.com", id: "tenant" } },
      },
    }),
    mfa: {
      getAuthenticatorAssuranceLevel: async () => ({
        data: { currentLevel: "aal2" },
      }),
    },
  },
  storage: {
    from: () => ({
      uploadToSignedUrl: async (path, token, blob) => {
        assert.equal(
          blob.type,
          uploaded === 0 ? "image/heic" : "application/pdf",
        );
        if (uploaded === 1) assert.equal(blob.size, 20 * 1024 * 1024);
        uploaded++;
        return {};
      },
    }),
  },
  functions: {
    invoke: async (n, { body: b }) => {
      const record = {
        id: "rec",
        data: {
          "Property address": "Rental Drive",
          "Full legal name": "Test Person",
        },
        charges: [],
        status: "Processing",
      };
      switch (b.action) {
        case "notifications":
          return { data: { ok: true } };
        case "public":
          return { data: { settings } };
        case "upload":
          if (++tickets === 1) {
            settings.version = "updated";
            return { data: { code: "changed", error: "Changed" } };
          }
          assert.equal(b.version, "updated");
          return { data: { token: "scoped-token", path: "tenant/file" } };
        case "submit":
          submitted = b;
          return { data: { ok: true } };
        case "mine":
          return { data: { records: [record] } };
        case "staff":
          return { data: { authorized: staff } };
        case "admin":
          return { data: { records: [record], settings, total: 1 } };
        case "settings":
          Object.assign(settings, b.settings);
          return { data: { version: "initial" } };
        default:
          throw Error(b.action);
      }
    },
  },
};
function submit() {
  assert(
    $(".flow").checkValidity(),
    all(".flow :invalid")
      .map((e) => e.name)
      .join(","),
  );
  $(".flow .primary").click();
  return tick();
}
(async () => {
  if (process.argv.includes("--offline")) {
    w.backend = { url: "", key: "" };
    w.eval(file("camera.js") + "\n" + file("app.js"));
    w.account(true);
    assert(!$(".flow"));
    assert($("#content").textContent.includes("unavailable"));
    assert(!$("#content").textContent.includes("pipeline"));
    console.log("Disconnected site blocks login and applicant data");
    return;
  }
  w.backend = { url: "https://example.supabase.co", key: "public" };
  w.supabase = { createClient: () => db };
  w.eval(file("camera.js") + "\n" + file("app.js"));
  await tick();
  const a = $("#prefs input");
  a.value = "Ros";
  a.oninput();
  assert.equal(all("#suggest button").length, 1);
  $("#suggest button").click();
  $("#prefs input[type=date]").value = "2030-01-01";
  $("#prefs .primary").click();
  $(".flow input").value = "tenant@example.com";
  await submit();
  $(".flow input").value = "123456";
  await submit();
  for (let i = 0; i < 7; i++) {
    console.log($("#content h2").textContent);
    assert($("dialog").classList.contains("applying"));
    for (const e of all(".flow input,.flow select")) {
      if (e.type === "file") {
        Object.defineProperty(e, "files", {
          value: [
            uploaded === 0
              ? new w.File(["\x00\x00\x00\x18ftypheic0000"], "mobile.heic", {
                  type: "image/heic",
                })
              : new w.File(
                  ["%PDF-1.7", new Uint8Array(20 * 1024 * 1024 - 8)],
                  "statement.pdf",
                  { type: "application/octet-stream" },
                ),
          ],
        });
        e.dispatchEvent(new w.Event("change"));
        await tick();
      } else if (e.required)
        if (e.type === "checkbox") e.checked = true;
        else if (e.tagName === "SELECT") e.selectedIndex = 1;
        else
          e.value =
            {
              date: "1990-01-01",
              password: "123456789",
              email: "tenant@example.com",
              number: "5500",
              tel: "8001234567",
            }[e.type] || "Test Person";
    }
    if (i === 6) {
      assert($(".flow .primary").disabled);
      $(".manual").click();
      assert(!$(".flow .primary").disabled);
    }
    if (i === 5) assert.equal(all(".uploaded").length, 2);
    await submit();
    assert.equal($("#error").textContent, "");
  }
  assert.equal(submitted.faceCheck, "manual");
  assert.equal(uploaded, 2);
  assert.equal(submitted.ssn, "123456789");
  assert(!Object.values(submitted.answers).includes(submitted.ssn));
  await w.dashboard();
  assert.equal(all(".uploaded").length, 2);
  assert(!$("dialog a"));
  assert(!$("#content").textContent.includes(submitted.ssn));
  w.account(true);
  await tick();
  assert(!$("#pipeline"));
  staff = true;
  w.account(true);
  await tick();
  assert($("#pipeline"));
  const count = settings.fields.length;
  w.changeField(-1);
  $(".flow input").value = "Additional comments";
  await submit();
  assert.equal(settings.fields.length, count + 1);
  w.changeField(count);
  $(".flow input[type=checkbox]").checked = true;
  await submit();
  assert(settings.fields[count].required);
  w.removeField(count);
  await submit();
  assert.equal(settings.fields.length, count);
  w.editContent();
  $(".flow input").value = "Rental Group";
  $(".flow input[type=email]").value = "contact@example.org";
  await submit();
  assert.equal($("footer b").textContent, "Rental Group");
  w.configure();
  $(".flow input[name=Snow]").checked = true;
  await submit();
  assert($("#snow i"));
  console.log(
    "Applicant, uploads, role separation, settings and field editor passed",
  );
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => w.close());
