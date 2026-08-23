import fitz
from app.exceptions.validation_exception import ValidationException


def extract_pdf_text(file_path: str) -> list[dict]:
    pages = []
    try:
        pdf = fitz.open(file_path)
    except Exception as e:
        raise ValidationException("Invalid or empty PDF file.")

    for i, page in enumerate(pdf):
        page_text = page.get_text().strip()
        if page_text:
            pages.append({
                "page": i + 1,
                "text": page_text
            })

    pdf.close()
    return pages