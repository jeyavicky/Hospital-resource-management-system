from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
import random

app = Flask(__name__)
CORS(app)

DATABASE = "database.db"

# ----------------------------
# DATABASE CONNECTION
# ----------------------------
def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

# ----------------------------
# CONDITION TO DEPARTMENT MAPPING
# ----------------------------
condition_to_department = {
    "Heart Attack": "Cardiology",
    "Fever": "General Medicine",
    "Accident": "Emergency",
    "Critical": "ICU",
    "ENT Issue": "ENT",
    "Neurology Case": "Neurology",
    "Skin Problem": "Dermatology",
    "Dental Pain": "Dental",
    "Child Checkup": "Pediatrics",
    "Fracture": "Orthopedics"
}

# ----------------------------
# INITIALIZE DATABASE
# ----------------------------
def init_db():
    conn = get_db()
    cursor = conn.cursor()

    # PATIENTS
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS patients(
        patient_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        age INTEGER,
        gender TEXT,
        condition TEXT,
        priority TEXT
    )
    """)

    # BEDS
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS beds(
        bed_id INTEGER PRIMARY KEY AUTOINCREMENT,
        bed_type TEXT,
        status TEXT
    )
    """)

    # ADMISSIONS
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS admissions(
        admission_id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER,
        bed_id INTEGER,
        doctor_id INTEGER,
        nurse_id INTEGER,
        equipment_id INTEGER,
        status TEXT
    )
    """)

    # STAFF
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS staff(
        staff_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        role TEXT,
        department TEXT,
        status TEXT
    )
    """)

    # EQUIPMENT
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS equipment(
        equip_id INTEGER PRIMARY KEY AUTOINCREMENT,
        equip_name TEXT,
        status TEXT
    )
    """)

    # INSERT BEDS IF EMPTY
    if cursor.execute("SELECT COUNT(*) FROM beds").fetchone()[0] == 0:
        beds = [("ICU", "Available") for _ in range(10)] + [("General", "Available") for _ in range(20)]
        cursor.executemany("INSERT INTO beds (bed_type, status) VALUES (?, ?)", beds)

    # INSERT STAFF IF EMPTY
    if cursor.execute("SELECT COUNT(*) FROM staff").fetchone()[0] == 0:
        staff_members = [
            # Doctors
            ("Dr Kumar", "Doctor", "ICU", "Available"),
            ("Dr Meena", "Doctor", "Emergency", "Available"),
            ("Dr Ravi", "Doctor", "Cardiology", "Available"),
            ("Dr Arjun", "Doctor", "General Medicine", "Available"),
            ("Dr Sahana", "Doctor", "ENT", "Available"),
            ("Dr Nikhil", "Doctor", "Neurology", "Available"),
            ("Dr Priya", "Doctor", "Dermatology", "Available"),
            ("Dr Deepak", "Doctor", "Dental", "Available"),
            ("Dr Kavya", "Doctor", "Pediatrics", "Available"),
            ("Dr Arav", "Doctor", "Orthopedics", "Available"),

            # Nurses
            ("Nurse Priya", "Nurse", "ICU", "Available"),
            ("Nurse Rahul", "Nurse", "ICU", "Available"),
            ("Nurse Anitha", "Nurse", "General Medicine", "Available"),
            ("Nurse Kavya", "Nurse", "General Medicine", "Available"),
            ("Nurse Deepa", "Nurse", "Emergency", "Available"),
            ("Nurse Sanjay", "Nurse", "Emergency", "Available"),
            ("Nurse Aisha", "Nurse", "Cardiology", "Available"),
            ("Nurse Ramesh", "Nurse", "Dermatology", "Available"),
            ("Nurse Sneha", "Nurse", "ENT", "Available"),
            ("Nurse Varun", "Nurse", "Orthopedics", "Available"),
            ("Nurse PriyaP", "Nurse", "Dental", "Available"),
            ("Nurse KavyaC", "Nurse", "Pediatrics", "Available")
        ]
        cursor.executemany(
            "INSERT INTO staff (name, role, department, status) VALUES (?, ?, ?, ?)",
            staff_members
        )

    # INSERT EQUIPMENT IF EMPTY
    if cursor.execute("SELECT COUNT(*) FROM equipment").fetchone()[0] == 0:
        equipment = [
            ("Ventilator", "Available"),
            ("Ventilator", "Available"),
            ("Ventilator", "Available"),
            ("Ventilator", "Available"),
            ("ECG Monitor", "Available"),
            ("ECG Monitor", "Available"),
            ("ECG Monitor", "Available"),
            ("Oxygen Cylinder", "Available"),
            ("Oxygen Cylinder", "Available"),
            ("Oxygen Cylinder", "Available"),
            ("Oxygen Cylinder", "Available"),
            ("Oxygen Cylinder", "Available"),
            ("Dental Chair", "Available"),
            ("X-Ray Machine", "Available")
        ]
        cursor.executemany("INSERT INTO equipment (equip_name, status) VALUES (?, ?)", equipment)

    conn.commit()
    conn.close()

# ----------------------------
# PATIENT APIs
# ----------------------------
@app.route("/patients", methods=["POST"])
def add_patient():
    data = request.json
    conn = get_db()
    cursor = conn.cursor()

    # Validation for empty fields
    required_fields = ["name", "age", "gender", "condition", "priority"]
    for field in required_fields:
        if not data.get(field):
            return {"message": f"Field '{field}' is required"}, 400

    cursor.execute(
        "INSERT INTO patients (name, age, gender, condition, priority) VALUES (?,?,?,?,?)",
        (data["name"], data["age"], data["gender"], data["condition"], data["priority"])
    )
    conn.commit()
    conn.close()
    return {"message": "Patient added successfully"}

@app.route("/patients", methods=["GET"])
def get_patients():
    conn = get_db()
    patients = conn.execute("SELECT * FROM patients").fetchall()
    conn.close()
    return jsonify([dict(row) for row in patients])

# ----------------------------
# ADD STAFF API
# ----------------------------
@app.route("/staff", methods=["POST"])
def add_staff():
    data = request.json
    conn = get_db()
    cursor = conn.cursor()

    # Required fields
    required_fields = ["name", "role", "department"]
    for field in required_fields:
        if not data.get(field):
            return {"message": f"Field '{field}' is required"}, 400

    # Validate role
    if data["role"] not in ["Doctor", "Nurse"]:
        return {"message": "Role must be either 'Doctor' or 'Nurse'"}, 400

    # Insert staff with default status "Available"
    cursor.execute(
        "INSERT INTO staff (name, role, department, status) VALUES (?, ?, ?, ?)",
        (data["name"], data["role"], data["department"], "Available")
    )
    conn.commit()
    staff_id = cursor.lastrowid
    conn.close()

    return {"message": f"Staff added successfully", "staff_id": staff_id}

# ----------------------------
# RESOURCE APIs
# ----------------------------
@app.route("/beds", methods=["GET"])
def get_beds():
    conn = get_db()
    beds = conn.execute("SELECT * FROM beds").fetchall()
    conn.close()
    return jsonify([dict(row) for row in beds])

@app.route("/staff", methods=["GET"])
def get_staff():
    conn = get_db()
    staff = conn.execute("SELECT * FROM staff").fetchall()
    conn.close()
    return jsonify([dict(row) for row in staff])

@app.route("/equipment", methods=["GET"])
def get_equipment():
    conn = get_db()
    equipment = conn.execute("SELECT * FROM equipment").fetchall()
    conn.close()
    return jsonify([dict(row) for row in equipment])

@app.route("/admissions", methods=["GET"])
def get_admissions():
    conn = get_db()
    admissions = conn.execute("SELECT * FROM admissions").fetchall()
    conn.close()
    return jsonify([dict(row) for row in admissions])

# ----------------------------
# DASHBOARD SUMMARY
# ----------------------------
@app.route("/dashboard", methods=["GET"])
def dashboard():
    conn = get_db()
    cursor = conn.cursor()
    total_beds = cursor.execute("SELECT COUNT(*) FROM beds").fetchone()[0]
    available_beds = cursor.execute("SELECT COUNT(*) FROM beds WHERE status='Available'").fetchone()[0]
    total_staff = cursor.execute("SELECT COUNT(*) FROM staff").fetchone()[0]
    available_staff = cursor.execute("SELECT COUNT(*) FROM staff WHERE status='Available'").fetchone()[0]
    total_equipment = cursor.execute("SELECT COUNT(*) FROM equipment").fetchone()[0]
    available_equipment = cursor.execute("SELECT COUNT(*) FROM equipment WHERE status='Available'").fetchone()[0]
    conn.close()
    return jsonify({
        "total_beds": total_beds,
        "available_beds": available_beds,
        "total_staff": total_staff,
        "available_staff": available_staff,
        "total_equipment": total_equipment,
        "available_equipment": available_equipment
    })

# ----------------------------
# ADMIT PATIENT (FULL AUTO)
# ----------------------------
@app.route("/admit", methods=["POST"])
def admit_patient():
    data = request.json
    patient_id = data["patient_id"]
    conn = get_db()
    cursor = conn.cursor()

    patient = cursor.execute("SELECT condition, priority FROM patients WHERE patient_id=?", (patient_id,)).fetchone()
    if not patient:
        return {"message": "Patient not found"}

    patient_condition = patient["condition"]
    priority = patient["priority"]
    bed_type = "ICU" if priority == "High" else "General"

    # Bed allocation
    bed = cursor.execute(
        "SELECT bed_id FROM beds WHERE bed_type=? AND status='Available' LIMIT 1", (bed_type,)
    ).fetchone()
    if not bed:
        return {"message": f"No {bed_type} beds available"}
    bed_id = bed["bed_id"]

    # Department based on condition
    dept = condition_to_department.get(patient_condition, "General Medicine")

    # Doctor allocation
    doctor = cursor.execute(
        "SELECT staff_id FROM staff WHERE role='Doctor' AND department=? AND status='Available' LIMIT 1", (dept,)
    ).fetchone()
    if not doctor:
        doctor = cursor.execute(
            "SELECT staff_id FROM staff WHERE role='Doctor' AND status='Available' LIMIT 1"
        ).fetchone()
    doctor_id = doctor["staff_id"] if doctor else None

    # Nurse allocation strictly by department
    nurse = cursor.execute(
        "SELECT staff_id FROM staff WHERE role='Nurse' AND department=? AND status='Available' LIMIT 1", (dept,)
    ).fetchone()
    nurse_id = nurse["staff_id"] if nurse else None

    # Equipment allocation
    if bed_type == "ICU":
        equip = cursor.execute(
            "SELECT equip_id FROM equipment WHERE equip_name='Ventilator' AND status='Available' LIMIT 1"
        ).fetchone()
    elif dept == "Dental":
        equip = cursor.execute(
            "SELECT equip_id FROM equipment WHERE equip_name='Dental Chair' AND status='Available' LIMIT 1"
        ).fetchone()
    elif dept == "Orthopedics":
        equip = cursor.execute(
            "SELECT equip_id FROM equipment WHERE equip_name='X-Ray Machine' AND status='Available' LIMIT 1"
        ).fetchone()
    else:
        equip = None
    equip_id = equip["equip_id"] if equip else None

    # Update statuses
    cursor.execute("UPDATE beds SET status='Occupied' WHERE bed_id=?", (bed_id,))
    if doctor_id:
        cursor.execute("UPDATE staff SET status='Busy' WHERE staff_id=?", (doctor_id,))
    if nurse_id:
        cursor.execute("UPDATE staff SET status='Busy' WHERE staff_id=?", (nurse_id,))
    if equip_id:
        cursor.execute("UPDATE equipment SET status='In Use' WHERE equip_id=?", (equip_id,))

    # Create admission record
    cursor.execute(
        "INSERT INTO admissions (patient_id, bed_id, doctor_id, nurse_id, equipment_id, status) VALUES (?,?,?,?,?,?)",
        (patient_id, bed_id, doctor_id, nurse_id, equip_id, "Active")
    )

    conn.commit()
    conn.close()
    return {
        "message": "Patient admitted successfully",
        "bed_id": bed_id,
        "doctor_id": doctor_id,
        "nurse_id": nurse_id,
        "equipment_id": equip_id,
        "bed_type": bed_type
    }

# ----------------------------
# ALERTS
# ----------------------------
@app.route("/alerts", methods=["GET"])
def alerts():
    conn = get_db()
    cursor = conn.cursor()
    alerts = []

    icu_available = cursor.execute("SELECT COUNT(*) FROM beds WHERE bed_type='ICU' AND status='Available'").fetchone()[0]
    if icu_available <= 2:
        alerts.append("⚠ ICU beds running low")

    general_available = cursor.execute("SELECT COUNT(*) FROM beds WHERE bed_type='General' AND status='Available'").fetchone()[0]
    if general_available <= 5:
        alerts.append("⚠ General beds running low")

    ventilator_available = cursor.execute("SELECT COUNT(*) FROM equipment WHERE equip_name='Ventilator' AND status='Available'").fetchone()[0]
    if ventilator_available <= 1:
        alerts.append("⚠ Ventilators critically low")

    available_staff = cursor.execute("SELECT COUNT(*) FROM staff WHERE status='Available'").fetchone()[0]
    if available_staff <= 2:
        alerts.append("⚠ Staff running low")

    conn.close()
    return jsonify(alerts)

@app.route("/simulate", methods=["POST"])
def simulate_emergency():
    conn = get_db()
    cursor = conn.cursor()

    # Sample emergency patients
    emergency_conditions = ["Heart Attack", "Accident", "Critical", "Fracture", "Fever"]
    names = ["Alex", "Priya", "Rohan", "Sahana", "Kavya", "Arjun", "Deepa", "Ramesh", "Nikhil", "Meena"]

    num_patients = random.randint(1, 5)  # generate 1-5 patients
    new_patient_ids = []

    for _ in range(num_patients):
        name = random.choice(names)
        age = random.randint(1, 80)
        gender = random.choice(["Male", "Female"])
        condition = random.choice(emergency_conditions)
        priority = "High" if condition in ["Heart Attack", "Accident", "Critical"] else "Medium"

        # Insert patient
        cursor.execute(
            "INSERT INTO patients (name, age, gender, condition, priority) VALUES (?,?,?,?,?)",
            (name, age, gender, condition, priority)
        )
        patient_id = cursor.lastrowid
        new_patient_ids.append(patient_id)

        # Auto-admit using your existing logic
        cursor.execute("SELECT condition, priority FROM patients WHERE patient_id=?", (patient_id,))
        patient = cursor.fetchone()
        # Reuse your admit logic
        admit_data = {"patient_id": patient_id}
        # call your admit_patient logic internally
        # simplest: replicate admit logic here
        patient_condition = patient["condition"]
        priority = patient["priority"]
        bed_type = "ICU" if priority == "High" else "General"

        bed = cursor.execute("SELECT bed_id FROM beds WHERE bed_type=? AND status='Available' LIMIT 1", (bed_type,)).fetchone()
        if not bed:
            continue  # skip if no bed
        bed_id = bed["bed_id"]

        dept = condition_to_department.get(patient_condition, "General Medicine")
        doctor = cursor.execute(
            "SELECT staff_id FROM staff WHERE role='Doctor' AND department=? AND status='Available' LIMIT 1", (dept,)
        ).fetchone()
        doctor_id = doctor["staff_id"] if doctor else None

        nurse = cursor.execute(
            "SELECT staff_id FROM staff WHERE role='Nurse' AND department=? AND status='Available' LIMIT 1", (dept,)
        ).fetchone()
        nurse_id = nurse["staff_id"] if nurse else None

        # Equipment allocation
        if bed_type == "ICU":
            equip = cursor.execute("SELECT equip_id FROM equipment WHERE equip_name='Ventilator' AND status='Available' LIMIT 1").fetchone()
        elif dept == "Dental":
            equip = cursor.execute("SELECT equip_id FROM equipment WHERE equip_name='Dental Chair' AND status='Available' LIMIT 1").fetchone()
        elif dept == "Orthopedics":
            equip = cursor.execute("SELECT equip_id FROM equipment WHERE equip_name='X-Ray Machine' AND status='Available' LIMIT 1").fetchone()
        else:
            equip = None
        equip_id = equip["equip_id"] if equip else None

        # Update statuses
        cursor.execute("UPDATE beds SET status='Occupied' WHERE bed_id=?", (bed_id,))
        if doctor_id:
            cursor.execute("UPDATE staff SET status='Busy' WHERE staff_id=?", (doctor_id,))
        if nurse_id:
            cursor.execute("UPDATE staff SET status='Busy' WHERE staff_id=?", (nurse_id,))
        if equip_id:
            cursor.execute("UPDATE equipment SET status='In Use' WHERE equip_id=?", (equip_id,))

        # Create admission record
        cursor.execute(
            "INSERT INTO admissions (patient_id, bed_id, doctor_id, nurse_id, equipment_id, status) VALUES (?,?,?,?,?,?)",
            (patient_id, bed_id, doctor_id, nurse_id, equip_id, "Active")
        )

    conn.commit()
    conn.close()
    return {"message": f"Simulated {len(new_patient_ids)} emergency patient(s)", "patient_ids": new_patient_ids}

# ----------------------------
# RUN SERVER
# ----------------------------
if __name__ == "__main__":
    init_db()
    app.run(debug=True)