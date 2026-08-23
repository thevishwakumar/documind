from app.ai.openrouter_service import ask_openrouter

class OpenRouterService:

    @staticmethod
    def ask(
        question: str,
        context: str
    ):

        return ask_openrouter(
            question=question,
            context=context
        )
