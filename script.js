const STORAGE_KEY = "calebBaseballNotebookFinalV1";

const defaultData = {
  todayFocus: "",
  sections: [
    {
      id: "swing-focus",
      title: "Swing Focus",
      badge: "Rotate 1 thing",
      cards: [
        { title: "Ball", bullets: ["Watch the ball."] },
        { title: "Hip", bullets: ["Start swing with back hip."] },
        { title: "Extend", bullets: ["Hand extension."] }
      ],
      notes: ""
    },
    {
      id: "parts-of-swing",
      title: "Parts of Swing",
      badge: "Flat first",
      cards: [
        { title: "Main Idea", bullets: ["90% is getting to flat.", "Then hand extension."] },
        { title: "Getting to Flat", bullets: ["Butt of bat toward pitcher.", "Back elbow in back hip.", "Right arm parallel to ground.", "Right hand facing up.", "Hips fully open.", "Rotate back foot."] }
      ],
      notes: ""
    },
    {
      id: "contact",
      title: "Contact",
      badge: "Out front",
      cards: [
        { title: "Contact Point", bullets: ["Contact in the red zone out front.", "Straight front leg."] },
        { title: "Tee Work", bullets: ["Tee out front.", "Train the game contact point."] }
      ],
      notes: ""
    },
    {
      id: "start-swing",
      title: "Start Swing",
      badge: "Timing",
      cards: [
        { title: "Timing", bullets: ["Start back hip turn at ball release.", "Start earlier against fast pitchers.", "Step forward.", "Back elbow up."] }
      ],
      notes: ""
    },
    {
      id: "finish",
      title: "Finish",
      badge: "Follow through",
      cards: [
        { title: "Finish Cue", bullets: ["Exaggerated follow through over shoulder.", "Finish balanced."] }
      ],
      notes: ""
    },
    {
      id: "falling-away",
      title: "If Falling Away From Plate",
      badge: "Fix",
      cards: [
        { title: "Cause", bullets: ["Rotating upper body too much."] },
        { title: "Fix", bullets: ["Rotate lower body first.", "Upper body follows."] }
      ],
      notes: ""
    },
    {
      id: "pitching",
      title: "Pitching",
      badge: "New section",
      cards: [
        { title: "Pitching Focus", bullets: ["Balance first.", "Eyes on target.", "Smooth arm path.", "Finish toward plate."] },
        { title: "Practice Cues", bullets: ["Throw strikes first.", "Repeat the same motion.", "Stay relaxed.", "Build velocity later."] },
        { title: "Game Reminders", bullets: ["Breathe.", "Trust the target.", "One pitch at a time."] }
      ],
      notes: ""
    }
  ],
  videos: {}
};

let data = loadData();

document.addEventListener("DOMContentLoaded", () => {
  const focus = document.getElementById("todayFocus");
  focus.value = data.todayFocus || "";
  focus.addEventListener("input", event => {
    data.todayFocus = event.target.value;
    saveData();
  });

  renderSections();
});

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return structuredClone(defaultData);

    const parsed = JSON.parse(saved);

    return {
      ...defaultData,
      ...parsed,
      sections: defaultData.sections.map(section => {
        const savedSection = parsed.sections?.find(item => item.id === section.id);
        return {
          ...section,
          notes: savedSection?.notes || ""
        };
      }),
      videos: parsed.videos || {}
    };
  } catch {
    return structuredClone(defaultData);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function setFocus(text) {
  const focus = document.getElementById("todayFocus");
  focus.value = text;
  data.todayFocus = text;
  saveData();
}

function renderSections() {
  const container = document.getElementById("sections");
  container.innerHTML = "";

  data.sections.forEach(section => {
    const article = document.createElement("article");
    article.className = "section-card";
    article.dataset.search = `${section.title} ${section.badge} ${section.cards.map(card => card.title + " " + card.bullets.join(" ")).join(" ")}`.toLowerCase();

    article.innerHTML = `
      <div class="section-header" onclick="toggleSection('${section.id}')">
        <h2>${section.title}</h2>
        <span class="badge">${section.badge}</span>
      </div>

      <div class="section-body" id="body-${section.id}">
        <div class="cue-grid">
          ${section.cards.map(card => `
            <div class="cue-card">
              <h3>${card.title}</h3>
              <ul>${card.bullets.map(bullet => `<li>${bullet}</li>`).join("")}</ul>
            </div>
          `).join("")}
        </div>

        <div class="note-tools">
          <h3>My Notes</h3>
          <textarea id="notes-${section.id}" placeholder="Add notes for this section...">${section.notes || ""}</textarea>
        </div>

        <div class="media-row">
          <h3>Video Links</h3>
          <input id="video-${section.id}" type="url" placeholder="Paste a YouTube or video link..." />
          <button type="button" onclick="addVideo('${section.id}')">Add Video Link</button>
          <div class="video-list" id="video-list-${section.id}"></div>
        </div>

        <div class="media-row">
          <h3>Upload Image or Video</h3>
          <label class="file-label">
            Choose a practice reference file
            <input type="file" accept="image/*,video/*" onchange="showFileName(event, '${section.id}')" />
          </label>
          <p id="file-${section.id}" class="hint"></p>
        </div>
      </div>
    `;

    container.appendChild(article);

    const notes = document.getElementById(`notes-${section.id}`);
    notes.addEventListener("input", event => {
      const target = data.sections.find(item => item.id === section.id);
      target.notes = event.target.value;
      saveData();
    });

    renderVideos(section.id);
  });
}

function toggleSection(id) {
  const body = document.getElementById(`body-${id}`);
  body.classList.toggle("hidden");
}

function addVideo(sectionId) {
  const input = document.getElementById(`video-${sectionId}`);
  const url = input.value.trim();
  if (!url) return;

  if (!data.videos[sectionId]) data.videos[sectionId] = [];
  data.videos[sectionId].push(url);
  input.value = "";
  saveData();
  renderVideos(sectionId);
}

function renderVideos(sectionId) {
  const list = document.getElementById(`video-list-${sectionId}`);
  if (!list) return;

  const videos = data.videos[sectionId] || [];
  list.innerHTML = videos.map((url, index) => `
    <div class="video-item">
      <a class="video-link" href="${url}" target="_blank" rel="noopener">Video ${index + 1}</a>
      <button type="button" class="remove-btn" onclick="removeVideo('${sectionId}', ${index})">Remove</button>
    </div>
  `).join("");
}

function removeVideo(sectionId, index) {
  data.videos[sectionId].splice(index, 1);
  saveData();
  renderVideos(sectionId);
}

function showFileName(event, sectionId) {
  const file = event.target.files[0];
  const label = document.getElementById(`file-${sectionId}`);
  label.textContent = file ? `Selected: ${file.name}` : "";
}

function filterSections() {
  const query = document.getElementById("searchInput").value.toLowerCase();

  document.querySelectorAll(".section-card").forEach(card => {
    card.style.display = card.dataset.search.includes(query) ? "block" : "none";
  });
}
