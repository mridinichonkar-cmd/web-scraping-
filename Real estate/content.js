function cleanText(text) {
  if (!text) return null;
  return text.replace(/\s+/g, " ").trim();
}

function extractNumber(text) {
  if (!text) return null;
  const match = text.match(/(\d[\d,]*)/);
  if (!match) return null;
  return Number(match[1].replace(/,/g, ""));
}

function firstMatchingText(selectors) {
  for (const selector of selectors) {
    const el = document.querySelector(selector);
    if (el) {
      const text = cleanText(el.innerText || el.textContent);
      if (text) return text;
    }
  }
  return null;
}

function firstImage() {
  const img = document.querySelector("img");
  return img ? img.src : null;
}

function extractPropertyData() {
  const title = firstMatchingText([
    "h1",
    '[data-testid="listing-details__summary-title"]',
    '[data-testid="listing-title"]',
    ".property-info-address",
    ".css-1texeil"
  ]);

  const address = firstMatchingText([
    "address",
    '[data-testid="address-label"]',
    ".property-info-address",
    ".css-164r41r"
  ]);

  const priceText = firstMatchingText([
    '[data-testid="listing-details__price"]',
    '[data-testid="price"]',
    ".property-price",
    ".css-mgq8yx"
  ]);

  const bedsText = firstMatchingText([
    '[aria-label*="bed"]',
    '[data-testid="property-features-feature-bedrooms"]',
    ".property-info-feature-beds"
  ]);

  const bathsText = firstMatchingText([
    '[aria-label*="bath"]',
    '[data-testid="property-features-feature-bathrooms"]',
    ".property-info-feature-baths"
  ]);

  const parkingText = firstMatchingText([
    '[aria-label*="parking"]',
    '[aria-label*="car"]',
    '[data-testid="property-features-feature-parking"]',
    ".property-info-feature-cars"
  ]);

  const description = firstMatchingText([
    '[data-testid="listing-details__description"]',
    '[data-testid="description"]',
    ".property-description"
  ]);

  const pageText = cleanText(document.body.innerText || "").toLowerCase();

  const data = {
    listing_url: window.location.href,
    title: title,
    address: address,
    rent_weekly: extractNumber(priceText),
    bedrooms: extractNumber(bedsText),
    bathrooms: extractNumber(bathsText),
    parking_spaces: extractNumber(parkingText),
    furnished: pageText.includes("furnished"),
    pet_friendly: pageText.includes("pet friendly") || pageText.includes("pets considered"),
    description_snippet: description ? description.slice(0, 200) : null,
    image_url: firstImage(),
    saved_at: new Date().toISOString(),
    status: "saved",
    notes: ""
  };

  const hasUsefulData = data.title || data.address || data.rent_weekly;
  return hasUsefulData ? data : null;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "EXTRACT_PROPERTY") {
    try {
      const data = extractPropertyData();

      if (!data) {
        sendResponse({
          success: false,
          error: "Could not detect property details on this page."
        });
        return true;
      }

      sendResponse({
        success: true,
        data: data
      });
      return true;
    } catch (error) {
      sendResponse({
        success: false,
        error: error.message
      });
      return true;
    }
  }
});