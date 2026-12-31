// Grade points on a 10-point scale
const GRADES = {
    "O": 10,
    "A+": 9,
    "A": 8,
    "B+": 7,
    "B": 6,
    "C": 5,
    "RA (Fail)": 0
};

const $ = (id) => document.getElementById(id);


// Display result or error
function show(id, message, isError = false) {
    $(id).textContent = message;
    $(id).classList.toggle("error", isError);
}


// Create input row
function addRow(containerId, fieldsHtml, resultId) {
    const row = document.createElement("div");

    row.className = "row";

    row.innerHTML = fieldsHtml +
        '<button class="remove" aria-label="Remove">×</button>';

    row.querySelector(".remove").addEventListener("click", () => {
        row.remove();
        show(resultId, "");
    });

    $(containerId).appendChild(row);
}


// Add Subject
function addSubject() {

    const options = Object.keys(GRADES)
        .map((g) => `<option>${g}</option>`)
        .join("");

    addRow(
        "subjects",
        '<input type="number" class="credit" placeholder="Credits" min="1" max="10">' +
        `<select class="grade" aria-label="Grade">${options}</select>`,
        "gpaResult"
    );
}


// Add Semester
function addSemester() {

    addRow(
        "semesters",

        '<input type="number" class="sgpa" placeholder="Semester GPA" min="0" max="10" step="0.01">' +

        '<input type="number" class="semCredit" placeholder="Total credits" min="1">',

        "cgpaResult"
    );
}


// Calculate Weighted Average
function weightedAverage(items) {

    const credits = items.reduce(
        (sum, i) => sum + i.credit, 0
    );

    const points = items.reduce(
        (sum, i) => sum + i.value * i.credit, 0
    );

    return points / credits;
}


// Calculate GPA
function calculateGpa() {

    const items = [
        ...document.querySelectorAll("#subjects .row")
    ].map((row) => ({

        credit: Number(row.querySelector(".credit").value),

        value: GRADES[row.querySelector(".grade").value]

    }));

    if (
        !items.length ||
        items.some((i) => !(i.credit >= 1 && i.credit <= 10))
    ) {

        return show(
            "gpaResult",
            "Enter credits (1 to 10) for every subject.",
            true
        );
    }

    const failed = items.some((i) => i.value === 0);

    show(
        "gpaResult",

        `GPA: ${weightedAverage(items).toFixed(2)}` +

        (failed ? " (arrear in one or more subjects)" : "")
    );
}


// Calculate CGPA
function calculateCgpa() {

    const items = [
        ...document.querySelectorAll("#semesters .row")
    ].map((row) => {

        const gpa = row.querySelector(".sgpa").value;

        return {

            value: gpa === "" ? NaN : Number(gpa),

            credit: Number(row.querySelector(".semCredit").value)

        };

    });

    if (
        !items.length ||
        items.some((i) => !(
            i.value >= 0 &&
            i.value <= 10 &&
            i.credit > 0
        ))
    ) {

        return show(
            "cgpaResult",
            "Enter a GPA (0 to 10) and credits for every semester.",
            true
        );
    }

    const cgpa = weightedAverage(items).toFixed(2);

    show("cgpaResult", `CGPA: ${cgpa}`);

    // Pass CGPA to Percentage Calculator
    $("cgpaInput").value = cgpa;
}


// Convert CGPA into Percentage
function convertCgpa() {

    const text = $("cgpaInput").value;

    const cgpa = Number(text);

    if (text === "" || cgpa < 0 || cgpa > 10) {

        return show(
            "pctResult",
            "Enter a CGPA between 0 and 10.",
            true
        );
    }

    show(
        "pctResult",

        `Percentage: ${(cgpa * Number($("factor").value)).toFixed(2)}%`
    );
}


// Calculate Marks Percentage
function marksPercentage() {

    const text = $("obtained").value;

    const got = Number(text);

    const max = Number($("maximum").value);

    if (text === "" || max <= 0 || got < 0 || got > max) {

        return show(
            "marksResult",
            "Marks must be between 0 and the maximum marks.",
            true
        );
    }

    show(
        "marksResult",

        `Percentage: ${((got / max) * 100).toFixed(2)}%`
    );
}


// Tab Switching
document.querySelectorAll(".tab").forEach((tab) => {

    tab.addEventListener("click", () => {

        document.querySelectorAll(".tab, .panel")
            .forEach((el) => el.classList.remove("active"));

        tab.classList.add("active");

        $(tab.dataset.tab).classList.add("active");

    });

});


// Button Events
$("addSubject").addEventListener("click", addSubject);

$("addSemester").addEventListener("click", addSemester);

$("calcGpa").addEventListener("click", calculateGpa);

$("calcCgpa").addEventListener("click", calculateCgpa);

$("calcPct").addEventListener("click", convertCgpa);

$("calcMarks").addEventListener("click", marksPercentage);


// Start with three subject rows and two semester rows
for (let i = 0; i < 3; i++) {
    addSubject();
}

for (let i = 0; i < 2; i++) {
    addSemester();
}