var seats = [];
var currentLayout = "grid";
var draggedSeat = null;
var draggedIndex = null;

/* LOGIN */
function login() {
  var user = document.getElementById("username").value;
  var pass = document.getElementById("password").value;

  if (user === "mrdiego@tip.edu.ph" && pass === "1234") {
    localStorage.setItem("user", user);
    window.location.href = "dashboard.html";
  } else {
    alert("Invalid login");
  }
}

function logout() {
  localStorage.clear();
  window.location.href = "index.html";
}

/* DASHBOARD */
function createClassroom() {
  var name = document.getElementById("className").value;
  if (!name.trim()) return;

  var classes = JSON.parse(localStorage.getItem("classes")) || [];
  classes.push({ name: name, seats: [] });
  localStorage.setItem("classes", JSON.stringify(classes));
  document.getElementById("className").value = "";
  loadClasses();
}

function loadClasses() {
  var list = document.getElementById("classList");
  if (!list) return;

  list.innerHTML = "";
  var classes = JSON.parse(localStorage.getItem("classes")) || [];

  classes.forEach(function (c, i) {
    var div = document.createElement("div");
    div.className = "class-item";

    var title = document.createElement("strong");
    title.innerText = c.name;

    var openBtn = document.createElement("button");
    openBtn.innerText = "Open";
    openBtn.className = "btn-primary";
    openBtn.onclick = function () { openClass(i); };

    var deleteBtn = document.createElement("button");
    deleteBtn.innerText = "Delete";
    deleteBtn.className = "btn-danger";
    deleteBtn.onclick = function () { deleteClassroom(i); };

    div.appendChild(title);
    div.appendChild(openBtn);
    div.appendChild(deleteBtn);
    list.appendChild(div);
  });
}

function openClass(i) {
  localStorage.setItem("currentClass", i);
  window.location.href = "classroom.html";
}

function deleteClassroom(i) {
  var classes = JSON.parse(localStorage.getItem("classes")) || [];
  classes.splice(i, 1);
  localStorage.setItem("classes", JSON.stringify(classes));
  loadClasses();
}

/* SEATS */
function generateSeats() {
  // Keep existing seat data with student names
  var existingSeats = seats.length > 0 ? seats : [];
  
  seats = [];
  for (var i = 0; i < 30; i++) {
    if (existingSeats[i]) {
      seats.push({ student: existingSeats[i].student, attendance: existingSeats[i].attendance });
    } else {
      seats.push({ student: "", attendance: "" });
    }
  }
  renderSeats();
}

function generateSeatsWithCount() {
  var seatCount = parseInt(document.getElementById("seatCount").value);
  var customCount = document.getElementById("customSeats").value;
  
  if (customCount && customCount.trim()) {
    seatCount = parseInt(customCount);
  }
  
  if (seatCount < 1 || seatCount > 100) {
    alert("Please select between 1 and 100 seats");
    return;
  }
  
  // Keep existing seat data with student names
  var existingSeats = seats.length > 0 ? seats : [];
  
  seats = [];
  for (var i = 0; i < seatCount; i++) {
    if (existingSeats[i]) {
      seats.push({ student: existingSeats[i].student, attendance: existingSeats[i].attendance });
    } else {
      seats.push({ student: "", attendance: "" });
    }
  }
  renderSeats();
}

function randomizeSeats() {
  seats.sort(function () { return Math.random() - 0.5; });
  renderSeats();
}

function sortSeatsAlphabetically() {
  var filledSeats = seats.filter(function(s) { return s.student.trim() !== ""; });
  var emptySeats = seats.filter(function(s) { return s.student.trim() === ""; });

  filledSeats.sort(function(a, b) {
    return a.student.trim().toLowerCase().localeCompare(b.student.trim().toLowerCase());
  });

  seats = filledSeats.concat(emptySeats);
  renderSeats();
}

function changeLayout() {
  currentLayout = document.getElementById("layout").value;
  renderSeats();
}

/* CREATE SEAT DIV */
function createSeatDiv(seat, index) {
  var seatDiv = document.createElement("div");
  seatDiv.className = "seat";
  seatDiv.draggable = true;
  seatDiv.dataset.index = index;

  if (seat.attendance === "Present") seatDiv.classList.add("present-color");
  else if (seat.attendance === "Late") seatDiv.classList.add("late-color");
  else if (seat.attendance === "Absent") seatDiv.classList.add("absent-color");

  var nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.className = "student-name";
  nameInput.placeholder = "Name";
  nameInput.value = seat.student;
  nameInput.onchange = function () {
    seat.student = this.value;
    updateCounters();
    updateStudentList();
  };

  var attendanceSelect = document.createElement("select");
  attendanceSelect.className = "attendance-select";
  attendanceSelect.innerHTML = `
    <option value="">Select</option>
    <option value="Present">Present</option>
    <option value="Late">Late</option>
    <option value="Absent">Absent</option>
  `;
  attendanceSelect.value = seat.attendance;
  attendanceSelect.onchange = function () {
    seat.attendance = this.value;
    seatDiv.classList.remove("present-color", "late-color", "absent-color");
    if (this.value === "Present") seatDiv.classList.add("present-color");
    else if (this.value === "Late") seatDiv.classList.add("late-color");
    else if (this.value === "Absent") seatDiv.classList.add("absent-color");
    updateCounters();
  };

  var historyBtn = document.createElement("button");
  historyBtn.type = "button";
  historyBtn.className = "history-btn";
  historyBtn.innerText = "View History";
  historyBtn.onclick = function (e) {
    e.preventDefault();
    if (seat.student.trim()) {
      showHistory(seat.student);
    } else {
      alert("Enter student name first");
    }
  };

  seatDiv.appendChild(nameInput);
  seatDiv.appendChild(attendanceSelect);
  seatDiv.appendChild(historyBtn);

  seatDiv.addEventListener("dragstart", function (e) {
    draggedSeat = this;
    draggedIndex = index;
    this.style.opacity = "0.5";
  });

  seatDiv.addEventListener("dragend", function (e) {
    this.style.opacity = "1";
  });

  seatDiv.addEventListener("dragover", function (e) {
    e.preventDefault();
    this.style.background = "rgba(255, 255, 255, 0.3)";
  });

  seatDiv.addEventListener("dragleave", function (e) {
    this.style.background = "";
  });

  seatDiv.addEventListener("drop", function (e) {
    e.preventDefault();
    var targetIndex = parseInt(this.dataset.index);
    if (draggedIndex !== targetIndex) {
      var temp = seats[draggedIndex];
      seats[draggedIndex] = seats[targetIndex];
      seats[targetIndex] = temp;
      renderSeats();
    }
    this.style.background = "";
  });

  return seatDiv;
}

/* RENDER SEATS */
function renderSeats() {
  var area = document.getElementById("seatingArea");
  if (!area) return;

  area.innerHTML = "";
  area.className = "seating-area layout-" + currentLayout;

  if (currentLayout === "circle") {
    renderCircleLayout(area);
  } else if (currentLayout === "u-shape") {
    renderUShapeLayout(area);
  } else {
    seats.forEach(function (seat, index) {
      area.appendChild(createSeatDiv(seat, index));
    });
  }

  updateCounters();
  updateStudentList();
}

/* RENDER CIRCLE LAYOUT */
function renderCircleLayout(area) {
  var container = document.createElement("div");
  container.className = "circle-container";
  
  var numSeats = seats.length;
  var radius = 250;
  var centerX = 325;
  var centerY = 325;
  var angleSlice = (2 * Math.PI) / numSeats;

  seats.forEach(function (seat, index) {
    var angle = angleSlice * index - (Math.PI / 2);
    var x = centerX + radius * Math.cos(angle);
    var y = centerY + radius * Math.sin(angle);

    var seatDiv = createSeatDiv(seat, index);
    seatDiv.classList.add("circle-seat");
    seatDiv.style.left = x + "px";
    seatDiv.style.top = y + "px";

    container.appendChild(seatDiv);
  });

  area.appendChild(container);
}

/* RENDER U-SHAPE LAYOUT */
function renderUShapeLayout(area) {
  var totalSeats = seats.length;
  var topSeats = 6;
  var bottomSeats = 6;
  var seatIndex = 0;

  // Top row
  var topRow = document.createElement("div");
  topRow.className = "u-shape-row";
  for (var i = 0; i < topSeats && seatIndex < totalSeats; i++) {
    topRow.appendChild(createSeatDiv(seats[seatIndex], seatIndex));
    seatIndex++;
  }
  area.appendChild(topRow);

  // Middle rows (left and right only)
  var remainingSeats = totalSeats - topSeats - bottomSeats;
  for (var row = 0; row < remainingSeats; row++) {
    var middleRow = document.createElement("div");
    middleRow.className = "u-shape-row middle-row";

    if (row % 2 === 0 && seatIndex < totalSeats) {
      middleRow.appendChild(createSeatDiv(seats[seatIndex], seatIndex));
      seatIndex++;
    }

    if (row % 2 === 1 && seatIndex < totalSeats) {
      middleRow.appendChild(createSeatDiv(seats[seatIndex], seatIndex));
      seatIndex++;
    }

    area.appendChild(middleRow);
  }

  // Bottom row
  var bottomRow = document.createElement("div");
  bottomRow.className = "u-shape-row";
  for (var i = 0; i < bottomSeats && seatIndex < totalSeats; i++) {
    bottomRow.appendChild(createSeatDiv(seats[seatIndex], seatIndex));
    seatIndex++;
  }
  area.appendChild(bottomRow);

  // Extra rows if more seats
  while (seatIndex < totalSeats) {
    var extraRow = document.createElement("div");
    extraRow.className = "u-shape-row";
    for (var i = 0; i < 6 && seatIndex < totalSeats; i++) {
      extraRow.appendChild(createSeatDiv(seats[seatIndex], seatIndex));
      seatIndex++;
    }
    area.appendChild(extraRow);
  }
}

/* UPDATE COUNTERS */
function updateCounters() {
  var present = 0, late = 0, absent = 0;

  seats.forEach(function (s) {
    if (s.attendance === "Present") present++;
    else if (s.attendance === "Late") late++;
    else if (s.attendance === "Absent") absent++;
  });

  document.getElementById("presentCount").innerText = "Present: " + present;
  document.getElementById("lateCount").innerText = "Late: " + late;
  document.getElementById("absentCount").innerText = "Absent: " + absent;
}

/* UPDATE STUDENT LIST */
function updateStudentList() {
  var studentList = document.getElementById("studentList");
  if (!studentList) return;

  var students = [];
  seats.forEach(function (s) {
    if (s.student.trim()) {
      students.push(s.student.trim());
    }
  });

  studentList.innerHTML = "";

  if (students.length === 0) {
    studentList.innerHTML = "<p style='text-align:center; color:rgba(255,255,255,0.6);'>No students added yet</p>";
    return;
  }

  var title = document.createElement("h3");
  title.innerText = "Students (" + students.length + ")";
  title.style.marginTop = "0";
  title.style.marginBottom = "15px";
  title.style.fontSize = "16px";
  studentList.appendChild(title);

  var sortBtn = document.createElement("button");
  sortBtn.className = "sort-btn";
  sortBtn.innerText = "📋 Sort A-Z";
  sortBtn.onclick = function() {
    sortSeatsAlphabetically();
  };
  studentList.appendChild(sortBtn);

  var ul = document.createElement("ul");
  ul.className = "student-list-items";

  students.forEach(function (name) {
    var li = document.createElement("li");
    li.className = "student-list-item";
    li.innerText = name;
    ul.appendChild(li);
  });

  studentList.appendChild(ul);
}

/* SAVE CLASSROOM */
function saveClassroom() {
  var classes = JSON.parse(localStorage.getItem("classes")) || [];
  var classIndex = parseInt(localStorage.getItem("currentClass"));
  var className = classes[classIndex].name;
  var today = new Date().toISOString().split("T")[0];

  // Save seats
  classes[classIndex].seats = seats;
  localStorage.setItem("classes", JSON.stringify(classes));

  // Check if history already exists for today
  var history = JSON.parse(localStorage.getItem("history")) || {};

  seats.forEach(function (seat) {
    if (seat.student.trim() && seat.attendance) {
      var studentName = seat.student.trim();

      if (!history[studentName]) {
        history[studentName] = [];
      }

      // Check if record for today already exists for this classroom
      var todayExists = false;
      for (var i = 0; i < history[studentName].length; i++) {
        if (history[studentName][i].date === today && history[studentName][i].classroom === className) {
          // Update existing record instead of creating new one
          history[studentName][i].status = seat.attendance;
          todayExists = true;
          break;
        }
      }

      // Only add if it doesn't exist for today
      if (!todayExists) {
        history[studentName].push({
          date: today,
          status: seat.attendance,
          classroom: className
        });
      }
    }
  });

  localStorage.setItem("history", JSON.stringify(history));
  alert("✓ Attendance Saved!");
}

/* LOAD CLASSROOM */
function loadClassroom() {
  var classes = JSON.parse(localStorage.getItem("classes")) || [];
  var classIndex = parseInt(localStorage.getItem("currentClass"));

  if (classes[classIndex]) {
    document.getElementById("classTitle").innerText = classes[classIndex].name;
    seats = classes[classIndex].seats || [];
    renderSeats();
  }
}

/* SHOW HISTORY MODAL */
function showHistory(studentName) {
  var history = JSON.parse(localStorage.getItem("history")) || {};
  var records = history[studentName] || [];

  var modal = document.getElementById("historyModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "historyModal";
    modal.className = "modal";
    modal.style.display = "flex";
    modal.onclick = function (e) {
      if (e.target === modal) modal.style.display = "none";
    };
    document.body.appendChild(modal);
  }

  var content = `
    <div class="modal-box">
      <span class="close-btn" onclick="document.getElementById('historyModal').style.display='none'">×</span>
      <h2>${studentName} - Attendance History</h2>
      <table class="history-table">
        <tr>
          <th>Date</th>
          <th>Status</th>
          <th>Classroom</th>
        </tr>
  `;

  if (records.length === 0) {
    content += `<tr><td colspan="3" style="text-align:center; padding:20px;">No records yet</td></tr>`;
  } else {
    records.forEach(function (record) {
      var statusClass = "status-" + record.status.toLowerCase();
      content += `
        <tr>
          <td>${record.date}</td>
          <td class="${statusClass}">${record.status}</td>
          <td>${record.classroom}</td>
        </tr>
      `;
    });
  }

  content += `
      </table>
    </div>
  `;

  modal.innerHTML = content;
  modal.style.display = "flex";
}

/* PRINT ATTENDANCE */
function printAttendance() {
  var classes = JSON.parse(localStorage.getItem("classes")) || [];
  var classIndex = parseInt(localStorage.getItem("currentClass"));
  var className = classes[classIndex].name;

  var printWindow = window.open("", "", "width=900,height=600");
  var html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Attendance Report - ${className}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 20px;
          background: white;
          color: black;
        }
        h1 {
          text-align: center;
          color: #333;
        }
        .date-info {
          text-align: center;
          margin-bottom: 20px;
          color: #666;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }
        th, td {
          border: 1px solid #ddd;
          padding: 12px;
          text-align: left;
        }
        th {
          background-color: #667eea;
          color: white;
          font-weight: bold;
        }
        tr:nth-child(even) {
          background-color: #f9f9f9;
        }
        tr:hover {
          background-color: #f0f0f0;
        }
        .present {
          color: #22c55e;
          font-weight: bold;
        }
        .late {
          color: #f59e0b;
          font-weight: bold;
        }
        .absent {
          color: #ef4444;
          font-weight: bold;
        }
        .summary {
          margin-top: 30px;
          padding: 15px;
          background-color: #f5f5f5;
          border-radius: 8px;
        }
        .summary h3 {
          margin-top: 0;
        }
        .summary-item {
          margin: 8px 0;
          font-size: 16px;
        }
        @media print {
          body {
            margin: 0;
          }
        }
      </style>
    </head>
    <body>
      <h1>Attendance Report</h1>
      <div class="date-info">
        <p><strong>Classroom:</strong> ${className}</p>
        <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
      </div>
      <table>
        <tr>
          <th>#</th>
          <th>Student Name</th>
          <th>Attendance Status</th>
        </tr>
  `;

  var present = 0, late = 0, absent = 0, count = 0;

  seats.forEach(function (seat) {
    if (seat.student.trim()) {
      count++;
      var status = seat.attendance || "Not Marked";
      var statusClass = "";

      if (status === "Present") {
        statusClass = "present";
        present++;
      } else if (status === "Late") {
        statusClass = "late";
        late++;
      } else if (status === "Absent") {
        statusClass = "absent";
        absent++;
      }

      html += `
        <tr>
          <td>${count}</td>
          <td>${seat.student}</td>
          <td class="${statusClass}">${status}</td>
        </tr>
      `;
    }
  });

  html += `
      </table>
      <div class="summary">
        <h3>Summary</h3>
        <div class="summary-item"><span class="present">●</span> Present: ${present}</div>
        <div class="summary-item"><span class="late">●</span> Late: ${late}</div>
        <div class="summary-item"><span class="absent">●</span> Absent: ${absent}</div>
        <div class="summary-item"><strong>Total Students:</strong> ${count}</div>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.print();
}

/* INIT */
window.onload = function () {
  loadClasses();
  loadClassroom();
};

function goBack() {
  window.location.href = "dashboard.html";
}