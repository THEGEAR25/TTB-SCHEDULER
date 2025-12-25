// --- DATA ---
const staffData = [
    { name: "Josephine De Guzman", role: "Editor-in-Chief" },
    { name: "Jherric Jade A. Calbaza", role: "Associate Editor" },
    { name: "Jonh Kenneth Ligue", role: "Managing Editor" },
    { name: "Angel Line E. Estepa", role: "Literary Editor" },
    { name: "Jenny V. Orfrecio", role: "Feature Editor" },
    { name: "Jeo Denise L. Labiano", role: "Staff Writer" },
    { name: "Jackeline Valdez Vergara", role: "Staff Writer" },
    { name: "Luijie D. Lopez", role: "Chief Photojournalist" },
    { name: "Jester T. Dano", role: "Senior Photojournalist" },
    { name: "Jazmine Gwyne M. Elleombe", role: "Senior Photojournalist" },
    { name: "Morven O. Jubahib", role: "Senior Videographer" },
    { name: "Xriz Julian Cervancia", role: "Junior Videographer" },
    { name: "John Roy B. Espina", role: "Junior Videographer" },
    { name: "Laurence B. Ebarola", role: "Senior Cartoonist" },
    { name: "Alvin Abrenica", role: "Junior Cartoonist" },
    { name: "Reynold J. Absalon", role: "Junior Cartoonist" },
    { name: "Earl Jensen Jamon", role: "Chief Graphic Designer" },
    { name: "Eddie Boy P. Garcia", role: "Senior Graphic Designer" },
    { name: "Neo Manuel S. Calopez", role: "Senior Graphic Designer" },
    { name: "Steve Nico F. Baluyot", role: "Junior Graphic Designer" }
];

let calendar;
let currentEventId = null;
let lastDeletedEvent = null;
let userRole = 'staff'; 

// --- LOGIN UI FUNCTIONS ---
function showPasswordInput() {
    document.getElementById('loginStep1').classList.add('hidden');
    document.getElementById('loginStep2').classList.remove('hidden');
    document.getElementById('adminPassword').focus();
}

function backToStep1() {
    document.getElementById('loginStep2').classList.add('hidden');
    document.getElementById('loginStep1').classList.remove('hidden');
    document.getElementById('loginError').classList.add('hidden');
    document.getElementById('adminPassword').value = '';
}

function validateAdmin() {
    const pass = document.getElementById('adminPassword').value;
    const box = document.getElementById('adminPassword');
    const errMsg = document.getElementById('loginError');

    if (pass === '1234') { 
        userRole = 'admin';
        document.getElementById('loginOverlay').style.display = 'none';
        initApp();
    } else {
        box.classList.add('shake');
        errMsg.classList.remove('hidden');
        setTimeout(() => box.classList.remove('shake'), 300);
        box.value = '';
    }
}

function loginAsStaff() {
    userRole = 'staff';
    document.getElementById('loginOverlay').style.display = 'none';
    initApp();
}

function logout() { location.reload(); }

// --- INIT APP ---
function initApp() {
    var calendarEl = document.getElementById('calendar');
    const isAdmin = (userRole === 'admin');

    if (!isAdmin) { document.querySelector('.controls').style.display = 'none'; }

    calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'dayGridMonth',
        headerToolbar: { left: 'prev,next today', center: 'title', right: 'dayGridMonth,listWeek' },
        events: loadEvents(),
        editable: isAdmin, droppable: isAdmin, selectable: isAdmin,
        
        select: function(info) {
            if(isAdmin) openModal(false, null, info.startStr, info.endStr);
        },

        eventClick: (info) => openModal(true, info.event),
        eventDrop: () => saveEvents(),
        eventResize: () => saveEvents(),

        eventMouseEnter: function(info) {
            const tooltip = document.getElementById('hoverTooltip');
            const props = info.event.extendedProps;
            let staffHTML = '<span style="color:#94a3b8; font-style:italic;">No staff assigned</span>';
            if (props.assigned && props.assigned.length > 0) {
                staffHTML = props.assigned.map(name => `<div style="margin-bottom:2px;">• ${name}</div>`).join('');
            }
            tooltip.innerHTML = `
                <div style="margin-bottom:5px;">
                    <strong style="color:#fbbf24; font-size:1rem;">${info.event.title}</strong>
                    <div style="font-size:0.7rem; text-transform:uppercase; color:#cbd5e1; letter-spacing:1px; margin-top:2px;">${props.type}</div>
                </div>
                <hr style="border:0; border-top:1px solid rgba(255,255,255,0.2); margin:5px 0;">
                <div style="font-size:0.8rem; color:white;">${staffHTML}</div>
            `;
            tooltip.style.display = 'block';
            tooltip.style.left = (info.jsEvent.pageX + 15) + 'px';
            tooltip.style.top = (info.jsEvent.pageY + 15) + 'px';
        },
        eventMouseLeave: () => { document.getElementById('hoverTooltip').style.display = 'none'; }
    });
    calendar.render();
    renderStaffList();
}

// --- LOCAL STORAGE ---
function saveEvents() {
    const events = calendar.getEvents().map(e => ({
        id: e.id, title: e.title, start: e.startStr, end: e.endStr,
        backgroundColor: e.backgroundColor, classNames: e.classNames, extendedProps: e.extendedProps
    }));
    localStorage.setItem('ttb_events_final', JSON.stringify(events));
}

function loadEvents() {
    const stored = localStorage.getItem('ttb_events_final');
    return stored ? JSON.parse(stored) : [];
}

// --- MODAL ---
function renderStaffList() {
    const container = document.getElementById('staffList');
    container.innerHTML = staffData.map(staff => `
        <label class="staff-item">
            <input type="checkbox" value="${staff.name}">
            <span style="font-size:0.7rem; background:#e2e8f0; padding:2px 4px; border-radius:3px;">${staff.role}</span> ${staff.name}
        </label>
    `).join('');
}

function openModal(isEdit, event = null, startStr = null, endStr = null) {
    document.getElementById('taskModal').classList.add('active');
    const btnDelete = document.getElementById('btnDelete');
    const btnSave = document.querySelector('.btn-save');
    const formInputs = document.querySelectorAll('#taskForm input, #taskForm select, #taskForm textarea');

    document.getElementById('taskForm').reset();
    document.querySelectorAll('#staffList input').forEach(i => i.checked = false);

    if (isEdit) {
        currentEventId = event.id;
        document.getElementById('taskTitle').value = event.title;
        document.getElementById('taskStart').value = event.startStr.split('T')[0];
        document.getElementById('taskEnd').value = event.endStr ? event.endStr.split('T')[0] : event.startStr.split('T')[0];
        document.getElementById('taskType').value = event.extendedProps.type;
        document.getElementById('taskDesc').value = event.extendedProps.desc || '';
        document.getElementById('taskPriority').value = event.extendedProps.priority || 'normal';
        (event.extendedProps.assigned || []).forEach(name => {
            const cb = document.querySelector(`input[value="${name}"]`);
            if(cb) cb.checked = true;
        });
    } else {
        currentEventId = null;
        document.getElementById('taskStart').value = startStr;
        let calcEnd = endStr; if(!calcEnd) calcEnd = startStr; 
        document.getElementById('taskEnd').value = calcEnd;
    }

    if (userRole === 'staff') {
        formInputs.forEach(input => input.disabled = true);
        btnSave.style.display = 'none';
        btnDelete.style.display = 'none';
        document.querySelector('.modal-header h2').innerText = "View Task (Read Only)";
    } else {
        formInputs.forEach(input => input.disabled = false);
        btnSave.style.display = 'block';
        if(isEdit) btnDelete.classList.remove('hidden');
        else btnDelete.classList.add('hidden');
        document.querySelector('.modal-header h2').innerText = isEdit ? "Edit Task" : "New Task";
    }
}

function closeModal() { document.getElementById('taskModal').classList.remove('active'); }

// --- SAVE ---
document.getElementById('taskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if(userRole !== 'admin') return;

    const title = document.getElementById('taskTitle').value;
    const start = document.getElementById('taskStart').value;
    const end = document.getElementById('taskEnd').value;
    const type = document.getElementById('taskType').value;
    const desc = document.getElementById('taskDesc').value;
    const priority = document.getElementById('taskPriority').value;
    const assigned = [];
    document.querySelectorAll('#staffList input:checked').forEach(cb => assigned.push(cb.value));

    const colors = { layout: '#9333ea', article: '#16a34a', photo: '#d97706', video: '#dc2626', art: '#db2777' };
    const classNames = priority === 'high' ? ['priority-high'] : [];

    if (currentEventId) {
        const event = calendar.getEventById(currentEventId);
        event.setProp('title', title); event.setProp('backgroundColor', colors[type]);
        event.setStart(start); event.setEnd(end);
        event.setProp('classNames', classNames); event.setExtendedProp('type', type);
        event.setExtendedProp('desc', desc); event.setExtendedProp('priority', priority);
        event.setExtendedProp('assigned', assigned);
    } else {
        calendar.addEvent({
            id: Date.now().toString(), title: title, start: start, end: end,
            backgroundColor: colors[type], classNames: classNames, extendedProps: { type, desc, priority, assigned }
        });
    }
    saveEvents(); closeModal();
});

// --- DELETE ---
document.getElementById('btnDelete').addEventListener('click', () => {
    if(userRole !== 'admin') return;
    if(confirm("Delete this task?")) {
        const event = calendar.getEventById(currentEventId);
        lastDeletedEvent = {
            id: event.id, title: event.title, start: event.startStr, end: event.endStr,
            backgroundColor: event.backgroundColor, classNames: event.classNames, extendedProps: event.extendedProps
        };
        event.remove(); saveEvents(); closeModal();
        const toast = document.getElementById('undoToast');
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 5000);
    }
});

function undoDelete() {
    if(lastDeletedEvent && userRole === 'admin') {
        calendar.addEvent(lastDeletedEvent);
        saveEvents();
        document.getElementById('undoToast').classList.remove('show');
        lastDeletedEvent = null;
    }
}

// --- STATS ---
let chartInstance = null;
function openStats() {
    document.getElementById('statsModal').classList.add('active');
    const counts = {};
    staffData.forEach(s => counts[s.name] = 0);
    calendar.getEvents().forEach(e => {
        (e.extendedProps.assigned || []).forEach(name => { if(counts[name] !== undefined) counts[name]++; });
    });
    const sorted = Object.entries(counts).sort((a,b) => b[1] - a[1]).slice(0, 10);
    
    const ctx = document.getElementById('workloadChart').getContext('2d');
    if(chartInstance) chartInstance.destroy();
    
    chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sorted.map(i => i[0].split(' ')[0]),
            datasets: [{ label: 'Tasks', data: sorted.map(i => i[1]), backgroundColor: '#782124', borderRadius: 4 }]
        },
        options: {
            responsive: true,
            scales: { y: { beginAtZero: true } },
            plugins: { legend: { display: false } }
        }
    });
}
function closeStats() { document.getElementById('statsModal').classList.remove('active'); }
function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); }
function toggleFilter(type) {
    const cb = document.getElementById(`filter-${type}`);
    calendar.getEvents().forEach(event => {
        if(event.extendedProps.type === type) event.setProp('display', cb.checked ? 'auto' : 'none');
    });
}

// --- SECURITY: PREVENT INSPECT ---
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('keydown', e => {
    if(e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I') || (e.ctrlKey && e.key === 'U')) {
        e.preventDefault(); return false;
    }
});