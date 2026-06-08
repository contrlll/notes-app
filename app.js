let notes = JSON.parse(localStorage.getItem("notes")) || [];
let currentFilter = "all";
let editingId = null;

function saveToStorage() {
    localStorage.setItem("notes", JSON.stringify(notes));
}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
}

function highlightText(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, "gi");
    return text.replace(regex, "<mark>$1</mark>");
}

function renderNotes() {
    const grid = document.getElementById("notesGrid");
    const searchQuery = document.getElementById("searchInput").value.toLowerCase().trim();

    let filtered = notes;
    if (currentFilter !== "all") {
        filtered = filtered.filter(n => n.tag === currentFilter);
    }
    if (searchQuery) {
        filtered = filtered.filter(n =>
            n.title.toLowerCase().includes(searchQuery) ||
            n.content.toLowerCase().includes(searchQuery)
        );
    }

    filtered.sort((a, b) => new Date(b.updated) - new Date(a.updated));

    if (filtered.length === 0) {
        grid.innerHTML = '<div class="empty">Здесь пока пусто. Создай первую заметку!</div>';
        return;
    }

    grid.innerHTML = filtered.map(note => {
        const preview = note.content.length > 100 ? note.content.slice(0, 100) + "..." : note.content;
        const titleDisplay = searchQuery ? highlightText(note.title, searchQuery) : note.title;
        const contentDisplay = searchQuery ? highlightText(preview, searchQuery) : preview;
        return `
            <div class="note-card" onclick="editNote('${note.id}')">
                <h3>${titleDisplay || "Без названия"}</h3>
                <div class="note-preview">${contentDisplay}</div>
                <div class="note-meta">
                    <span>${formatDate(note.updated)}</span>
                    <span class="note-tag">${note.tag}</span>
                </div>
            </div>
        `;
    }).join("");
}

function showEditor(noteId) {
    editingId = noteId || null;
    const modal = document.getElementById("editorModal");
    const titleEl = document.getElementById("editorTitle");
    const noteTitle = document.getElementById("noteTitle");
    const noteContent = document.getElementById("noteContent");
    const noteTag = document.getElementById("noteTag");

    if (noteId) {
        const note = notes.find(n => n.id === noteId);
        if (note) {
            titleEl.textContent = "Редактировать заметку";
            noteTitle.value = note.title;
            noteContent.value = note.content;
            noteTag.value = note.tag;
        }
    } else {
        titleEl.textContent = "Новая заметка";
        noteTitle.value = "";
        noteContent.value = "";
        noteTag.value = "личное";
    }

    modal.classList.add("active");
    noteTitle.focus();
}

function closeEditor() {
    document.getElementById("editorModal").classList.remove("active");
    editingId = null;
}

function saveNote() {
    const title = document.getElementById("noteTitle").value.trim();
    const content = document.getElementById("noteContent").value.trim();
    const tag = document.getElementById("noteTag").value;

    if (!title && !content) {
        alert("Заполни хотя бы название или текст заметки.");
        return;
    }

    if (editingId) {
        const idx = notes.findIndex(n => n.id === editingId);
        if (idx !== -1) {
            notes[idx] = {
                ...notes[idx],
                title: title || "Без названия",
                content,
                tag,
                updated: new Date().toISOString()
            };
        }
    } else {
        notes.push({
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            title: title || "Без названия",
            content,
            tag,
            created: new Date().toISOString(),
            updated: new Date().toISOString()
        });
    }

    saveToStorage();
    closeEditor();
    renderNotes();
}

function editNote(id) {
    showEditor(id);
}

function deleteNote(id, event) {
    if (event) event.stopPropagation();
    if (!confirm("Удалить заметку?")) return;
    notes = notes.filter(n => n.id !== id);
    saveToStorage();
    renderNotes();
    closeEditor();
}

function filterByTag(tag, el) {
    currentFilter = tag;
    document.querySelectorAll(".tag").forEach(t => t.classList.remove("active"));
    if (el) el.classList.add("active");
    renderNotes();
}

renderNotes();
