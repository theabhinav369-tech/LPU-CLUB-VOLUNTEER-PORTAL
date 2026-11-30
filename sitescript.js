// Club Volunteer Allocation Portal
// Beginner-friendly JavaScript with Local Storage.

const STORAGE_KEY = "lpuClubVolunteers";

const demoVolunteers = [
  { id: 1, name: "Abhinav V", reg: "12611285", club: "Coding Club", reason: "I enjoy helping with technical events.", status: "Pending" },
  { id: 2, name: "Chitransh Pal", reg: "12611121", club: "Dance Club", reason: "I want to support cultural activities.", status: "Selected" },
  { id: 3, name: "Priyanshu ", reg: "12611155", club: "Sports Club", reason: "I like organizing sports events.", status: "Pending" }
];

let volunteers = loadVolunteers();

function loadVolunteers() {
  const savedData = localStorage.getItem(STORAGE_KEY);
  return savedData ? JSON.parse(savedData) : demoVolunteers;
}

function saveVolunteers() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(volunteers));
}

function updateDashboard() {
  document.getElementById("totalCount").textContent = volunteers.length;
  document.getElementById("pendingCount").textContent = volunteers.filter(v => v.status === "Pending").length;
  document.getElementById("selectedCount").textContent = volunteers.filter(v => v.status === "Selected").length;
  const clubs = new Set(volunteers.map(v => v.club));
  document.getElementById("clubCount").textContent = clubs.size;
}

function displayVolunteers() {
  const table = document.getElementById("volunteerTable");
  const search = document.getElementById("searchInput").value.toLowerCase();
  const club = document.getElementById("clubFilter").value;
  const status = document.getElementById("statusFilter").value;

  const filtered = volunteers.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(search) || v.reg.toLowerCase().includes(search);
    const matchesClub = club === "" || v.club === club;
    const matchesStatus = status === "" || v.status === status;
    return matchesSearch && matchesClub && matchesStatus;
  });

  if (filtered.length === 0) {
    table.innerHTML = '<tr><td colspan="4" class="empty-state">No matching volunteer records found.</td></tr>';
    updateDashboard();
    return;
  }

  table.innerHTML = filtered.map(v => `
    <tr>
      <td class="student-cell"><strong>${escapeHTML(v.name)}</strong><small>${escapeHTML(v.reg)}</small></td>
      <td>${escapeHTML(v.club)}</td>
      <td><span class="status ${v.status}">${v.status}</span></td>
      <td>
        <select class="action-select" aria-label="Change status for ${escapeHTML(v.name)}" onchange="changeStatus(${v.id}, this.value)">
          <option value="Pending" ${v.status === "Pending" ? "selected" : ""}>Pending</option>
          <option value="Selected" ${v.status === "Selected" ? "selected" : ""}>Selected</option>
          <option value="Rejected" ${v.status === "Rejected" ? "selected" : ""}>Rejected</option>
        </select>
      </td>
    </tr>
  `).join("");

  updateDashboard();
}

// Prevent user-entered text from being treated as HTML.
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function changeStatus(id, newStatus) {
  volunteers = volunteers.map(v => v.id === id ? { ...v, status: newStatus } : v);
  saveVolunteers();
  displayVolunteers();
}

document.getElementById("volunteerForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("studentName").value.trim();
  const reg = document.getElementById("regNumber").value.trim();
  const club = document.getElementById("club").value;
  const reason = document.getElementById("reason").value.trim();
  const message = document.getElementById("formMessage");

  if (name.length < 2 || reg.length < 3 || !club || reason.length < 5) {
    message.textContent = "Please complete all fields correctly.";
    message.style.color = "#b91c1c";
    return;
  }

  const duplicate = volunteers.some(v => v.reg.toLowerCase() === reg.toLowerCase());
  if (duplicate) {
    message.textContent = "This registration number is already in the list.";
    message.style.color = "#b91c1c";
    return;
  }

  const newVolunteer = {
    id: Date.now(),
    name: name,
    reg: reg,
    club: club,
    reason: reason,
    status: "Pending"
  };

  volunteers.unshift(newVolunteer);
  saveVolunteers();
  displayVolunteers();
  this.reset();
  message.textContent = "Application submitted successfully!";
  message.style.color = "#15803d";
});

document.getElementById("searchInput").addEventListener("input", displayVolunteers);
document.getElementById("clubFilter").addEventListener("change", displayVolunteers);
document.getElementById("statusFilter").addEventListener("change", displayVolunteers);

document.getElementById("clearDemoBtn").addEventListener("click", function() {
  const confirmed = confirm("Reset all records to the original demo data?");
  if (!confirmed) return;
  volunteers = [...demoVolunteers];
  saveVolunteers();
  displayVolunteers();
  document.getElementById("formMessage").textContent = "Demo data has been reset.";
});

displayVolunteers();
