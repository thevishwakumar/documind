from docx import Document


def extract_docx_text(file_path: str) -> list[dict]:

    doc = Document(file_path)

    text = "\n".join(
        paragraph.text
        for paragraph in doc.paragraphs
    ).strip()

    if text:
        return [{"page": 1, "text": text}]
    return []