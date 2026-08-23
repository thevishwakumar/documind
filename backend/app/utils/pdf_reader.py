import fitz


def extract_pdf_text(file_path: str) -> list[dict]:
    pages = []
    pdf = fitz.open(file_path)

    for i, page in enumerate(pdf):
        page_text = page.get_text().strip()
        if page_text:
            pages.append({
                "page": i + 1,
                "text": page_text
            })

    pdf.close()
    return pages