const tableContainer = document.getElementById("tableContainer");
const refreshBtn = document.getElementById("refreshBtn");
const clearBtn = document.getElementById("clearBtn");

async function getSavedProperties() {
  const result = await chrome.storage.local.get(["savedProperties"]);
  return result.savedProperties || [];
}

async function saveAllProperties(properties) {
  await chrome.storage.local.set({ savedProperties: properties });
}

function formatValue(value) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }
  return value;
}

function formatBoolean(value) {
  return value ? "Yes" : "No";
}

function formatRent(value) {
  if (value === null || value === undefined) {
    return "-";
  }
  return `$${value}/week`;
}

function createTable(properties) {
  if (!properties.length) {
    tableContainer.innerHTML = `<div class="empty">No saved listings yet.</div>`;
    return;
  }

  let html = `
    <table>
      <thead>
        <tr>
          <th>Title</th>
          <th>Address</th>
          <th>Rent</th>
          <th>Beds</th>
          <th>Baths</th>
          <th>Parking</th>
          <th>Furnished</th>
          <th>Pets</th>
          <th>Status</th>
          <th>Notes</th>
          <th>Link</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
  `;

  properties.forEach((property, index) => {
    html += `
      <tr>
        <td>${formatValue(property.title)}</td>
        <td>${formatValue(property.address)}</td>
        <td>${formatRent(property.rent_weekly)}</td>
        <td>${formatValue(property.bedrooms)}</td>
        <td>${formatValue(property.bathrooms)}</td>
        <td>${formatValue(property.parking_spaces)}</td>
        <td>${formatBoolean(property.furnished)}</td>
        <td>${formatBoolean(property.pet_friendly)}</td>
        <td>
          <select class="status-select" data-index="${index}">
            <option value="saved" ${property.status === "saved" ? "selected" : ""}>Saved</option>
            <option value="inspecting" ${property.status === "inspecting" ? "selected" : ""}>Inspecting</option>
            <option value="applied" ${property.status === "applied" ? "selected" : ""}>Applied</option>
            <option value="rejected" ${property.status === "rejected" ? "selected" : ""}>Rejected</option>
            <option value="accepted" ${property.status === "accepted" ? "selected" : ""}>Accepted</option>
          </select>
        </td>
        <td>
          <textarea class="notes-box" data-index="${index}">${property.notes || ""}</textarea>
          <button class="small-btn save-notes-btn" data-index="${index}">Save Notes</button>
        </td>
        <td class="link-cell">
          <a href="${property.listing_url}" target="_blank">Open listing</a>
        </td>
        <td>
          <button class="small-btn delete-btn" data-index="${index}">Delete</button>
        </td>
      </tr>
    `;
  });

  html += `
      </tbody>
    </table>
  `;

  tableContainer.innerHTML = html;

  attachEventHandlers(properties);
}

function attachEventHandlers(properties) {
  const deleteButtons = document.querySelectorAll(".delete-btn");
  const saveNotesButtons = document.querySelectorAll(".save-notes-btn");
  const statusSelects = document.querySelectorAll(".status-select");

  deleteButtons.forEach((button) => {
    button.addEventListener("click", async (event) => {
      const index = Number(event.target.dataset.index);
      properties.splice(index, 1);
      await saveAllProperties(properties);
      createTable(properties);
    });
  });

  saveNotesButtons.forEach((button) => {
    button.addEventListener("click", async (event) => {
      const index = Number(event.target.dataset.index);
      const textarea = document.querySelector(`.notes-box[data-index="${index}"]`);
      properties[index].notes = textarea.value;
      await saveAllProperties(properties);
      alert("Notes saved.");
    });
  });

  statusSelects.forEach((select) => {
    select.addEventListener("change", async (event) => {
      const index = Number(event.target.dataset.index);
      properties[index].status = event.target.value;
      await saveAllProperties(properties);
    });
  });
}

async function loadTable() {
  const properties = await getSavedProperties();
  createTable(properties);
}

refreshBtn.addEventListener("click", loadTable);

clearBtn.addEventListener("click", async () => {
  const confirmed = confirm("Are you sure you want to delete all saved listings?");
  if (!confirmed) return;

  await chrome.storage.local.set({ savedProperties: [] });
  loadTable();
});

loadTable();