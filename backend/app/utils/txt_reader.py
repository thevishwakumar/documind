def extract_txt_text(file_path: str) -> list[dict]:

    with open(
        file_path,
        "r",
        encoding="utf-8"
    ) as file:

        text = file.read().strip()
        
        if text:
            return [{"page": 1, "text": text}]
        return []