from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # LLM API — 支持 OpenAI 兼容接口（DeepSeek、智谱、硅基流动等）
    llm_api_key: str = "sk-xxx"
    llm_base_url: str = "https://api.deepseek.com/v1"
    llm_model: str = "deepseek-chat"
    llm_max_tokens: int = 4096
    llm_temperature: float = 0.7

    # App
    app_host: str = "0.0.0.0"
    app_port: int = 8000

    model_config = {"env_file": ".env", "env_prefix": ""}


settings = Settings()
