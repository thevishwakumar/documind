from app.utils.text_chunker import chunk_text


class ChunkService:

    @staticmethod
    def create(pages: list[dict]) -> list[dict]:

        return chunk_text(pages)