const businessDetails = {
  phone: "76129279462",
  email: "vinod.hangarge02@gmail.com",
  address: "Plot No. 42, Near Police Chowki, Bhujbal Vasti, Wakad, Pimpri-Chinchwad, Maharashtra 411057",
    googleSheetsWebAppUrl: "https://script.google.com/macros/s/AKfycbylaC47538rX2qernNLAmznlCwOw-KsMP2qc6xrl8m0VXY2XPTPsxw5An7GHyBA_rki/exec"
};

const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(businessDetails.address)}`;

document.querySelectorAll("[data-business='address']").forEach((element) => {
  element.textContent = businessDetails.address;
});

document.querySelectorAll("[data-contact='phone']").forEach((link) => {
  link.href = `tel:${businessDetails.phone.replace(/[^\d+]/g, "")}`;
});

document.querySelectorAll("[data-map-link]").forEach((link) => {
  link.href = mapUrl;
});

const mapFrame = document.getElementById("location-map");
mapFrame.src = `https://www.google.com/maps?q=${encodeURIComponent(businessDetails.address)}&output=embed`;

document.querySelectorAll("a[href^='mailto:']").forEach((link) => {
  link.href = `mailto:${businessDetails.email}`;
  if (link.textContent.includes("@")) link.textContent = businessDetails.email;
});

document.getElementById("current-year").textContent = new Date().getFullYear();

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open menu");
  primaryNav.classList.remove("is-open");
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open menu" : "Close menu");
  primaryNav.classList.toggle("is-open", !isExpanded);
});

primaryNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

if ("IntersectionObserver" in window) {
  document.body.classList.add("js-ready");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
}

const enquiryForm = document.getElementById("enquiry-form");
const enquiryStatus = document.getElementById("form-status");
const sheetFrame = document.getElementById("sheets-frame");
const submitButton = enquiryForm.querySelector("button[type='submit']");
let enquiryTimeout;

enquiryForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!businessDetails.googleSheetsWebAppUrl) {
    enquiryStatus.textContent = "Online enquiries are not connected to the response sheet yet. Please call or email Bhagwan Motors directly.";
    return;
  }

  enquiryForm.action = businessDetails.googleSheetsWebAppUrl;
  submitButton.disabled = true;
  enquiryStatus.textContent = "Sending your enquiry securely...";
  enquiryForm.submit();

  window.clearTimeout(enquiryTimeout);
  enquiryTimeout = window.setTimeout(() => {
    submitButton.disabled = false;
    enquiryStatus.textContent = "We couldn't confirm the submission. Please call Bhagwan Motors to follow up.";
  }, 15000);
});

window.addEventListener("message", (event) => {
  const isAppsScriptResponse = event.origin === "https://script.google.com" || event.origin.endsWith("-script.googleusercontent.com");
    if (!isAppsScriptResponse || event.data?.type !== "bhagwan-enquiry") return;

  window.clearTimeout(enquiryTimeout);
  submitButton.disabled = false;

  if (event.data.status === "success" || event.data.status === "duplicate") {
    enquiryForm.reset();
    enquiryStatus.textContent = event.data.status === "duplicate" ? "We recently received an enquiry with this phone number. Please call Bhagwan Motors if you need help." : "Thank you. Your enquiry has been sent to Bhagwan Motors.";
  } else {
    enquiryStatus.textContent = "Your enquiry could not be saved. Please call or email Bhagwan Motors.";
  }
});

const chatLauncher = document.getElementById("chat-launcher");
const chatPanel = document.getElementById("chat-panel");
const chatClose = document.querySelector(".chat-close");
const chatMessages = document.getElementById("chat-messages");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");

function toggleChat(open) {
  chatPanel.hidden = !open;
  chatLauncher.setAttribute("aria-expanded", String(open));
  chatLauncher.setAttribute("aria-label", open ? "Close Bhagwan Motors chat" : "Open Bhagwan Motors chat");
  if (open) chatInput.focus();
}

function addChatMessage(text, sender, link) {
  const message = document.createElement("div");
  message.className = `chat-message ${sender}-message`;
  message.textContent = text;
  if (link) {
    const anchor = document.createElement("a");
    anchor.href = link.href;
    anchor.textContent = link.label;
    if (/^https?:/.test(link.href)) {
      anchor.target = "_blank";
      anchor.rel = "noopener";
    }
    message.append(anchor);
  }
  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function answerChat(question) {
  const normalized = question.toLowerCase();
  if (/service|wash|clean|detail|polish|wax|repair|service|bike|car/.test(normalized)) {
    addChatMessage("We can help with car and bike washes, interior cleaning, polish and wax. Ask us about routine servicing or a vehicle check-up too; availability is confirmed by the garage.", "assistant");
  } else if (/where|address|direction|location|map|find/.test(normalized)) {
    addChatMessage(businessDetails.address, "assistant", { href: mapUrl, label: "Open directions ↗" });
  } else if (/hour|open|time|price|cost|rate|charge/.test(normalized)) {
    addChatMessage("Hours and prices depend on the service. Call us and the team will confirm today's availability and pricing.", "assistant");
  } else if (/call|phone|contact|number/.test(normalized)) {
    addChatMessage(`Call Bhagwan Motors on ${businessDetails.phone}.`, "assistant", { href: `tel:${businessDetails.phone}`, label: "Call now ↗" });
  } else if (/enquir|book|callback|appointment/.test(normalized)) {
    addChatMessage("Use the enquiry form and tell us what your vehicle needs. The team will follow up.", "assistant", { href: "#enquiry", label: "Go to enquiry form ↗" });
  } else {
    addChatMessage("I can help with services, directions, opening hours or enquiries. For anything else, call the garage and speak with the team.", "assistant", { href: `tel:${businessDetails.phone}`, label: "Call Bhagwan Motors ↗" });
  }
}

chatLauncher.addEventListener("click", () => toggleChat(chatPanel.hidden));
chatClose.addEventListener("click", () => toggleChat(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !chatPanel.hidden) toggleChat(false);
});

document.querySelectorAll("[data-chat-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    const prompt = button.dataset.chatPrompt;
    addChatMessage(button.textContent, "visitor");
    if (prompt === "services") answerChat("services");
    if (prompt === "location") answerChat("directions");
    if (prompt === "enquiry") {
      addChatMessage("Use the form to tell us what your vehicle needs. The garage will confirm availability.", "assistant", { href: "#enquiry", label: "Open enquiry form ↗" });
    }
  });
});

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const question = chatInput.value.trim();
  if (!question) return;
  addChatMessage(question, "visitor");
  chatInput.value = "";
  answerChat(question);
});

document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    const serviceSelect = enquiryForm.elements.service;
    const matchingOption = Array.from(serviceSelect.options).find((option) => option.text === link.dataset.service);
    if (matchingOption) serviceSelect.value = matchingOption.value;
  });
});
