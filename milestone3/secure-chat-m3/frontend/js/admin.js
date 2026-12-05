const usersBody = document.getElementById("users-body");
const adminMessage = document.getElementById("admin-message");

const ROLES = ["user", "moderator", "admin"];

function showMessage(text, type) {
  adminMessage.textContent = text;
  adminMessage.className = "form-message " + type;
}

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString();
}

async function api(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    window.location.href = "index.html";
    throw new Error("please log in");
  }
  if (!response.ok) {
    throw new Error(data.error || `request failed (${response.status})`);
  }
  return data;
}

function renderRow(user) {
  const tr = document.createElement("tr");

  const nameTd = document.createElement("td");
  nameTd.textContent = user.username;

  const roleTd = document.createElement("td");
  const badge = document.createElement("span");
  badge.className = "role-badge role-" + user.role;
  badge.textContent = user.role;
  roleTd.appendChild(badge);

  const joinedTd = document.createElement("td");
  joinedTd.textContent = formatDate(user.createdAt);

  const actionTd = document.createElement("td");
  const select = document.createElement("select");
  ROLES.forEach((roleName) => {
    const opt = document.createElement("option");
    opt.value = roleName;
    opt.textContent = roleName;
    if (roleName === user.role) opt.selected = true;
    select.appendChild(opt);
  });

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "btn btn-small";
  saveBtn.textContent = "Save";

  saveBtn.addEventListener("click", async () => {
    try {
      const updated = await api(`/api/admin/users/${user.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: select.value })
      });
      badge.className = "role-badge role-" + updated.user.role;
      badge.textContent = updated.user.role;
      tr.classList.add("saved");
      setTimeout(() => tr.classList.remove("saved"), 800);
      showMessage(`Updated ${updated.user.username} to ${updated.user.role}`, "success");
    } catch (err) {
      showMessage(err.message, "error");
    }
  });

  actionTd.append(select, saveBtn);
  tr.append(nameTd, roleTd, joinedTd, actionTd);
  usersBody.appendChild(tr);
}

async function loadUsers() {
  try {
    const data = await api("/api/admin/users");
    usersBody.replaceChildren();
    data.users.forEach(renderRow);
    showMessage("", "");
  } catch (err) {
    if (err.message.includes("permission")) {
      showMessage("Admins only", "error");
    } else {
      showMessage(err.message, "error");
    }
  }
}

loadUsers();