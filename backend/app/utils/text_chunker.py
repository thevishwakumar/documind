import re
from langchain_text_splitters import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(
    chunk_size=700,
    chunk_overlap=150,
    separators=[
        "\n\n",
        "\n",
        ". ",
        " ",
        ""
    ],
    length_function=len
)

# Common resume sections for heuristic detection
SECTION_HEADERS = [
    "SUMMARY", "PROFILE", "OBJECTIVE", 
    "EDUCATION", "QUALIFICATION", "ACADEMIC",
    "EXPERIENCE", "WORK EXPERIENCE", "INTERNSHIP", 
    "SKILLS", "TECHNICAL SKILLS", "PROJECTS", 
    "CERTIFICATIONS", "ACHIEVEMENTS", 
    "CONTACT", "PERSONAL DETAILS", "ROLE", "POSITION"
]

def detect_section(text: str, current_section: str) -> str:
    # Look for capitalized lines that might be headers
    lines = text.split("\n")
    for line in lines[:3]: # Check first few lines of the chunk
        clean_line = line.strip().upper()
        for header in SECTION_HEADERS:
            if header in clean_line and len(clean_line) < 30:
                return header
    return current_section

def chunk_text(pages: list[dict]) -> list[dict]:
    all_chunks = []
    current_section = "General"

    for page_data in pages:
        page_num = page_data.get("page", 1)
        text = page_data.get("text", "").strip()

        if not text:
            continue

        # Split document into overlapping chunks
        text_chunks = splitter.split_text(text)

        for chunk in text_chunks:
            chunk = chunk.strip()
            if not chunk:
                continue
                
            current_section = detect_section(chunk, current_section)
            
            all_chunks.append({
                "page": page_num,
                "text": chunk,
                "section": current_section
            })

    return all_chunks