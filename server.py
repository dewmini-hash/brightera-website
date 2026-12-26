"""
Brightera Education Academy — Local Web Server & Excel Admissions Backend
Uses only Python standard library (zero external dependencies).

Features:
- Serves the Brightera website & Student LMS on http://localhost:8000
- POST /api/register  -> Appends student details directly into
  C:/Brightera/assets/files/2027 New Admissions.xlsx (matching row 1 headers:
  Name, Phone Number, Email, Branch, Programme, Message/message)
  and grants instant Student LMS access.
- POST /api/lms-login -> Verifies a student by Phone Number or Email against
  the registered student store and Excel workbook.
- If Excel currently has the .xlsx locked open, safely queues the entry in
  pending_admissions.csv and flushes it automatically on the next closed write.
"""

from __future__ import annotations

import csv
import datetime as dt
import http.server
import json
import mimetypes
import os
import posixpath
import re
import shutil
import tempfile
import threading
import urllib.parse
import zipfile
from pathlib import Path
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape as xml_escape

BASE_DIR = Path(__file__).resolve().parent
FILES_DIR = BASE_DIR / "assets" / "files"
EXCEL_PATH = FILES_DIR / "2027 New Admissions.xlsx"
PENDING_CSV = FILES_DIR / "pending_admissions.csv"
STUDENTS_JSON = FILES_DIR / "lms_students.json"

PORT = int(os.environ.get("BRIGHTERA_PORT", "8000"))
HOST = "127.0.0.1"

FILE_LOCK = threading.Lock()
NS_MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"

# Canonical column keys mapped to normalized header names
HEADER_MAP = {
    "name": "name",
    "full name": "name",
    "student name": "name",
    "student full name": "name",
    "phone number": "phone",
    "phone": "phone",
    "whatsapp": "phone",
    "phone/whatsapp": "phone",
    "phone / whatsapp": "phone",
    "email": "email",
    "email address": "email",
    "date of birth": "dob",
    "dob": "dob",
    "birth date": "dob",
    "birthday": "dob",
    "home address": "address",
    "address": "address",
    "branch": "branch",
    "preferred branch": "branch",
    "preferred branch / mode": "branch",
    "programme": "programme",
    "program": "programme",
    "programme of interest": "programme",
    "message": "message",
    "notes": "message",
    "questions": "message",
}

DEFAULT_HEADERS = [
    "Name",
    "Phone Number",
    "Email",
    "Branch",
    "Programme",
    "message",
    "Date of Birth",
    "Home Address",
]

REQUIRED_NEW_COLUMNS = [
    ("dob", "Date of Birth", 18),
    ("address", "Home Address", 38),
]


def normalize_phone(val: str) -> str:
    return re.sub(r"\D+", "", val or "")


def col_index_to_letter(idx: int) -> str:
    """1-based column index to Excel column letter (1 -> A, 27 -> AA)."""
    out = ""
    n = idx
    while n > 0:
        n, rem = divmod(n - 1, 26)
        out = chr(65 + rem) + out
    return out


def col_letter_to_index(letters: str) -> int:
    idx = 0
    for ch in letters.upper():
        if "A" <= ch <= "Z":
            idx = idx * 26 + (ord(ch) - 64)
    return idx


def parse_cell_ref(ref: str) -> tuple[int, int]:
    m = re.match(r"^([A-Za-z]+)(\d+)$", ref or "")
    if not m:
        return (0, 0)
    return (col_letter_to_index(m.group(1)), int(m.group(2)))


def load_shared_strings(zf: zipfile.ZipFile) -> list[str]:
    if "xl/sharedStrings.xml" not in zf.namelist():
        return []
    raw = zf.read("xl/sharedStrings.xml")
    root = ET.fromstring(raw)
    strings: list[str] = []
    for si in root.findall(f"{{{NS_MAIN}}}si"):
        parts = [t.text or "" for t in si.findall(f".//{{{NS_MAIN}}}t")]
        strings.append("".join(parts))
    return strings


def read_cell_text(cell: ET.Element, shared: list[str]) -> str:
    ctype = cell.attrib.get("t", "")
    if ctype == "s":
        v = cell.find(f"{{{NS_MAIN}}}v")
        if v is not None and v.text is not None:
            idx = int(v.text)
            if 0 <= idx < len(shared):
                return shared[idx]
        return ""
    if ctype == "inlineStr":
        parts = [t.text or "" for t in cell.findall(f".//{{{NS_MAIN}}}t")]
        return "".join(parts)
    v = cell.find(f"{{{NS_MAIN}}}v")
    return (v.text or "") if v is not None else ""


def read_excel_rows(xlsx_path: Path) -> tuple[list[str], list[dict[str, str]]]:
    """Read row-1 headers and existing records safely (copies first if locked)."""
    if not xlsx_path.exists():
        return list(DEFAULT_HEADERS), []
    tmp_copy = None
    try:
        try:
            zf_ctx = zipfile.ZipFile(xlsx_path, "r")
        except PermissionError:
            fd, tmp_name = tempfile.mkstemp(suffix=".xlsx")
            os.close(fd)
            tmp_copy = Path(tmp_name)
            shutil.copy2(xlsx_path, tmp_copy)
            zf_ctx = zipfile.ZipFile(tmp_copy, "r")

        with zf_ctx as zf:
            shared = load_shared_strings(zf)
            sheet_xml = zf.read("xl/worksheets/sheet1.xml")
            root = ET.fromstring(sheet_xml)
            sheet_data = root.find(f"{{{NS_MAIN}}}sheetData")
            if sheet_data is None:
                return list(DEFAULT_HEADERS), []

            headers_by_col: dict[int, str] = {}
            rows: list[dict[str, str]] = []
            for row_el in sheet_data.findall(f"{{{NS_MAIN}}}row"):
                rnum = int(row_el.attrib.get("r", "0"))
                vals: dict[int, str] = {}
                for c in row_el.findall(f"{{{NS_MAIN}}}c"):
                    col_idx, _ = parse_cell_ref(c.attrib.get("r", ""))
                    if col_idx > 0:
                        vals[col_idx] = read_cell_text(c, shared)
                if rnum == 1:
                    headers_by_col = vals
                elif rnum > 1 and any(v.strip() for v in vals.values()):
                    rec: dict[str, str] = {}
                    for col_idx, htext in headers_by_col.items():
                        key = HEADER_MAP.get(htext.strip().lower(), htext.strip().lower())
                        rec[key] = vals.get(col_idx, "")
                    rows.append(rec)

            max_col = max(headers_by_col.keys(), default=len(DEFAULT_HEADERS))
            headers = [headers_by_col.get(i, "") for i in range(1, max_col + 1)]
            return headers, rows
    finally:
        if tmp_copy and tmp_copy.exists():
            try:
                tmp_copy.unlink()
            except OSError:
                pass


def build_inline_cell(ref: str, value: str) -> str:
    safe = xml_escape(value or "", {'"': "&quot;"})
    # Preserve leading/trailing whitespace if present
    preserve = ' xml:space="preserve"' if value and (value[0].isspace() or value[-1].isspace()) else ""
    return f'<c r="{ref}" t="inlineStr"><is><t{preserve}>{safe}</t></is></c>'


def append_records_to_xlsx(xlsx_path: Path, records: list[dict[str, str]]) -> None:
    """
    Append one or more records directly into xl/worksheets/sheet1.xml using
    inlineStr cells so all original Excel styles, column widths, themes, and
    sharedStrings stay 100% intact. Raises PermissionError if Excel has it open.
    """
    if not records:
        return

    with zipfile.ZipFile(xlsx_path, "r") as zf:
        shared = load_shared_strings(zf)
        items = {name: zf.read(name) for name in zf.namelist()}

    sheet_str = items["xl/worksheets/sheet1.xml"].decode("utf-8")
    root = ET.fromstring(sheet_str.encode("utf-8"))
    sheet_data = root.find(f"{{{NS_MAIN}}}sheetData")
    if sheet_data is None:
        raise ValueError("Worksheet sheet1.xml missing <sheetData>.")

    headers_by_col: dict[int, str] = {}
    max_row = 1
    for row_el in sheet_data.findall(f"{{{NS_MAIN}}}row"):
        rnum = int(row_el.attrib.get("r", "0"))
        if rnum > max_row:
            max_row = rnum
        if rnum == 1:
            for c in row_el.findall(f"{{{NS_MAIN}}}c"):
                col_idx, _ = parse_cell_ref(c.attrib.get("r", ""))
                if col_idx > 0:
                    headers_by_col[col_idx] = read_cell_text(c, shared)

    # Map canonical field -> Excel column index from row 1 headers
    field_to_col: dict[str, int] = {}
    for col_idx, htext in headers_by_col.items():
        canonical = HEADER_MAP.get(htext.strip().lower())
        if canonical and canonical not in field_to_col:
            field_to_col[canonical] = col_idx

    # Fallback to standard A–H positions if row 1 is somehow blank
    if not field_to_col:
        field_to_col = {
            "name": 1,
            "phone": 2,
            "email": 3,
            "branch": 4,
            "programme": 5,
            "message": 6,
            "dob": 7,
            "address": 8,
        }

    # Auto-add Date of Birth / Home Address header columns to Row 1 if missing
    next_col = max(max(headers_by_col.keys(), default=0), max(field_to_col.values(), default=0)) + 1
    extra_header_cells: list[str] = []
    extra_cols_xml: list[str] = []
    for field_key, header_label, col_width in REQUIRED_NEW_COLUMNS:
        if field_key not in field_to_col:
            col_idx = next_col
            next_col += 1
            field_to_col[field_key] = col_idx
            ref = f"{col_index_to_letter(col_idx)}1"
            extra_header_cells.append(build_inline_cell(ref, header_label))
            extra_cols_xml.append(
                f'<col min="{col_idx}" max="{col_idx}" width="{col_width}" customWidth="1"/>'
            )

    if extra_header_cells:
        sheet_str = re.sub(
            r'(<row\b[^>]*\br="1"[^>]*>)(.*?)(</row>)',
            lambda m: m.group(1) + m.group(2) + "".join(extra_header_cells) + m.group(3),
            sheet_str,
            count=1,
            flags=re.DOTALL,
        )
    if extra_cols_xml and "</cols>" in sheet_str:
        sheet_str = sheet_str.replace("</cols>", "".join(extra_cols_xml) + "</cols>", 1)

    max_col = max(max(headers_by_col.keys(), default=6), max(field_to_col.values()))
    new_rows_xml: list[str] = []
    for rec in records:
        max_row += 1
        cells_xml: list[str] = []
        # Sort by column index for valid OOXML row ordering
        for col_idx in sorted(set(field_to_col.values())):
            field_name = next((k for k, v in field_to_col.items() if v == col_idx), None)
            if not field_name:
                continue
            ref = f"{col_index_to_letter(col_idx)}{max_row}"
            cells_xml.append(build_inline_cell(ref, str(rec.get(field_name, ""))))
        new_rows_xml.append(
            f'<row r="{max_row}" spans="1:{max_col}">{"".join(cells_xml)}</row>'
        )

    # Insert right before </sheetData> (handles self-closing or normal tag)
    if "</sheetData>" in sheet_str:
        updated_sheet = sheet_str.replace(
            "</sheetData>", "".join(new_rows_xml) + "</sheetData>", 1
        )
    else:
        raise ValueError("Could not locate </sheetData> in sheet1.xml.")

    # Update <dimension ref="A1:F{max_row}"/>
    last_col_letter = col_index_to_letter(max_col)
    updated_sheet = re.sub(
        r'<dimension\s+ref="[^"]*"\s*/>',
        f'<dimension ref="A1:{last_col_letter}{max_row}"/>',
        updated_sheet,
        count=1,
    )

    items["xl/worksheets/sheet1.xml"] = updated_sheet.encode("utf-8")

    # Write to temp archive in same folder, then atomically replace Excel file
    fd, tmp_name = tempfile.mkstemp(suffix=".xlsx", dir=str(xlsx_path.parent))
    os.close(fd)
    tmp_path = Path(tmp_name)
    try:
        with zipfile.ZipFile(tmp_path, "w", compression=zipfile.ZIP_DEFLATED) as zout:
            for name, data in items.items():
                zout.writestr(name, data)
        # Test replacing atomically (raises PermissionError on Windows if open in Excel)
        os.replace(tmp_path, xlsx_path)
    finally:
        if tmp_path.exists():
            try:
                tmp_path.unlink()
            except OSError:
                pass


def queue_pending_csv(record: dict[str, str]) -> None:
    FILES_DIR.mkdir(parents=True, exist_ok=True)
    exists = PENDING_CSV.exists()
    fieldnames = ["name", "phone", "email", "branch", "programme", "message", "dob", "address"]
    with PENDING_CSV.open("a", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        if not exists:
            writer.writeheader()
        writer.writerow({k: record.get(k, "") for k in fieldnames})


def load_pending_csv() -> list[dict[str, str]]:
    if not PENDING_CSV.exists():
        return []
    with PENDING_CSV.open("r", newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def load_students() -> list[dict[str, str]]:
    if not STUDENTS_JSON.exists():
        return []
    try:
        return json.loads(STUDENTS_JSON.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return []


def save_students(students: list[dict[str, str]]) -> None:
    FILES_DIR.mkdir(parents=True, exist_ok=True)
    STUDENTS_JSON.write_text(json.dumps(students, indent=2, ensure_ascii=False), encoding="utf-8")


def next_student_id(existing: list[dict[str, str]]) -> str:
    return f"BR-2027-{len(existing) + 101:04d}"


def record_and_flush_excel(record: dict[str, str]) -> tuple[bool, str]:
    """Attempt to flush any pending rows + new record into Excel workbook."""
    pending = load_pending_csv()
    batch = pending + [record]
    try:
        append_records_to_xlsx(EXCEL_PATH, batch)
        if pending and PENDING_CSV.exists():
            PENDING_CSV.unlink()
        if pending:
            return True, f"Saved to 2027 New Admissions.xlsx (plus {len(pending)} previously queued row(s))."
        return True, "Saved directly to 2027 New Admissions.xlsx."
    except PermissionError:
        queue_pending_csv(record)
        return (
            False,
            "2027 New Admissions.xlsx is currently open in Excel. Your entry was queued safely in pending_admissions.csv and will auto-merge into Excel on the next submission after closing Excel.",
        )


class BrighteraHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def end_headers(self):
        # Allow local origin access safely when needed
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def _send_json(self, code: int, payload: dict) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        clean_path = posixpath.normpath(urllib.parse.unquote(parsed.path))
        if clean_path == "/api/health":
            self._send_json(
                200,
                {
                    "ok": True,
                    "excelExists": EXCEL_PATH.exists(),
                    "pendingCount": len(load_pending_csv()),
                },
            )
            return
        # Block direct HTTP download of admissions files for privacy
        if clean_path.startswith("/assets/files"):
            self._send_json(403, {"ok": False, "error": "Access denied."})
            return
        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/register":
            self._handle_register()
            return
        if parsed.path == "/api/lms-login":
            self._handle_lms_login()
            return
        self._send_json(404, {"ok": False, "error": "Endpoint not found."})

    def _handle_register(self):
        try:
            body = self._read_json()
        except json.JSONDecodeError:
            self._send_json(400, {"ok": False, "error": "Invalid JSON payload."})
            return

        name = str(body.get("name", "")).strip()
        phone = str(body.get("phone", "")).strip()
        email = str(body.get("email", "")).strip()
        dob = str(body.get("dob", "")).strip()
        address = str(body.get("address", "")).strip()
        branch = str(body.get("branch", "")).strip()
        programme = str(body.get("program", body.get("programme", ""))).strip()
        message = str(body.get("notes", body.get("message", ""))).strip()

        if not name or not phone or not branch or not programme:
            self._send_json(
                400,
                {"ok": False, "error": "Name, Phone Number, Branch, and Programme are required."},
            )
            return

        record = {
            "name": name,
            "phone": phone,
            "email": email,
            "dob": dob,
            "address": address,
            "branch": branch,
            "programme": programme,
            "message": message,
        }

        with FILE_LOCK:
            excel_saved, note = record_and_flush_excel(record)
            students = load_students()

            # Reuse studentId if same phone or email already registered
            norm_p = normalize_phone(phone)
            norm_e = email.lower()
            existing = next(
                (
                    s
                    for s in students
                    if (norm_p and normalize_phone(s.get("phone", "")) == norm_p)
                    or (norm_e and s.get("email", "").lower() == norm_e)
                ),
                None,
            )

            student_profile = {
                "studentId": existing["studentId"] if existing else next_student_id(students),
                "name": name,
                "phone": phone,
                "email": email,
                "dob": dob,
                "address": address,
                "branch": branch,
                "programme": programme,
                "message": message,
                "registeredAt": dt.datetime.now().strftime("%Y-%m-%d %H:%M"),
            }

            if existing:
                existing.update(student_profile)
            else:
                students.append(student_profile)
            save_students(students)

        self._send_json(
            200,
            {
                "ok": True,
                "excelSaved": excel_saved,
                "statusMessage": note,
                "student": student_profile,
            },
        )

    def _handle_lms_login(self):
        try:
            body = self._read_json()
        except json.JSONDecodeError:
            self._send_json(400, {"ok": False, "error": "Invalid JSON payload."})
            return

        identifier = str(body.get("identifier", "")).strip()
        if not identifier:
            self._send_json(
                400, {"ok": False, "error": "Please enter your registered Phone Number or Email."}
            )
            return

        norm_p = normalize_phone(identifier)
        norm_e = identifier.lower()

        with FILE_LOCK:
            # 1. Check registered LMS JSON store
            for s in reversed(load_students()):
                if (
                    s.get("studentId", "").lower() == norm_e
                    or (norm_e and s.get("email", "").lower() == norm_e)
                    or (norm_p and len(norm_p) >= 7 and normalize_phone(s.get("phone", "")) == norm_p)
                ):
                    self._send_json(200, {"ok": True, "student": s})
                    return

            # 2. Fallback: check existing rows directly inside the Excel sheet
            _, rows = read_excel_rows(EXCEL_PATH)
            for idx, r in enumerate(reversed(rows)):
                if (
                    (norm_e and r.get("email", "").strip().lower() == norm_e)
                    or (norm_p and len(norm_p) >= 7 and normalize_phone(r.get("phone", "")) == norm_p)
                ):
                    profile = {
                        "studentId": f"BR-2027-{len(rows) - idx + 100:04d}",
                        "name": r.get("name", "Brightera Student"),
                        "phone": r.get("phone", ""),
                        "email": r.get("email", ""),
                        "dob": r.get("dob", ""),
                        "address": r.get("address", ""),
                        "branch": r.get("branch", "Colombo Main (Nugegoda)"),
                        "programme": r.get("programme", "Senior Secondary Level (O/L)"),
                        "message": r.get("message", ""),
                    }
                    self._send_json(200, {"ok": True, "student": profile})
                    return

        self._send_json(
            404,
            {
                "ok": False,
                "error": "No matching registration found. Please register first to unlock Student LMS access.",
            },
        )


def main():
    mimetypes.add_type("application/javascript", ".js")
    mimetypes.add_type("text/css", ".css")
    server = http.server.ThreadingHTTPServer((HOST, PORT), BrighteraHandler)
    print(f"Brightera Education Academy server running at http://localhost:{PORT}")
    print(f"Auto-saving admissions to: {EXCEL_PATH}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
        server.server_close()


if __name__ == "__main__":
    main()
