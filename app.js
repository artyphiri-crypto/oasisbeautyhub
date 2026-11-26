const WHATSAPP_NUMBER = "265995840200";

const SERVICES = [
  {
    name: "Makeup",
    image: "https://i.pinimg.com/736x/42/78/53/4278530398183adf7aac72d3bbc7238a.jpg",
    fallback: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=85",
    description:
      "Everyday radiance, soft glam, party looks, and special occasion makeup tailored to your skin tone."
  },
  {
    name: "Nails",
    image: "https://i.pinimg.com/1200x/09/67/a1/0967a123068ce32206989c1668b4059c.jpg",
    fallback: "https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=900&q=85",
    description:
      "Neat nail shaping, cuticle care, gel polish, and extensions for a clean, lasting finish."
  },
  {
    name: "Pedicure",
    image: "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?auto=format&fit=crop&w=900&q=85",
    fallback: "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?auto=format&fit=crop&w=900&q=85",
    description:
      "Soothing foot soak, exfoliation, heel care, massage, and polished nails."
  },
  {
    name: "Waxing",
    image: "https://i.pinimg.com/1200x/71/dd/46/71dd46e7f659b5cb47341da6a16dca80.jpg",
    fallback: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=85",
    description:
      "Smooth, hygienic hair removal treatments for soft, long-lasting results."
  },
  {
    name: "Body Scrubbing",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=85",
    fallback: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=85",
    description:
      "Gentle full-body exfoliation to buff away dull skin and restore softness and glow."
  },
  {
    name: "Wig Revamping",
    image: "https://i.pinimg.com/736x/27/aa/80/27aa80409a51068002c65098fac46d75.jpg",
    fallback: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=85",
    description:
      "Deep washing, conditioning, detangling, and styling to bring wigs back to life."
  }
];

const servicesGrid = document.getElementById("servicesGrid");
const quickStripForm = document.getElementById("quickStripForm");
const quickService = document.getElementById("quickService");
const quickMode = document.getElementById("quickMode");
const quickDate = document.getElementById("quickDate");
const quickTime = document.getElementById("quickTime");

const bookingForm = document.getElementById("bookingForm");
const requestTypeInput = document.getElementById("requestType");
const segButtons = document.querySelectorAll(".seg-btn");
const serviceSelect = document.getElementById("serviceSelect");
const serviceModeSelect = document.getElementById("serviceMode");
const serviceOptionGroup = document.getElementById("serviceOptionGroup");
const homeServiceFields = document.getElementById("homeServiceFields");
const generalScheduleFields = document.getElementById("generalScheduleFields");
const homeLocationInput = document.getElementById("homeLocation");
const googleMapsLinkInput = document.getElementById("googleMapsLink");
const useCurrentLocationBtn = document.getElementById("useCurrentLocationBtn");
const mapStatusText = document.getElementById("mapStatusText");
const previewMapLink = document.getElementById("previewMapLink");
const homeDateInput = document.getElementById("homeDate");
const homeTimeInput = document.getElementById("homeTime");
const preferredDateInput = document.getElementById("preferredDate");
const preferredTimeInput = document.getElementById("preferredTime");
const notesInput = document.getElementById("notes");
const formError = document.getElementById("formError");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
const yearEl = document.getElementById("year");

let gpsPinUrl = "";
let gpsRequestedOnce = false;

if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

function renderServices() {
  if (!servicesGrid) return;

  servicesGrid.innerHTML = SERVICES.map(
    (service) => `
      <article class="service-card">
        <div class="service-media">
          <img
            src="${escapeAttr(service.image)}"
            data-fallback="${escapeAttr(service.fallback)}"
            alt="${escapeAttr(service.name)} at Oasis Beauty Hub"
            loading="lazy"
            onerror="if (!this.dataset.triedFallback) { this.dataset.triedFallback = '1'; this.src = this.dataset.fallback; }"
          />
        </div>
        <div class="service-body">
          <div>
            <h3>${service.name}</h3>
            <p>${service.description}</p>
          </div>
          <div class="service-actions">
            <button
              type="button"
              class="btn-chip"
              onclick="preselectBooking('${escapeAttr(service.name)}')"
            >
              Book
            </button>
            <button
              type="button"
              class="btn-chip secondary"
              onclick="preselectPriceInquiry('${escapeAttr(service.name)}')"
            >
              Inquire Price
            </button>
          </div>
        </div>
      </article>
    `
  ).join("");
}

function escapeAttr(str) {
  return str.replace(/'/g, "&#39;").replace(/"/g, "&quot;");
}

function buildAddressMapUrl(addressText) {
  const clean = addressText.trim();
  if (!clean) return "";
  if (/^https?:\/\//i.test(clean)) {
    return clean;
  }
  const query = /blantyre|malawi/i.test(clean) ? clean : `${clean}, Blantyre, Malawi`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function updateAutoMapPin() {
  const addressVal = homeLocationInput.value.trim();

  if (gpsPinUrl) {
    googleMapsLinkInput.value = gpsPinUrl;
    previewMapLink.href = gpsPinUrl;
    previewMapLink.textContent = "View Live Pin \u2197";
    mapStatusText.textContent = "Live GPS pin linked.";
    return;
  }

  if (addressVal) {
    const autoUrl = buildAddressMapUrl(addressVal);
    googleMapsLinkInput.value = autoUrl;
    previewMapLink.href = autoUrl;
    previewMapLink.textContent = "View Address Pin \u2197";
    mapStatusText.textContent = "Map pin linked from address.";
    return;
  }

  googleMapsLinkInput.value = "";
  previewMapLink.href = "https://www.google.com/maps/place/15%C2%B048'37.6%22S+35%C2%B001'36.6%22E/@-15.8104468,35.0242576,17z/data=!3m1!4b1!4m4!3m3!8m2!3d-15.8104468!4d35.0268325?hl=en&entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D";
  previewMapLink.textContent = "Open Google Maps \u2197";
  mapStatusText.textContent = "Enter address or allow GPS to link pin.";
}

function captureGpsPin(isManualTrigger = false) {
  if (!navigator.geolocation) {
    updateAutoMapPin();
    return;
  }

  if (useCurrentLocationBtn) {
    useCurrentLocationBtn.disabled = true;
    useCurrentLocationBtn.textContent = "Locating...";
  }
  mapStatusText.textContent = "Detecting GPS pin...";

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      gpsPinUrl = `https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
      updateAutoMapPin();
      if (useCurrentLocationBtn) {
        useCurrentLocationBtn.disabled = false;
        useCurrentLocationBtn.textContent = "Refresh Pin";
      }
    },
    () => {
      gpsPinUrl = "";
      updateAutoMapPin();
      if (isManualTrigger) {
        mapStatusText.textContent = "GPS blocked — pin will link from your address.";
      }
      if (useCurrentLocationBtn) {
        useCurrentLocationBtn.disabled = false;
        useCurrentLocationBtn.textContent = "Refresh Pin";
      }
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function setRequestType(type) {
  requestTypeInput.value = type;
  segButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.requestType === type);
  });

  const isPriceInquiry = type === "Price Charge Enquiry";
  serviceOptionGroup.style.display = isPriceInquiry ? "none" : "block";

  if (isPriceInquiry) {
    homeServiceFields.hidden = true;
    generalScheduleFields.style.display = "none";
  } else {
    updateScheduleVisibility();
  }
}

function updateScheduleVisibility() {
  if (requestTypeInput.value === "Price Charge Enquiry") {
    homeServiceFields.hidden = true;
    generalScheduleFields.style.display = "none";
    return;
  }

  const isHomeService = serviceModeSelect.value === "Home Service";
  homeServiceFields.hidden = !isHomeService;
  generalScheduleFields.style.display = isHomeService ? "none" : "grid";

  if (isHomeService && !gpsRequestedOnce) {
    gpsRequestedOnce = true;
    captureGpsPin(false);
  }
}

quickStripForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  setRequestType("Appointment Booking");
  serviceSelect.value = quickService.value;
  serviceModeSelect.value = quickMode.value;
  updateScheduleVisibility();

  if (quickMode.value === "Home Service") {
    if (quickDate.value) homeDateInput.value = quickDate.value;
    if (quickTime.value) homeTimeInput.value = quickTime.value;
  } else {
    if (quickDate.value) preferredDateInput.value = quickDate.value;
    if (quickTime.value) preferredTimeInput.value = quickTime.value;
  }

  document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
});

homeLocationInput?.addEventListener("input", () => {
  if (!gpsPinUrl) {
    updateAutoMapPin();
  }
});

useCurrentLocationBtn?.addEventListener("click", () => {
  captureGpsPin(true);
});

window.preselectBooking = function (serviceName) {
  setRequestType("Appointment Booking");
  if ([...serviceSelect.options].some((opt) => opt.value === serviceName)) {
    serviceSelect.value = serviceName;
  }
  updateScheduleVisibility();
  document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
};

window.preselectPriceInquiry = function (serviceName) {
  setRequestType("Price Charge Enquiry");
  if ([...serviceSelect.options].some((opt) => opt.value === serviceName)) {
    serviceSelect.value = serviceName;
  }
  notesInput.placeholder = `Ask about price charges for ${serviceName}...`;
  document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
};

segButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    setRequestType(btn.dataset.requestType);
  });
});

serviceModeSelect.addEventListener("change", updateScheduleVisibility);

navToggle?.addEventListener("click", () => {
  const expanded = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!expanded));
  navLinks.classList.toggle("open");
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

bookingForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  formError.hidden = true;

  const requestType = requestTypeInput.value;
  const clientName = document.getElementById("clientName").value.trim();
  const clientPhone = document.getElementById("clientPhone").value.trim();
  const service = serviceSelect.value;
  const mode = serviceModeSelect.value;
  const homeLocation = homeLocationInput.value.trim();
  const homeDate = homeDateInput.value;
  const homeTime = homeTimeInput.value;
  const preferredDate = preferredDateInput.value;
  const preferredTime = preferredTimeInput.value;
  const notes = notesInput.value.trim();

  if (!clientName) {
    showError("Please enter your full name.");
    return;
  }
  if (!clientPhone) {
    showError("Please enter your phone number.");
    return;
  }
  if (!service) {
    showError("Please choose a service.");
    return;
  }

  if (requestType === "Appointment Booking" && mode === "Home Service") {
    if (!homeLocation) {
      showError("Please enter your location for Home Service.");
      homeLocationInput.focus();
      return;
    }
    if (!homeDate) {
      showError("Please choose a date for your Home Service.");
      homeDateInput.focus();
      return;
    }
    if (!homeTime) {
      showError("Please choose a time for your Home Service.");
      homeTimeInput.focus();
      return;
    }
  }

  const finalMapPinUrl =
    googleMapsLinkInput.value.trim() || gpsPinUrl || buildAddressMapUrl(homeLocation);

  const lines = [
    `*OASIS BEAUTY HUB (Chitawira, Blantyre)*`,
    `*Request:* ${requestType}`,
    `*Name:* ${clientName}`,
    `*Phone:* ${clientPhone}`,
    `*Service:* ${service}`
  ];

  if (requestType === "Appointment Booking") {
    lines.push(`*Option:* ${mode}`);
    if (mode === "Home Service") {
      lines.push(`*Location:* ${homeLocation}`);
      if (finalMapPinUrl) {
        lines.push(`*Google Maps Pin:* ${finalMapPinUrl}`);
      }
      lines.push(`*Date:* ${homeDate}`);
      lines.push(`*Time:* ${homeTime}`);
    } else {
      if (preferredDate) lines.push(`*Date:* ${preferredDate}`);
      if (preferredTime) lines.push(`*Time:* ${preferredTime}`);
    }
  }

  if (notes) {
    lines.push(`*Notes:* ${notes}`);
  }

  const message = encodeURIComponent(lines.join("\n"));
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

function showError(msg) {
  formError.textContent = msg;
  formError.hidden = false;
  formError.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

renderServices();
updateScheduleVisibility();
updateAutoMapPin();