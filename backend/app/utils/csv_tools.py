# app/utils/csv_tools.py
import io
import csv
import chardet
import re
from decimal import Decimal


def process_csv(file_content, model, db, unique_fields, required_fields, foreign_keys=None):
    """
    Generic CSV importer with debug output.
    - Detects encoding
    - Cleans headers (handles spaces/dashes/BOM)
    - Maps foreign keys
    - Parses numeric fields correctly
    - Prints debug info for troubleshooting
    """

    # --- Detect encoding ---
    detection = chardet.detect(file_content)
    encoding = detection.get("encoding") or "utf-8"

    try:
        decoded_text = file_content.decode(encoding)
    except UnicodeDecodeError:
        decoded_text = file_content.decode("latin-1", errors="replace")

    # Strip BOMs if present
    if decoded_text.startswith("\ufeff"):
        decoded_text = decoded_text.lstrip("\ufeff")

    csv_stream = io.StringIO(decoded_text)
    raw_reader = csv.reader(csv_stream)

    try:
        raw_headers = next(raw_reader)
    except StopIteration:
        return {
            "inserted": 0,
            "skipped": 0,
            "errors": ["CSV file is empty"],
            "encoding_used": encoding,
            "failed_rows": [],
        }

    # --- Clean & normalize headers ---
    header_fields = []
    for h in raw_headers:
        clean = (
            re.sub(r"[\ufeff\u200b\u00a0]+", "", h)   # remove hidden chars
            .strip()
            .lower()
            .replace(" ", "_")                        # spaces → underscores
            .replace("-", "_")                        # dashes → underscores
        )
        header_fields.append(clean)

    print("=== Raw Headers ===")
    print(raw_headers)
    print("=== Normalized Headers ===")
    print(header_fields)

    reader = csv.DictReader(csv_stream, fieldnames=header_fields)

    inserted = 0
    skipped = 0
    errors = []
    failed_rows = []

    # --- Validate required columns ---
    missing_headers = [f for f in required_fields if f not in header_fields]
    if missing_headers:
        return {
            "inserted": 0,
            "skipped": 0,
            "errors": [f"CSV missing required columns: {', '.join(missing_headers)}"],
            "encoding_used": encoding,
            "failed_rows": [],
        }

    # --- Print model columns for debugging ---
    print("=== Model Columns ===")
    print(list(model.__table__.columns.keys()))

    # --- Process rows ---
    for row_num, row in enumerate(reader, start=2):
        # Normalize keys and strip whitespace
        row = {k.strip().lower(): (v.strip() if isinstance(v, str) else v) for k, v in row.items()}

        # Skip empty rows
        if not any(v for v in row.values()):
            continue

        # Debug: show the raw row before filtering
        print(f"\n--- Row {row_num} ---")
        print(row)

        fk_error = False

        # --- Handle foreign keys ---
        if foreign_keys:
            for fk_field, cfg in foreign_keys.items():
                if row.get(fk_field):
                    ref_model = cfg["model"]
                    ref_column = getattr(ref_model, cfg["ref_column"])
                    ref_obj = db.query(ref_model).filter(ref_column == row[fk_field]).first()
                    if ref_obj:
                        row[cfg["target_field"]] = ref_obj.id
                    else:
                        skipped += 1
                        msg = f"Row {row_num}: invalid {fk_field} '{row[fk_field]}' (no match in {ref_model.__tablename__})"
                        errors.append(msg)
                        row["_error"] = msg
                        failed_rows.append(row)
                        fk_error = True
                        break  # stop FK loop if missing

        if fk_error:
            continue

        # --- Required fields ---
        missing = [f for f in required_fields if not (row.get(f) or "").strip()]
        if missing:
            skipped += 1
            msg = f"Row {row_num}: missing required fields — {', '.join(missing)}"
            errors.append(msg)
            row["_error"] = msg
            failed_rows.append(row)
            continue

        # --- Remove invalid / unknown keys ---
        valid_keys = model.__table__.columns.keys()
        filtered_row = {k: v for k, v in row.items() if k in valid_keys}

        # --- Convert numeric fields for specific models ---
        # Handle decimal/numeric fields
        for col in model.__table__.columns:
            col_name = col.name
            if col_name in filtered_row:
                col_type = str(col.type)
                if "DECIMAL" in col_type or "NUMERIC" in col_type:
                    val = filtered_row.get(col_name)
                    if val in [None, "", "NULL", "null"]:
                        filtered_row[col_name] = Decimal("0.00")
                    else:
                        try:
                            # Remove non-numeric symbols like "$", ",", or "hr"
                            val = re.sub(r"[^\d.\-]", "", str(val))
                            filtered_row[col_name] = Decimal(val or "0.00")
                        except Exception:
                            filtered_row[col_name] = Decimal("0.00")

        # --- Check duplicates ---
        unique_filter = {f: row[f] for f in unique_fields if f in row}
        if unique_filter:
            existing = db.query(model).filter_by(**unique_filter).first()
            if existing:
                skipped += 1
                msg = f"Row {row_num}: duplicate entry ({', '.join(unique_filter.keys())})"
                errors.append(msg)
                row["_error"] = msg
                failed_rows.append(row)
                continue

        # --- Attempt insert ---
        try:
            new_obj = model(**filtered_row)
            db.add(new_obj)
            db.commit()
            inserted += 1
        except Exception as e:
            db.rollback()
            skipped += 1
            msg = f"Row {row_num}: {str(e)}"
            errors.append(msg)
            row["_error"] = msg
            failed_rows.append(row)

    # --- Return summary ---
    return {
        "inserted": inserted,
        "skipped": skipped,
        "errors": errors,
        "encoding_used": encoding,
        "failed_rows": failed_rows,
    }
